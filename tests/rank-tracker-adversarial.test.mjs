import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";

import {
  SESSION_COOKIE_NAME,
  buildSessionCookie,
  createSessionToken,
  isHttpsRequest,
  parseCookies,
  verifySessionToken,
} from "../functions/_lib/rank-tracker/auth.js";
import { buildMonthlyCsv } from "../functions/_lib/rank-tracker/csv-export.js";
import {
  KvSnapshotStore,
  MemorySnapshotStore,
} from "../functions/_lib/rank-tracker/store.js";
import {
  computeChangeVsLastMonth,
  computeGooglePage,
  getPreviousCalendarMonth,
  matchKeywordsWithGscRows,
} from "../functions/_lib/rank-tracker/tracker.js";
import {
  renderDashboardPage,
  renderLoginPage,
} from "../functions/_lib/rank-tracker/views.js";
import { FileSnapshotStore } from "./helpers/file-store.mjs";
import { onRequest as onDashboardMain } from "../functions/admin/rank-tracker.js";
import { onRequest as onDashboardSlash } from "../functions/admin/rank-tracker/index.js";
import { onRequest as onDashboardHtml } from "../functions/admin/rank-tracker.html.js";
import { onRequest as onApiLogin } from "../functions/admin/api/rank-tracker/login.js";
import { onRequest as onApiLogout } from "../functions/admin/api/rank-tracker/logout.js";
import { onRequest as onApiSnapshots } from "../functions/admin/api/rank-tracker/snapshots.js";
import { onRequest as onApiExport } from "../functions/admin/api/rank-tracker/export.js";

function createMockKv({ pageSize = 2, delayMs = 0 } = {}) {
  const map = new Map();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  return {
    _data: map,
    async get(key, type = "text") {
      if (delayMs) await sleep(delayMs);
      if (!map.has(key)) return null;
      const val = map.get(key);
      return type === "json" ? JSON.parse(val) : val;
    },
    async put(key, value) {
      if (delayMs) await sleep(delayMs);
      map.set(key, String(value));
    },
    async list({ prefix = "", cursor } = {}) {
      if (delayMs) await sleep(delayMs);
      const allKeys = Array.from(map.keys())
        .filter((k) => k.startsWith(prefix))
        .sort();
      const startIndex = cursor ? Number(cursor) : 0;
      const slice = allKeys.slice(startIndex, startIndex + pageSize);
      const nextIndex = startIndex + slice.length;
      const list_complete = nextIndex >= allKeys.length;
      return {
        keys: slice.map((name) => ({ name })),
        list_complete,
        cursor: list_complete ? undefined : String(nextIndex),
      };
    },
  };
}

function makeEnv(overrides = {}) {
  return {
    RANK_TRACKER_USERNAME: "admin",
    RANK_TRACKER_PASSWORD: "correct-horse-battery-staple",
    RANK_TRACKER_SESSION_SECRET: "hmac-secret-very-strong-12345",
    GSC_SITE_URL: "sc-domain:kinetixrevenue.com",
    GSC_CLIENT_ID: "cid",
    GSC_CLIENT_SECRET: "csec",
    GSC_REFRESH_TOKEN: "rtok",
    RANK_TRACKER_KV: createMockKv(),
    ...overrides,
  };
}

function makeCtx(request, env) {
  return {
    request,
    env,
    params: {},
    waitUntil() {},
    next() {
      return new Response("404", { status: 404 });
    },
    data: {},
  };
}

test("Adversarial UI: rendered login & dashboard inline scripts parse cleanly and preserve regex backslashes", () => {
  for (const [name, html] of [
    ["login", renderLoginPage()],
    ["dashboard", renderDashboardPage({ initialState: { months: ["2026-12"], rows: [] } })],
  ]) {
    const scripts = [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 1, `${name} should contain inline script`);
    for (const match of scripts) {
      const attrs = match[1] || "";
      const body = match[2];
      if (attrs.includes("application/json")) {
        JSON.parse(body);
      } else {
        assert.doesNotThrow(
          () => new vm.Script(body),
          `${name} inline <script> must be syntactically valid JS`,
        );
      }
    }
  }

  const dashboardHtml = renderDashboardPage({});
  assert.ok(
    dashboardHtml.includes("/^https?:\\/\\//i.test(row.ranking_url)"),
    "Dashboard inline script must preserve escaped slashes in /^https?:\\/\\//i",
  );
  assert.ok(
    dashboardHtml.includes("/^\\d{4}-(0[1-9]|1[0-2])$/.test(month)"),
    "Dashboard inline script must preserve \\d in month validation regex",
  );
});

