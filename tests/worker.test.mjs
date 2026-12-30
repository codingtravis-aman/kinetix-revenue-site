import assert from "node:assert/strict";
import test from "node:test";
import worker from "../worker.js";

function createAssetsStub() {
  const calls = [];
  return {
    calls,
    async fetch(request) {
      const url = new URL(request.url);
      calls.push(url.pathname);
      return new Response(`ASSET:${url.pathname}`, {
        status: 200,
        headers: { "Content-Type": "text/plain" },
      });
    },
  };
}

function createEnv(overrides = {}) {
  return {
    ASSETS: createAssetsStub(),
    RANK_TRACKER_USERNAME: "admin",
    RANK_TRACKER_PASSWORD: "test-password-123",
    RANK_TRACKER_SESSION_SECRET: "a".repeat(64),
    GSC_SITE_URL: "https://kinetixrevenue.com/",
    ...overrides,
  };
}

test("blocks functions/, tests/, .data/, .dev.vars, .env* and config files with 404", async () => {
  const env = createEnv();
  const blocked = [
    "/functions/admin/rank-tracker.js",
    "/functions/_lib/rank-tracker/auth.js",
    "/%66unctions/admin/rank-tracker.js",
    "/%2566unctions/admin/rank-tracker.js",
    "/FUNCTIONS/admin/rank-tracker.js",
    "/tests/rank-tracker.test.mjs",
    "/.data/snapshots.json",
    "/.dev.vars",
    "/.dev.vars.local",
    "/.env",
    "/.env.local",
    "/.env.production",
    "/sub/.env",
    "/%2eenv",
    "/worker.js",
    "/wrangler.toml",
    "/package.json",
    "/.assetsignore",
    "/Copywriter.md",
    "/apply_color_fix.py",
    "/Kinetix%20Revenue%20%E2%80%93%20150%20Keyword%20Map.xlsx",
    "/kinetix-revenue.zip",
  ];

  for (const path of blocked) {
    const res = await worker.fetch(new Request(`https://kinetixrevenue.com${path}`), env, {});
    assert.equal(res.status, 404, `Expected 404 for ${path}, got ${res.status}`);
    assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.equal(res.headers.get("Cache-Control"), "no-store");
  }
  assert.equal(env.ASSETS.calls.length, 0, "Blocked paths must never hit env.ASSETS");
});

test("routes /api/rank-tracker/* and /admin/api/rank-tracker/* to functions handlers", async () => {
  const env = createEnv();

  for (const prefix of ["/api/rank-tracker", "/admin/api/rank-tracker"]) {
    const snaps = await worker.fetch(new Request(`https://kinetixrevenue.com${prefix}/snapshots`), env, {});
    assert.equal(snaps.status, 401, `${prefix}/snapshots must require auth`);

    const exp = await worker.fetch(new Request(`https://kinetixrevenue.com${prefix}/export`), env, {});
    assert.equal(exp.status, 401, `${prefix}/export must require auth`);

    const badLogin = await worker.fetch(
      new Request(`https://kinetixrevenue.com${prefix}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "wrong" }),
      }),
      env,
      {},
    );
    assert.equal(badLogin.status, 401, `${prefix}/login must reject wrong password`);

    const okLogin = await worker.fetch(
      new Request(`https://kinetixrevenue.com${prefix}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "admin", password: "test-password-123" }),
      }),
      env,
      {},
    );
    assert.equal(okLogin.status, 200, `${prefix}/login must accept valid credentials`);
    assert.match(okLogin.headers.get("Set-Cookie") || "", /kx_rt_session=/);

    const logout = await worker.fetch(
      new Request(`https://kinetixrevenue.com${prefix}/logout`, { method: "POST" }),
      env,
      {},
    );
    assert.equal(logout.status, 200, `${prefix}/logout must return 200`);

    const unknown = await worker.fetch(new Request(`https://kinetixrevenue.com${prefix}/unknown`), env, {});
    assert.equal(unknown.status, 404, `${prefix}/unknown must return JSON 404`);
    assert.match(unknown.headers.get("Content-Type") || "", /application\/json/);
  }

  assert.equal(env.ASSETS.calls.length, 0, "API routes must never hit env.ASSETS");
});

test("routes /admin/rank-tracker pages to functions handlers with noindex", async () => {
  const env = createEnv();
  for (const path of ["/admin/rank-tracker", "/admin/rank-tracker/", "/admin/rank-tracker.html"]) {
    const res = await worker.fetch(new Request(`https://kinetixrevenue.com${path}`), env, {});
    assert.equal(res.status, 401, `Expected 401 login page for ${path}`);
    assert.equal(res.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.equal(res.headers.get("Cache-Control"), "no-store");
  }
  assert.equal(env.ASSETS.calls.length, 0);
});

test("serves public site assets via env.ASSETS", async () => {
  const env = createEnv();
  for (const path of ["/", "/london-growth-agency", "/services/next-gen-search", "/admin/", "/assets/js/kx-cro-tracking.js"]) {
    const res = await worker.fetch(new Request(`https://kinetixrevenue.com${path}`), env, {});
    assert.equal(res.status, 200);
    assert.equal(await res.text(), `ASSET:${path}`);
  }
  assert.deepEqual(env.ASSETS.calls, [
    "/",
    "/london-growth-agency",
    "/services/next-gen-search",
    "/admin/",
    "/assets/js/kx-cro-tracking.js",
  ]);
});
