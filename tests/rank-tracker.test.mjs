import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  COUNTRY_TO_GSC,
  KEYWORDS_CSV,
  getTrackedKeywords,
  normalizeKeyword,
  parseKeywordsCsv,
} from "../functions/_lib/rank-tracker/keywords-csv.js";
import {
  SESSION_COOKIE_NAME,
  authenticateRequest,
  buildLogoutCookie,
  buildSessionCookie,
  createSessionToken,
  verifyLoginCredentials,
  verifySessionToken,
} from "../functions/_lib/rank-tracker/auth.js";
import {
  GscApiError,
  GscConfigError,
  createServiceAccountJwt,
  fetchGscRowsForMonth,
  getGscAccessToken,
  getMonthDateRange,
} from "../functions/_lib/rank-tracker/gsc.js";
import {
  KvSnapshotStore,
  MemorySnapshotStore,
  SnapshotExistsError,
} from "../functions/_lib/rank-tracker/store.js";
import {
  ValidationError,
  computeChangeVsLastMonth,
  computeGooglePage,
  createAndSaveMonthlySnapshot,
  filterRows,
  getPreviousCalendarMonth,
  matchKeywordsWithGscRows,
} from "../functions/_lib/rank-tracker/tracker.js";
import {
  CSV_EXPORT_HEADERS,
  buildMonthlyCsv,
  sanitizeCsvTextField,
} from "../functions/_lib/rank-tracker/csv-export.js";
import { FileSnapshotStore } from "./helpers/file-store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const SOURCE_CSV_PATH = "C:\\Users\\amanjha\\Downloads\\manufacturer-seo-200-keywords.csv";