test("Adversarial Auth & Security: cookie tampering, CRLF headers, method smuggling, month traversal, and XSS/CSV injection", async () => {
  const secret = "hmac-secret-very-strong-12345";
  const nowMs = Date.UTC(2026, 11, 29, 4, 0, 0);
  const validToken = await createSessionToken({ sub: "admin", ttlSeconds: 3600, nowMs }, secret);
  const [pB64, sB64] = validToken.split(".");

  assert.equal((await verifySessionToken(`${pB64}.${(sB64[0] === "A" ? "B" : "A") + sB64.slice(1)}`, secret, nowMs)).valid, false);
  assert.equal((await verifySessionToken(validToken, "wrong-secret", nowMs)).valid, false);
  assert.equal((await verifySessionToken(validToken, secret, nowMs + 3600 * 1000)).valid, false);
  assert.equal((await verifySessionToken(validToken, secret, nowMs - 61 * 1000)).valid, false);
  assert.equal((await verifySessionToken(`${validToken}.extra`, secret, nowMs)).valid, false);

  const parsedCookies = parseCookies(`__proto__=evil; constructor=evil; ${SESSION_COOKIE_NAME}=${encodeURIComponent(validToken)}; bad=%ZZ`);
  assert.equal(({}).evil, undefined);
  assert.equal(parsedCookies[SESSION_COOKIE_NAME], validToken);

  const crlfReq = {
    url: "http://localhost/admin/api/rank-tracker/login",
    headers: {
      get: (k) => (k.toLowerCase() === "x-forwarded-proto" ? "https\r\nSet-Cookie: evil=1" : null),
    },
  };
  const cookieHeader = buildSessionCookie(validToken, crlfReq);
  assert.equal(/[\r\n]/.test(cookieHeader), false);
  assert.equal(isHttpsRequest(crlfReq), false);

  const env = makeEnv();
  const authedCookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(await createSessionToken({ sub: "admin" }, env.RANK_TRACKER_SESSION_SECRET))}`;
  const protectedRoutes = [
    [onDashboardMain, "https://kinetixrevenue.com/admin/rank-tracker", true],
    [onDashboardSlash, "https://kinetixrevenue.com/admin/rank-tracker/", true],
    [onDashboardHtml, "https://kinetixrevenue.com/admin/rank-tracker.html", true],
    [onApiSnapshots, "https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", false],
    [onApiExport, "https://kinetixrevenue.com/admin/api/rank-tracker/export", false],
  ];

  for (const method of ["PATCH", "DELETE", "OPTIONS", "HEAD", "PUT"]) {
    for (const [handler, url, supportsHead] of protectedRoutes) {
      const unauthRes = await handler(makeCtx(new Request(url, { method }), env));
      assert.equal(unauthRes.status, 401);
      assert.equal(unauthRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
      assert.equal(unauthRes.headers.get("Cache-Control"), "no-store");

      const authRes = await handler(
        makeCtx(new Request(url, { method, headers: { Cookie: authedCookie } }), env),
      );
      if (method === "HEAD" && (supportsHead || handler === onApiExport)) {
        assert.ok([200, 302, 400].includes(authRes.status));
      } else {
        assert.equal(authRes.status, 405);
      }
    }
  }

  for (const badMonth of ["../", "../../etc/passwd", "2026-00", "2026-13", "2026-1"]) {
    const res = await onApiSnapshots(
      makeCtx(
        new Request(`https://kinetixrevenue.com/admin/api/rank-tracker/snapshots?month=${encodeURIComponent(badMonth)}`, {
          headers: { Cookie: authedCookie },
        }),
        env,
      ),
    );
    assert.equal(res.status, 400);
  }

  const xssHtml = renderDashboardPage({
    username: '<script>alert("u")</script>',
    initialState: {
      months: ["2026-12"],
      rows: [{ keyword: "</script><script>alert(1)</script>", ranking_url: "javascript:alert(1)" }],
    },
  });
  assert.equal(xssHtml.includes("</script><script>alert(1)"), false);
  assert.equal(xssHtml.includes('<script>alert("u")</script>'), false);

  const csv = buildMonthlyCsv({
    snapshot: {
      month: "2026-12",
      rows: [
        { id: 1, country: "USA", city: "Houston", keyword: "=CMD()", target_page: "/a", ranking_url: "=CMD()", position: 5, google_page: 1, clicks: 1, impressions: 10 },
        { id: 2, country: "USA", city: "Houston", keyword: "+1", target_page: "/a", ranking_url: "-1", position: 6, google_page: 1, clicks: 1, impressions: 10 },
        { id: 3, country: "USA", city: "Houston", keyword: "@SUM(A1)", target_page: "/a", ranking_url: "https://kinetixrevenue.com/a", position: 7, google_page: 1, clicks: 1, impressions: 10 },
      ],
    },
  });
  assert.ok(csv.includes("'=CMD()"));
  assert.ok(csv.includes("'+1"));
  assert.ok(csv.includes("'-1"));
  assert.ok(csv.includes("'@SUM(A1)"));
});