function createMockKv({ pageSize = 2 } = {}) {
  const map = new Map();
  return {
    _data: map,
    async get(key, type = "text") {
      if (!map.has(key)) return null;
      const val = map.get(key);
      return type === "json" ? JSON.parse(val) : val;
    },
    async put(key, value) {
      map.set(key, String(value));
    },
    async list({ prefix = "", cursor } = {}) {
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

function generateTestRsaKeyPair() {
  return crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
}

async function withMockedFetch(mockFn, callback) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = mockFn;
  try {
    return await callback();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

async function collectFilesRecursive(dirPath) {
  const results = [];
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFilesRecursive(fullPath)));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function assertSecurityHeaders(res, { expectHtml = false } = {}) {
  assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(res.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.equal(res.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(res.headers.get("X-Frame-Options"), "SAMEORIGIN");
  if (expectHtml) {
    assert.match(res.headers.get("Content-Type") || "", /^text\/html/i);
    assert.ok(res.headers.get("Content-Security-Policy"), "HTML response should include CSP");
  }
}

function parseSetCookieHeader(setCookie) {
  const parts = String(setCookie || "")
    .split(";")
    .map((p) => p.trim())
    .filter(Boolean);
  const [nameValue, ...attrs] = parts;
  const eq = nameValue.indexOf("=");
  return {
    name: nameValue.slice(0, eq),
    value: decodeURIComponent(nameValue.slice(eq + 1)),
    attrs: attrs.map((a) => a.toLowerCase()),
  };
}

function getNextUtcMonthString(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth() + 1;
  return month === 12 ? `${year + 1}-01` : `${year}-${String(month + 1).padStart(2, "0")}`;
}

async function importRouteModule(relPath) {
  const absPath = path.join(REPO_ROOT, relPath);
  try {
    await fs.access(absPath);
  } catch {
    assert.fail(`Expected Cloudflare Pages Function route file to exist: ${relPath}`);
  }
  const mod = await import(pathToFileURL(absPath).href);
  assert.equal(typeof mod.onRequest, "function", `${relPath} must export onRequest`);
  return mod;
}

function makeTestEnv(overrides = {}) {
  return {
    RANK_TRACKER_USERNAME: "admin",
    RANK_TRACKER_PASSWORD: "super-secret-test-password-987",
    RANK_TRACKER_SESSION_SECRET: "session-hmac-secret-key-654321",
    GSC_SITE_URL: "sc-domain:kinetixrevenue.com",
    GSC_CLIENT_ID: "test-client-id",
    GSC_CLIENT_SECRET: "test-client-secret-value",
    GSC_REFRESH_TOKEN: "test-refresh-token-value",
    RANK_TRACKER_KV: createMockKv(),
    ...overrides,
  };
}

function makeContext(request, env) {
  return {
    request,
    env,
    params: {},
    waitUntil() {},
    next() {
      return new Response("Not found", { status: 404 });
    },
    data: {},
  };
}

test("CSV fidelity: bundled 200 keywords match source CSV, 50 per country, IDs 1..200", async (t) => {
  const bundled = getTrackedKeywords();
  assert.equal(bundled.length, 200);

  const ids = bundled.map((r) => r.id);
  assert.deepEqual(
    ids,
    Array.from({ length: 200 }, (_, i) => i + 1),
  );

  const countsByCountry = { USA: 0, UK: 0, UAE: 0, India: 0 };
  const targetCounts = new Map();
  const uniqueKeywords = new Set();

  for (const row of bundled) {
    assert.ok(row.country in countsByCountry, `Unexpected country: ${row.country}`);
    countsByCountry[row.country]++;
    targetCounts.set(row.target_page, (targetCounts.get(row.target_page) || 0) + 1);
    uniqueKeywords.add(row.normalized_keyword);
  }

  assert.deepEqual(countsByCountry, { USA: 50, UK: 50, UAE: 50, India: 50 });
  assert.equal(uniqueKeywords.size, 200);
  assert.equal(targetCounts.get("/manufacturer-seo-usa"), 50);
  assert.equal(targetCounts.get("/manufacturer-seo-uk"), 50);
  assert.equal(targetCounts.get("/manufacturer-seo-uae"), 50);
  assert.equal(targetCounts.get("/manufacturer-seo-india"), 25);
  for (const citySlug of ["faridabad", "delhi", "kharkhoda", "meerut", "pune"]) {
    assert.equal(targetCounts.get(`/seo-for-manufacturers-${citySlug}`), 5);
  }

  let diskCsvText = null;
  try {
    diskCsvText = await fs.readFile(SOURCE_CSV_PATH, "utf8");
  } catch {
    t.diagnostic(`External reference CSV not present at ${SOURCE_CSV_PATH}; skipping disk diff.`);
  }

  if (diskCsvText !== null) {
    const normalizeLineEndings = (s) => s.replace(/\r\n/g, "\n").trim();
    assert.equal(normalizeLineEndings(KEYWORDS_CSV), normalizeLineEndings(diskCsvText));
    const parsedFromDisk = parseKeywordsCsv(diskCsvText);
    assert.deepEqual(bundled, parsedFromDisk);
  }
});

test("Runtime purity: zero node:* imports or CommonJS require() inside functions/", async () => {
  const functionsDir = path.join(REPO_ROOT, "functions");
  const files = await collectFilesRecursive(functionsDir);
  assert.ok(files.length >= 6, "Expected rank-tracker library files under functions/");

  for (const filePath of files) {
    if (!/\.(mjs|js|ts)$/i.test(filePath)) continue;
    const content = await fs.readFile(filePath, "utf8");
    const rel = path.relative(REPO_ROOT, filePath);
    assert.equal(
      /from\s+["']node:|import\s*\(\s*["']node:/.test(content),
      false,
      `${rel} must not import node:* built-ins`,
    );
    assert.equal(
      /\brequire\s*\(\s*["']/.test(content),
      false,
      `${rel} must use ESM only, not require()`,
    );
  }
});

test("GSC matching, weighted position, google_page boundaries, No impressions fallback, and tie-breakers", () => {
  const boundaryCases = [
    [1.0, 1],
    [10.0, 1],
    [10.1, 2],
    [20.0, 2],
    [21.4, 3],
    [0, null],
    [null, null],
    [undefined, null],
  ];
  for (const [pos, expected] of boundaryCases) {
    assert.equal(computeGooglePage(pos), expected, `computeGooglePage(${pos}) should be ${expected}`);
  }

  const sampleKeywords = [
    {
      id: 1,
      country: "USA",
      city: "Houston",
      keyword: "seo for manufacturers in houston",
      target_page: "/manufacturer-seo-usa",
    },
    {
      id: 2,
      country: "UK",
      city: "London",
      keyword: "seo for manufacturers in london",
      target_page: "/manufacturer-seo-uk",
    },
    {
      id: 3,
      country: "UAE",
      city: "Dubai",
      keyword: "seo for manufacturers in dubai",
      target_page: "/manufacturer-seo-uae",
    },
    {
      id: 4,
      country: "India",
      city: "Delhi",
      keyword: "seo for manufacturers in delhi",
      target_page: "/seo-for-manufacturers-delhi",
    },
  ];

  const gscRows = [
    // Weighted position for USA Houston: (5 * 30 + 15 * 10) / 40 = 300 / 40 = 7.5 -> page 1
    {
      keys: ["  SEO for Manufacturers in Houston ", "https://kinetixrevenue.com/manufacturer-seo-usa", "USA"],
      impressions: 30,
      clicks: 4,
      position: 5.0,
    },
    {
      keys: ["seo for manufacturers in houston", "https://kinetixrevenue.com/services/next-gen-search", "usa"],
      impressions: 10,
      clicks: 1,
      position: 15.0,
    },
    // Tie-breaker for UK London: identical impressions (20), clicks (2), position (10.1),
    // normalized pathname tie-breaker selects /manufacturer-seo-uk/ over /blog/other
    {
      keys: ["seo for manufacturers in london", "https://kinetixrevenue.com/blog/other", "gbr"],
      impressions: 20,
      clicks: 2,
      position: 10.1,
    },
    {
      keys: ["seo for manufacturers in london", "https://kinetixrevenue.com/manufacturer-seo-uk/", "GBR"],
      impressions: 20,
      clicks: 2,
      position: 10.1,
    },
    // Wrong country ("usa" instead of "are") must NOT match UAE keyword
    {
      keys: ["seo for manufacturers in dubai", "https://kinetixrevenue.com/manufacturer-seo-uae", "usa"],
      impressions: 50,
      clicks: 5,
      position: 4.0,
    },
    // Zero impressions must be treated as No impressions
    {
      keys: ["seo for manufacturers in delhi", "https://kinetixrevenue.com/seo-for-manufacturers-delhi", "ind"],
      impressions: 0,
      clicks: 0,
      position: 8.0,
    },
  ];

  const matched = matchKeywordsWithGscRows(sampleKeywords, gscRows);
  assert.equal(matched.length, 4);

  assert.equal(matched[0].position, 7.5);
  assert.equal(matched[0].google_page, 1);
  assert.equal(matched[0].clicks, 5);
  assert.equal(matched[0].impressions, 40);
  assert.equal(matched[0].ranking_url, "https://kinetixrevenue.com/manufacturer-seo-usa");
  assert.equal(matched[0].status, "Ranked");

  assert.equal(matched[1].position, 10.1);
  assert.equal(matched[1].google_page, 2);
  assert.equal(matched[1].ranking_url, "https://kinetixrevenue.com/manufacturer-seo-uk/");

  assert.equal(matched[2].position, null);
  assert.equal(matched[2].google_page, null);
  assert.equal(matched[2].ranking_url, null);
  assert.equal(matched[2].status, "No impressions");

  assert.equal(matched[3].position, null);
  assert.equal(matched[3].google_page, null);
  assert.equal(matched[3].ranking_url, null);
  assert.equal(matched[3].status, "No impressions");
});

test("change vs last month calculation covers +X.X, -X.X, 0.0, New, Lost, and em-dash", () => {
  assert.equal(getPreviousCalendarMonth("2026-01"), "2025-12");
  assert.equal(getPreviousCalendarMonth("2026-12"), "2026-11");

  const prevSnapshot = {
    month: "2026-11",
    rows: [
      { id: 1, country: "USA", city: "Houston", keyword: "kw1", target_page: "/a", position: 14.2, google_page: 2, ranking_url: "https://kinetixrevenue.com/a" },
      { id: 2, country: "USA", city: "Chicago", keyword: "kw2", target_page: "/a", position: 10.0, google_page: 1, ranking_url: "https://kinetixrevenue.com/a" },
      { id: 3, country: "UK", city: "London", keyword: "kw3", target_page: "/b", position: 5.0, google_page: 1, ranking_url: "https://kinetixrevenue.com/b" },
      { id: 4, country: "UAE", city: "Dubai", keyword: "kw4", target_page: "/c", position: null, google_page: null, ranking_url: null },
      { id: 5, country: "India", city: "Mumbai", keyword: "kw5", target_page: "/d", position: 15.0, google_page: 2, ranking_url: "https://kinetixrevenue.com/d" },
      { id: 6, country: "India", city: "Noida", keyword: "kw6", target_page: "/d", position: null, google_page: null, ranking_url: null },
    ],
  };

  const currSnapshot = {
    month: "2026-12",
    rows: [
      { id: 1, country: "USA", city: "Houston", keyword: "kw1", target_page: "/a", position: 10.7, google_page: 2, ranking_url: "https://kinetixrevenue.com/a" },
      { id: 2, country: "USA", city: "Chicago", keyword: "kw2", target_page: "/a", position: 12.0, google_page: 2, ranking_url: "https://kinetixrevenue.com/a" },
      { id: 3, country: "UK", city: "London", keyword: "kw3", target_page: "/b", position: 5.0, google_page: 1, ranking_url: "https://kinetixrevenue.com/b" },
      { id: 4, country: "UAE", city: "Dubai", keyword: "kw4", target_page: "/c", position: 18.3, google_page: 2, ranking_url: "https://kinetixrevenue.com/c" },
      { id: 5, country: "India", city: "Mumbai", keyword: "kw5", target_page: "/d", position: null, google_page: null, ranking_url: null },
      { id: 6, country: "India", city: "Noida", keyword: "kw6", target_page: "/d", position: null, google_page: null, ranking_url: null },
    ],
  };

  const withPrev = computeChangeVsLastMonth(currSnapshot, prevSnapshot);
  assert.deepEqual(
    withPrev.map((r) => r.change_display),
    ["+3.5", "-2.0", "0.0", "New", "Lost", "—"],
  );
  assert.equal(withPrev[4].position_display, "No impressions");
  assert.equal(withPrev[4].google_page_display, "No impressions");
  assert.equal(withPrev[4].ranking_url_display, "—");

  const withoutPrev = computeChangeVsLastMonth(currSnapshot, null);
  assert.ok(withoutPrev.every((r) => r.change_display === "—" && r.change_delta === null));
});

test("Mocked fetch GSC client: RS256 JWT signature, OAuth refresh token, encodeURIComponent, filters, dataState, pagination", async () => {
  const { publicKey, privateKey } = generateTestRsaKeyPair();
  const calls = [];

  // 1) Service Account RS256 JWT + pagination + sc-domain encoding + dataState="final"
  await withMockedFetch(async (url, init) => {
    calls.push({ url, init });
    if (url === "https://oauth2.googleapis.com/token") {
      const form = new URLSearchParams(init.body);
      assert.equal(form.get("grant_type"), "urn:ietf:params:oauth:grant-type:jwt-bearer");
      const assertion = form.get("assertion");
      const [headerB64, payloadB64, sigB64] = assertion.split(".");
      const verified = crypto.verify(
        "RSA-SHA256",
        Buffer.from(`${headerB64}.${payloadB64}`),
        publicKey,
        Buffer.from(sigB64, "base64url"),
      );
      assert.equal(verified, true, "Service account JWT RS256 signature must verify");
      const claims = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
      assert.equal(claims.iss, "gsc-bot@example.iam.gserviceaccount.com");
      assert.equal(claims.scope, "https://www.googleapis.com/auth/webmasters.readonly");
      return new Response(JSON.stringify({ access_token: "sa-access-token" }), { status: 200 });
    }

    const expectedPrefix =
      "https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Akinetixrevenue.com/searchAnalytics/query";
    assert.equal(url, expectedPrefix);
    assert.equal(init.headers.Authorization, "Bearer sa-access-token");

    const payload = JSON.parse(init.body);
    assert.equal(payload.startDate, "2026-11-01");
    assert.equal(payload.endDate, "2026-11-30");
    assert.equal(payload.dataState, "final");
    assert.deepEqual(payload.dimensions, ["query", "page", "country"]);
    assert.equal(payload.dimensionFilterGroups[0].filters.length, 2);
    assert.equal(payload.rowLimit, 2);

    if (payload.startRow === 0) {
      return new Response(
        JSON.stringify({
          rows: [
            { keys: ["seo for manufacturers in houston", "https://kinetixrevenue.com/manufacturer-seo-usa", "usa"], clicks: 2, impressions: 10, position: 8.0 },
            { keys: ["seo for manufacturers in london", "https://kinetixrevenue.com/manufacturer-seo-uk", "gbr"], clicks: 1, impressions: 5, position: 12.0 },
          ],
        }),
        { status: 200 },
      );
    }

    assert.equal(payload.startRow, 2);
    return new Response(
      JSON.stringify({
        rows: [
          { keys: ["seo for manufacturers in dubai", "https://kinetixrevenue.com/manufacturer-seo-uae", "are"], clicks: 3, impressions: 15, position: 6.0 },
        ],
      }),
      { status: 200 },
    );
  }, async () => {
    const res = await fetchGscRowsForMonth({
      month: "2026-11",
      now: new Date("2026-12-29T04:00:00Z"),
      rowLimit: 2,
      env: {
        GSC_SITE_URL: "sc-domain:kinetixrevenue.com",
        GSC_SERVICE_ACCOUNT_EMAIL: "gsc-bot@example.iam.gserviceaccount.com",
        GSC_PRIVATE_KEY: privateKey.replace(/\n/g, "\\n"),
      },
    });
    assert.equal(res.rows.length, 3);
    assert.equal(res.dataState, "final");
  });

  // 2) OAuth refresh_token + URL-prefix siteUrl encoding + current month dataState="all" capped at today UTC
  await withMockedFetch(async (url, init) => {
    if (url === "https://oauth2.googleapis.com/token") {
      const form = new URLSearchParams(init.body);
      assert.equal(form.get("grant_type"), "refresh_token");
      assert.equal(form.get("client_id"), "cid");
      assert.equal(form.get("client_secret"), "csec");
      assert.equal(form.get("refresh_token"), "rtok");
      return new Response(JSON.stringify({ access_token: "oauth-access-token" }), { status: 200 });
    }
    assert.equal(
      url,
      "https://www.googleapis.com/webmasters/v3/sites/https%3A%2F%2Fkinetixrevenue.com%2F/searchAnalytics/query",
    );
    const payload = JSON.parse(init.body);
    assert.equal(payload.startDate, "2026-12-01");
    assert.equal(payload.endDate, "2026-12-15");
    assert.equal(payload.dataState, "all");
    return new Response(JSON.stringify({ rows: [] }), { status: 200 });
  }, async () => {
    const res = await fetchGscRowsForMonth({
      month: "2026-12",
      now: new Date("2026-12-15T12:00:00Z"),
      env: {
        GSC_SITE_URL: "https://kinetixrevenue.com/",
        GSC_CLIENT_ID: "cid",
        GSC_CLIENT_SECRET: "csec",
        GSC_REFRESH_TOKEN: "rtok",
      },
    });
    assert.equal(res.dataState, "all");
    assert.equal(res.endDate, "2026-12-15");
  });

  // 3) Missing GSC config throws GscConfigError (503)
  await assert.rejects(
    () => getGscAccessToken({}),
    (err) => err instanceof GscConfigError && err.status === 503,
  );
  assert.equal(getMonthDateRange("2026-02", new Date("2026-03-01T00:00:00Z")).endDate, "2026-02-28");
  assert.ok(await createServiceAccountJwt({
    clientEmail: "bot@example.iam.gserviceaccount.com",
    privateKeyPem: privateKey,
  }));
  assert.ok(calls.length >= 3);
});

test("Snapshot store contracts & immutability across MemorySnapshotStore, KvSnapshotStore, and FileSnapshotStore", async (t) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "kx-rt-test-"));
  t.after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  const stores = [
    { name: "MemorySnapshotStore", store: new MemorySnapshotStore() },
    { name: "KvSnapshotStore", store: new KvSnapshotStore(createMockKv({ pageSize: 1 })) },
    { name: "FileSnapshotStore", store: new FileSnapshotStore(tempDir) },
  ];

  for (const { name, store } of stores) {
    await t.test(name, async () => {
      assert.deepEqual(await store.listMonths(), []);
      assert.equal(await store.hasSnapshot("2026-11"), false);
      assert.equal(await store.getSnapshot("2026-11"), null);

      const novSnap = {
        month: "2026-11",
        createdAt: "2026-11-30T10:00:00.000Z",
        totalKeywords: 1,
        rankedCount: 1,
        rows: [{ id: 1, country: "USA", city: "Houston", keyword: "kw1", position: 12.3 }],
      };
      const decSnap = {
        month: "2026-12",
        createdAt: "2026-12-29T10:00:00.000Z",
        totalKeywords: 1,
        rankedCount: 1,
        rows: [{ id: 1, country: "USA", city: "Houston", keyword: "kw1", position: 9.8 }],
      };

      await store.saveSnapshot(novSnap);
      await store.saveSnapshot(decSnap);

      assert.deepEqual(await store.listMonths(), ["2026-12", "2026-11"]);
      assert.deepEqual(await store.getSnapshot("2026-11"), novSnap);

      // Duplicate month throws SnapshotExistsError and preserves prior data verbatim
      const overwriteAttempt = {
        ...novSnap,
        createdAt: "2026-12-29T99:99:99.000Z",
        rows: [{ id: 1, country: "USA", city: "Houston", keyword: "kw1", position: 1.0 }],
      };
      await assert.rejects(
        () => store.saveSnapshot(overwriteAttempt),
        (err) => err instanceof SnapshotExistsError && err.status === 409,
      );
      assert.deepEqual(await store.getSnapshot("2026-11"), novSnap);
    });
  }

  // Future month guard & GSC mid-pagination failure aborts without saving
  const isolatedStore = new MemorySnapshotStore();
  const env = makeTestEnv();

  await assert.rejects(
    () =>
      createAndSaveMonthlySnapshot({
        month: "2027-01",
        store: isolatedStore,
        env,
        now: new Date("2026-12-29T00:00:00Z"),
      }),
    (err) => err instanceof ValidationError && err.status === 400,
  );

  await withMockedFetch(async (url) => {
    if (url === "https://oauth2.googleapis.com/token") {
      return new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: { message: "Upstream GSC failure" } }), { status: 503 });
  }, async () => {
    await assert.rejects(
      () =>
        createAndSaveMonthlySnapshot({
          month: "2026-12",
          store: isolatedStore,
          env,
          now: new Date("2026-12-29T00:00:00Z"),
        }),
      (err) => err instanceof GscApiError && err.status === 502,
    );
  });

  assert.deepEqual(await isolatedStore.listMonths(), []);
});

test("CSV export columns, filters, No impressions cells, and formula-injection neutralization", () => {
  assert.deepEqual(CSV_EXPORT_HEADERS, [
    "id",
    "month",
    "country",
    "city",
    "keyword",
    "target_page",
    "ranking_url",
    "position",
    "google_page",
    "change_vs_last_month",
    "clicks",
    "impressions",
  ]);

  assert.equal(sanitizeCsvTextField("=CMD('calc')"), "'=CMD('calc')");
  assert.equal(sanitizeCsvTextField("+1+1"), "'+1+1");
  assert.equal(sanitizeCsvTextField("-2+3"), "'-2+3");
  assert.equal(sanitizeCsvTextField("@SUM(A1)"), "'@SUM(A1)");
  assert.equal(sanitizeCsvTextField("\tcmd"), "'\tcmd");

  const prev = {
    month: "2026-11",
    rows: [
      { id: 1, country: "USA", city: "Houston", keyword: "=evil kw", target_page: "/manufacturer-seo-usa", ranking_url: "https://kinetixrevenue.com/manufacturer-seo-usa", position: 14.2, google_page: 2, clicks: 1, impressions: 10 },
      { id: 2, country: "UK", city: "London", keyword: "safe kw", target_page: "/manufacturer-seo-uk", ranking_url: null, position: null, google_page: null, clicks: 0, impressions: 0 },
    ],
  };
  const curr = {
    month: "2026-12",
    rows: [
      { id: 1, country: "USA", city: "Houston", keyword: "=evil kw", target_page: "/manufacturer-seo-usa", ranking_url: "+https://kinetixrevenue.com/x", position: 10.7, google_page: 2, clicks: 4, impressions: 30 },
      { id: 2, country: "UK", city: "London", keyword: "safe kw", target_page: "/manufacturer-seo-uk", ranking_url: null, position: null, google_page: null, clicks: 0, impressions: 0 },
    ],
  };

  const fullCsv = buildMonthlyCsv({ snapshot: curr, previousSnapshot: prev });
  const lines = fullCsv.split("\r\n");
  assert.equal(lines.length, 3);
  assert.equal(lines[0], CSV_EXPORT_HEADERS.join(","));
  assert.ok(lines[1].includes("'=evil kw"));
  assert.ok(lines[1].includes("'+https://kinetixrevenue.com/x"));
  assert.ok(lines[1].includes(",+3.5,"));
  assert.ok(lines[2].includes(",No impressions,No impressions,"));

  const ukFiltered = buildMonthlyCsv({
    snapshot: curr,
    previousSnapshot: prev,
    filters: { country: "UK", city: "London" },
  });
  assert.equal(ukFiltered.split("\r\n").length, 2);

  const rowFiltered = filterRows(curr.rows, { country: "USA", city: "Houston" });
  assert.equal(rowFiltered.length, 1);
  assert.equal(rowFiltered[0].id, 1);
});

test("Auth helpers: cookie Secure flag on HTTPS / x-forwarded-proto and fail-closed verification", async () => {
  const env = makeTestEnv();
  const token = await createSessionToken({ sub: "admin" }, env.RANK_TRACKER_SESSION_SECRET);
  const verified = await verifySessionToken(token, env.RANK_TRACKER_SESSION_SECRET);
  assert.equal(verified.valid, true);

  const httpCookie = buildSessionCookie(token, new Request("http://localhost:8788/admin/api/rank-tracker/login"));
  assert.ok(httpCookie.includes("HttpOnly"));
  assert.ok(httpCookie.includes("Path=/admin"));
  assert.ok(!httpCookie.includes("Secure"));

  const httpsCookie = buildSessionCookie(token, new Request("https://kinetixrevenue.com/admin/api/rank-tracker/login"));
  assert.ok(httpsCookie.includes("HttpOnly"));
  assert.ok(httpsCookie.includes("Secure"));

  const proxiedCookie = buildSessionCookie(
    token,
    new Request("http://localhost:8788/admin/api/rank-tracker/login", {
      headers: { "x-forwarded-proto": "https" },
    }),
  );
  assert.ok(proxiedCookie.includes("Secure"));

  const logoutCookie = buildLogoutCookie(new Request("https://kinetixrevenue.com/admin/api/rank-tracker/logout"));
  assert.ok(logoutCookie.includes("Max-Age=0"));
  assert.ok(logoutCookie.includes("Secure"));

  const unconfigured = await verifyLoginCredentials({ username: "admin", password: "x" }, {});
  assert.equal(unconfigured.ok, false);
  assert.equal(unconfigured.configured, false);

  const authFail = await authenticateRequest(
    new Request("https://kinetixrevenue.com/admin/rank-tracker", {
      headers: { Cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}` },
    }),
    {},
  );
  assert.equal(authFail.authenticated, false);
});

test("Pages Functions routes: auth, 401/405/503, noindex headers, cookie flags, snapshots, filters, CSV export, and zero secret leaks", async () => {
  const pageMain = await importRouteModule("functions/admin/rank-tracker.js");
  const pageSlash = await importRouteModule("functions/admin/rank-tracker/index.js");
  const pageHtml = await importRouteModule("functions/admin/rank-tracker.html.js");
  const apiLogin = await importRouteModule("functions/admin/api/rank-tracker/login.js");
  const apiLogout = await importRouteModule("functions/admin/api/rank-tracker/logout.js");
  const apiSnapshots = await importRouteModule("functions/admin/api/rank-tracker/snapshots.js");
  const apiExport = await importRouteModule("functions/admin/api/rank-tracker/export.js");

  const env = makeTestEnv();

  // 1) Fail-closed 503 on login & 401 on protected routes when auth env vars are missing
  const unconfiguredEnv = { RANK_TRACKER_KV: createMockKv() };
  const unconfiguredLoginRes = await apiLogin.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "any" }),
      }),
      unconfiguredEnv,
    ),
  );
  assert.equal(unconfiguredLoginRes.status, 503);
  assertSecurityHeaders(unconfiguredLoginRes);

  const unconfiguredPageRes = await pageMain.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/rank-tracker"), unconfiguredEnv),
  );
  assert.equal(unconfiguredPageRes.status, 401);
  assertSecurityHeaders(unconfiguredPageRes, { expectHtml: true });

  // 2) Unauthenticated requests rejected with 401 + noindex + no-store + zero data/secret leaks
  const unauthChecks = [
    { mod: pageMain, url: "https://kinetixrevenue.com/admin/rank-tracker", method: "GET", html: true },
    { mod: pageMain, url: "https://kinetixrevenue.com/admin/rank-tracker", method: "POST", html: true },
    { mod: pageSlash, url: "https://kinetixrevenue.com/admin/rank-tracker/", method: "GET", html: true },
    { mod: pageHtml, url: "https://kinetixrevenue.com/admin/rank-tracker.html", method: "GET", html: true },
    { mod: apiSnapshots, url: "https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", method: "GET", html: false },
    { mod: apiSnapshots, url: "https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", method: "POST", html: false },
    { mod: apiExport, url: "https://kinetixrevenue.com/admin/api/rank-tracker/export", method: "GET", html: false },
  ];

  for (const check of unauthChecks) {
    const res = await check.mod.onRequest(
      makeContext(new Request(check.url, { method: check.method }), env),
    );
    assert.equal(res.status, 401, `${check.method} ${check.url} must return 401`);
    assertSecurityHeaders(res, { expectHtml: check.html });
    const body = await res.text();
    assert.ok(!body.includes(env.RANK_TRACKER_PASSWORD));
    assert.ok(!body.includes(env.RANK_TRACKER_SESSION_SECRET));
    assert.ok(!body.includes(env.GSC_REFRESH_TOKEN));
    assert.ok(!body.includes("seo for manufacturers in houston"));
    if (check.html) {
      assert.match(body, /<meta[^>]+name=["']robots["'][^>]+content=["']noindex,\s*nofollow["']/i);
      assert.equal(res.headers.get("WWW-Authenticate"), null);
    }
  }

  // 3) Method guards -> 405
  const method405Login = await apiLogin.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/api/rank-tracker/login", { method: "GET" }), env),
  );
  assert.equal(method405Login.status, 405);
  assertSecurityHeaders(method405Login);

  const method405Logout = await apiLogout.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/api/rank-tracker/logout", { method: "GET" }), env),
  );
  assert.equal(method405Logout.status, 405);
  assertSecurityHeaders(method405Logout);

  // 4) Bad password -> 401, then valid login -> 200 + HttpOnly + Secure cookie
  const badLogin = await apiLogin.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "wrong-password" }),
      }),
      env,
    ),
  );
  assert.equal(badLogin.status, 401);
  assertSecurityHeaders(badLogin);

  const loginRes = await apiLogin.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: env.RANK_TRACKER_PASSWORD }),
      }),
      env,
    ),
  );
  assert.equal(loginRes.status, 200);
  assertSecurityHeaders(loginRes);
  const parsedCookie = parseSetCookieHeader(loginRes.headers.get("Set-Cookie"));
  assert.equal(parsedCookie.name, SESSION_COOKIE_NAME);
  assert.ok(parsedCookie.attrs.includes("httponly"));
  assert.ok(parsedCookie.attrs.includes("secure"));

  const authHeaders = { Cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(parsedCookie.value)}` };

  // 5) Authenticated HTML shell + redirects + 405 on authenticated APIs
  const authPageRes = await pageMain.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/rank-tracker", { headers: authHeaders }), env),
  );
  assert.equal(authPageRes.status, 200);
  assertSecurityHeaders(authPageRes, { expectHtml: true });
  const dashboardHtml = await authPageRes.text();
  assert.match(dashboardHtml, /<meta[^>]+name=["']robots["'][^>]+content=["']noindex,\s*nofollow["']/i);
  for (const col of ["Keyword", "Country", "City", "Ranking URL", "Position", "Google Page", "Change vs Last Month"]) {
    assert.ok(dashboardHtml.includes(col), `Dashboard HTML must include column "${col}"`);
  }
  assert.ok(!dashboardHtml.includes(env.RANK_TRACKER_PASSWORD));
  assert.ok(!dashboardHtml.includes(env.RANK_TRACKER_SESSION_SECRET));
  assert.ok(!dashboardHtml.includes(env.GSC_CLIENT_SECRET));
  assert.ok(!dashboardHtml.includes(env.GSC_REFRESH_TOKEN));

  for (const redirectCheck of [
    { mod: pageSlash, url: "https://kinetixrevenue.com/admin/rank-tracker/" },
    { mod: pageHtml, url: "https://kinetixrevenue.com/admin/rank-tracker.html" },
  ]) {
    const r = await redirectCheck.mod.onRequest(
      makeContext(new Request(redirectCheck.url, { headers: authHeaders }), env),
    );
    assert.equal(r.status, 302);
    assert.equal(r.headers.get("Location"), "/admin/rank-tracker");
    assertSecurityHeaders(r);
  }

  for (const methodCheck of [
    { mod: apiSnapshots, url: "https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", method: "DELETE" },
    { mod: apiExport, url: "https://kinetixrevenue.com/admin/api/rank-tracker/export", method: "POST" },
  ]) {
    const r = await methodCheck.mod.onRequest(
      makeContext(new Request(methodCheck.url, { method: methodCheck.method, headers: authHeaders }), env),
    );
    assert.equal(r.status, 405);
    assertSecurityHeaders(r);
  }

  // 6) Empty state: GET /snapshots -> 200; GET /export -> 400 (no month) & 404 (missing month)
  const emptySnapshotsRes = await apiSnapshots.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", { headers: authHeaders }), env),
  );
  assert.equal(emptySnapshotsRes.status, 200);
  const emptyJson = await emptySnapshotsRes.json();
  assert.deepEqual(emptyJson.months, []);
  assert.equal(emptyJson.snapshot, null);

  const emptyExportRes = await apiExport.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/api/rank-tracker/export", { headers: authHeaders }), env),
  );
  assert.equal(emptyExportRes.status, 400);

  const missingExportRes = await apiExport.onRequest(
    makeContext(new Request("https://kinetixrevenue.com/admin/api/rank-tracker/export?month=2026-10", { headers: authHeaders }), env),
  );
  assert.equal(missingExportRes.status, 404);

  // 7) Future month POST -> 400; GSC failure -> 502 without saving
  const futureMonth = getNextUtcMonthString();
  const futureRes = await apiSnapshots.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ month: futureMonth }),
      }),
      env,
    ),
  );
  assert.equal(futureRes.status, 400);

  await withMockedFetch(async (url) => {
    if (url === "https://oauth2.googleapis.com/token") {
      return new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: { message: "GSC down" } }), { status: 500 });
  }, async () => {
    const failRes = await apiSnapshots.onRequest(
      makeContext(
        new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", {
          method: "POST",
          headers: { ...authHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ month: "2026-11" }),
        }),
        env,
      ),
    );
    assert.equal(failRes.status, 502);
  });
  assert.equal(env.RANK_TRACKER_KV._data.size, 0, "GSC error must abort without persisting snapshot");

  // 8) Save 2026-11, save 2026-12, verify 2026-11 preserved, duplicate 2026-11 -> 409
  await withMockedFetch(async (url, init) => {
    if (url === "https://oauth2.googleapis.com/token") {
      return new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
    }
    const body = JSON.parse(init.body);
    if (body.startDate === "2026-11-01") {
      return new Response(
        JSON.stringify({
          rows: [
            { keys: ["seo for manufacturers in houston", "https://kinetixrevenue.com/manufacturer-seo-usa", "usa"], clicks: 2, impressions: 20, position: 14.2 },
          ],
        }),
        { status: 200 },
      );
    }
    return new Response(
      JSON.stringify({
        rows: [
          { keys: ["seo for manufacturers in houston", "https://kinetixrevenue.com/manufacturer-seo-usa", "usa"], clicks: 5, impressions: 40, position: 9.2 },
        ],
      }),
      { status: 200 },
    );
  }, async () => {
    const saveNov = await apiSnapshots.onRequest(
      makeContext(
        new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", {
          method: "POST",
          headers: { ...authHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ month: "2026-11" }),
        }),
        env,
      ),
    );
    assert.ok(
      saveNov.status === 200 || saveNov.status === 201,
      `POST /snapshots must return 200 or 201, got ${saveNov.status}`,
    );

    const novRawBefore = await env.RANK_TRACKER_KV.get("snapshot:2026-11", "text");

    const saveDec = await apiSnapshots.onRequest(
      makeContext(
        new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", {
          method: "POST",
          headers: { ...authHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ month: "2026-12" }),
        }),
        env,
      ),
    );
    assert.ok(
      saveDec.status === 200 || saveDec.status === 201,
      `POST /snapshots must return 200 or 201, got ${saveDec.status}`,
    );

    // Duplicate 2026-11 must return 409 and preserve 2026-11 verbatim
    const dupNov = await apiSnapshots.onRequest(
      makeContext(
        new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots", {
          method: "POST",
          headers: { ...authHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ month: "2026-11" }),
        }),
        env,
      ),
    );
    assert.equal(dupNov.status, 409);

    const novRawAfter = await env.RANK_TRACKER_KV.get("snapshot:2026-11", "text");
    assert.equal(novRawAfter, novRawBefore);
  });

  // 9) GET /snapshots for month 2026-12 + GET /export CSV with country & city filters
  const monthRes = await apiSnapshots.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots?month=2026-12", {
        headers: authHeaders,
      }),
      env,
    ),
  );
  assert.equal(monthRes.status, 200);
  const monthJson = await monthRes.json();
  assert.deepEqual(monthJson.months, ["2026-12", "2026-11"]);
  const returnedRows = monthJson.rows || monthJson.snapshot?.rows;
  assert.equal(returnedRows.length, 200);
  const houstonRow1 = returnedRows.find((r) => r.id === 1);
  const houstonRow2 = returnedRows.find((r) => r.id === 2);
  assert.equal(houstonRow1.position, 9.2);
  assert.equal(houstonRow1.google_page, 1);
  assert.equal(houstonRow1.change_display, "+5.0");
  assert.equal(houstonRow2.position, null);

  const exportRes = await apiExport.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/export?month=2026-12&country=USA&city=Houston", {
        headers: authHeaders,
      }),
      env,
    ),
  );
  assert.equal(exportRes.status, 200);
  assertSecurityHeaders(exportRes);
  assert.match(exportRes.headers.get("Content-Type") || "", /^text\/csv/i);
  assert.match(exportRes.headers.get("Content-Disposition") || "", /rank-tracker-2026-12\.csv/);
  const csvBody = await exportRes.text();
  const csvLines = csvBody.split("\r\n");
  assert.equal(csvLines[0], CSV_EXPORT_HEADERS.join(","));
  assert.equal(csvLines.length, 6);
  assert.ok(csvLines[1].includes(",9.2,1,+5.0,5,40"));
  assert.ok(csvLines[2].includes(",No impressions,No impressions,"));

  // 10) Invalid ?month format -> 400 on GET /snapshots and GET /export
  const badMonthSnap = await apiSnapshots.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/snapshots?month=2026-13", {
        headers: authHeaders,
      }),
      env,
    ),
  );
  assert.equal(badMonthSnap.status, 400);
  assertSecurityHeaders(badMonthSnap);

  const badMonthExport = await apiExport.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/export?month=bad", {
        headers: authHeaders,
      }),
      env,
    ),
  );
  assert.equal(badMonthExport.status, 400);
  assertSecurityHeaders(badMonthExport);

  // 11) Proxied x-forwarded-proto: https login sets Secure cookie
  const proxiedLoginRes = await apiLogin.onRequest(
    makeContext(
      new Request("http://localhost:8788/admin/api/rank-tracker/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-proto": "https",
        },
        body: JSON.stringify({ username: "admin", password: env.RANK_TRACKER_PASSWORD }),
      }),
      env,
    ),
  );
  assert.equal(proxiedLoginRes.status, 200);
  const proxiedCookie = parseSetCookieHeader(proxiedLoginRes.headers.get("Set-Cookie"));
  assert.ok(proxiedCookie.attrs.includes("httponly"));
  assert.ok(proxiedCookie.attrs.includes("secure"));

  // 12) Static/client asset scan for accidental server secret leaks
  for (const staticRel of ["admin/index.html", "admin/config.yml", "manufacturer-seo-usa.html"]) {
    const staticText = await fs.readFile(path.join(REPO_ROOT, staticRel), "utf8");
    assert.equal(/BEGIN (?:RSA )?PRIVATE KEY/.test(staticText), false, `${staticRel} must not contain private keys`);
    assert.equal(staticText.includes("RANK_TRACKER_PASSWORD"), false, `${staticRel} must not leak RANK_TRACKER_PASSWORD`);
    assert.equal(staticText.includes("RANK_TRACKER_SESSION_SECRET"), false, `${staticRel} must not leak RANK_TRACKER_SESSION_SECRET`);
  }

  // 13) Logout clears cookie
  const logoutRes = await apiLogout.onRequest(
    makeContext(
      new Request("https://kinetixrevenue.com/admin/api/rank-tracker/logout", {
        method: "POST",
        headers: authHeaders,
      }),
      env,
    ),
  );
  assert.equal(logoutRes.status, 200);
  assertSecurityHeaders(logoutRes);
  const clearedCookie = parseSetCookieHeader(logoutRes.headers.get("Set-Cookie"));
  assert.equal(clearedCookie.name, SESSION_COOKIE_NAME);
  assert.ok(clearedCookie.attrs.includes("max-age=0"));
});

test(
  "Optional live GSC smoke test (runs only when GSC_LIVE_TEST === '1')",
  { skip: process.env.GSC_LIVE_TEST !== "1" },
  async () => {
    const month = process.env.GSC_TEST_MONTH || new Date().toISOString().slice(0, 7);
    const result = await fetchGscRowsForMonth({
      month,
      env: process.env,
    });
    assert.ok(Array.isArray(result.rows));
    const matched = matchKeywordsWithGscRows(getTrackedKeywords(), result.rows);
    assert.equal(matched.length, 200);
  },
);