test("Adversarial GSC Matching & Math: floating-point boundaries, mixed 0-impressions, duplicates, -0.0, rollover, missing middle month", () => {
  assert.equal(computeGooglePage(0), null);
  assert.equal(computeGooglePage(-1), null);
  assert.equal(computeGooglePage(0.5), 1);
  assert.equal(computeGooglePage(1.0), 1);
  assert.equal(computeGooglePage(10.0), 1);
  assert.equal(computeGooglePage(10.0001), 2);
  assert.equal(computeGooglePage(10.01), 2);
  assert.equal(computeGooglePage(10.1), 2);
  assert.equal(computeGooglePage(20.0), 2);
  assert.equal(computeGooglePage(20.01), 3);

  const kw = [{ id: 1, country: "USA", city: "Houston", keyword: "seo for manufacturers in houston", target_page: "/manufacturer-seo-usa" }];
  const matched = matchKeywordsWithGscRows(kw, [
    { keys: ["seo for manufacturers in houston", "https://kinetixrevenue.com/other", "usa"], impressions: 0, clicks: 0, position: 1.0 },
    { keys: ["  SEO   FOR\tMANUFACTURERS IN   HOUSTON ", "https://kinetixrevenue.com/manufacturer-seo-usa", " USA "], impressions: 10, clicks: 2, position: 4.0 },
    { keys: ["seo for manufacturers in houston", "https://kinetixrevenue.com/manufacturer-seo-usa", "usa"], impressions: 30, clicks: 3, position: 8.0 },
  ]);
  assert.equal(matched[0].position, 7);
  assert.equal(matched[0].google_page, 1);
  assert.equal(matched[0].impressions, 40);
  assert.equal(matched[0].clicks, 5);

  assert.equal(getPreviousCalendarMonth("2026-01"), "2025-12");
  const deltaNegZero = computeChangeVsLastMonth(
    { month: "2026-01", rows: [{ id: 1, country: "USA", city: "Houston", keyword: "kw", target_page: "/a", position: 10.04, google_page: 2, ranking_url: "https://kinetixrevenue.com/a" }] },
    { month: "2025-12", rows: [{ id: 1, country: "USA", city: "Houston", keyword: "kw", target_page: "/a", position: 10.0, google_page: 1, ranking_url: "https://kinetixrevenue.com/a" }] },
  );
  assert.equal(Object.is(deltaNegZero[0].change_delta, 0), true);
  assert.equal(deltaNegZero[0].change_display, "0.0");
});

test("Adversarial Concurrency: concurrent POST /snapshots for same month must yield exactly 1x 201 and 4x 409 on KvSnapshotStore", async (t) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "kx-adv-"));
  t.after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  const mockFetch = async (url) => {
    await new Promise((r) => setTimeout(r, 10));
    if (url === "https://oauth2.googleapis.com/token") {
      return new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
    }
    return new Response(JSON.stringify({ rows: [] }), { status: 200 });
  };

  for (const [label, store] of [
    ["MemorySnapshotStore", new MemorySnapshotStore()],
    ["FileSnapshotStore", new FileSnapshotStore(tempDir)],
    ["KvSnapshotStore", new KvSnapshotStore(createMockKv({ pageSize: 2, delayMs: 15 }))],
  ]) {
    const env = makeEnv({
      RANK_TRACKER_STORE: store,
      RANK_TRACKER_FETCH: mockFetch,
      RANK_TRACKER_NOW: "2026-12-29T00:00:00Z",
    });
    const cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(await createSessionToken({ sub: "admin" }, env.RANK_TRACKER_SESSION_SECRET))}`;

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        onApiSnapshots(
          makeCtx(
            new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", {
              method: "POST",
              headers: { "Content-Type": "application/json", Cookie: cookie },
              body: JSON.stringify({ month: "2026-12" }),
            }),
            env,
          ),
        ),
      ),
    );
    const statuses = responses.map((r) => r.status).sort();
    assert.deepEqual(
      statuses,
      [201, 409, 409, 409, 409],
      `${label}: concurrent same-month POST /snapshots must allow only 1 creation and reject 4 duplicates with 409`,
    );
  }
});
