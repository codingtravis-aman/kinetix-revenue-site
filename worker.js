import { onRequest as rankTrackerPage } from "./functions/admin/rank-tracker.js";
import { onRequest as rankTrackerIndex } from "./functions/admin/rank-tracker/index.js";
import { onRequest as rankTrackerHtml } from "./functions/admin/rank-tracker.html.js";
import { onRequest as apiLogin } from "./functions/admin/api/rank-tracker/login.js";
import { onRequest as apiLogout } from "./functions/admin/api/rank-tracker/logout.js";
import { onRequest as apiSnapshots } from "./functions/admin/api/rank-tracker/snapshots.js";
import { onRequest as apiExport } from "./functions/admin/api/rank-tracker/export.js";

const BLOCKED_SEGMENTS = new Set([
  "functions",
  "tests",
  ".data",
  ".git",
  ".github",
  ".agent",
  ".ralphy",
  ".snapshots",
  ".vscode",
  "node_modules",
  "marketingskills",
]);

const BLOCKED_ROOT_FILES = new Set([
  "worker.js",
  "wrangler.toml",
  "wrangler.json",
  "wrangler.jsonc",
  "package.json",
  "package-lock.json",
  ".assetsignore",
  ".gitignore",
  "copywriter.md",
  "growth-log.md",
]);

const ROUTE_MAP = new Map([
  ["/admin/rank-tracker", rankTrackerPage],
  ["/admin/rank-tracker/", rankTrackerIndex],
  ["/admin/rank-tracker.html", rankTrackerHtml],
  ["/api/rank-tracker/login", apiLogin],
  ["/api/rank-tracker/logout", apiLogout],
  ["/api/rank-tracker/snapshots", apiSnapshots],
  ["/api/rank-tracker/export", apiExport],
  ["/admin/api/rank-tracker/login", apiLogin],
  ["/admin/api/rank-tracker/logout", apiLogout],
  ["/admin/api/rank-tracker/snapshots", apiSnapshots],
  ["/admin/api/rank-tracker/export", apiExport],
]);

function decodePathSafe(pathname) {
  let decoded = pathname;
  for (let i = 0; i < 2; i++) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      return null;
    }
  }
  return decoded;
}

function normalizePathname(rawPathname) {
  const decoded = decodePathSafe(rawPathname);
  if (decoded === null) return null;
  const normalized = decoded.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
  return normalized;
}

function isBlockedPath(normalizedPathname) {
  if (normalizedPathname === null) return true;
  const lower = normalizedPathname.toLowerCase();
  const segments = lower.split("/").filter(Boolean);

  for (const seg of segments) {
    if (BLOCKED_SEGMENTS.has(seg)) return true;
    if (seg === ".dev.vars" || seg.startsWith(".dev.vars.")) return true;
    if (seg === ".env" || seg.startsWith(".env.")) return true;
    if (seg.endsWith(".dev.vars") || seg.startsWith(".dev.vars")) return true;
    if (seg.startsWith(".env")) return true;
  }

  if (segments.length === 1 && BLOCKED_ROOT_FILES.has(segments[0])) {
    return true;
  }

  if (
    lower.endsWith(".py") ||
    lower.endsWith(".xlsx") ||
    lower.endsWith(".zip")
  ) {
    return true;
  }

  return false;
}

function privateNotFoundResponse(isJson = false) {
  const headers = new Headers({
    "X-Robots-Tag": "noindex, nofollow",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (isJson) {
    headers.set("Content-Type", "application/json; charset=utf-8");
    return new Response(JSON.stringify({ error: "Not Found" }), {
      status: 404,
      headers,
    });
  }
  headers.set("Content-Type", "text/plain; charset=utf-8");
  return new Response("Not Found", { status: 404, headers });
}

function makePagesContext(request, env, ctx) {
  return {
    request,
    env,
    params: {},
    data: {},
    functionPath: "",
    waitUntil: (promise) => {
      if (ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(promise);
      }
    },
    passThroughOnException: () => {
      if (ctx && typeof ctx.passThroughOnException === "function") {
        ctx.passThroughOnException();
      }
    },
    next: () => env.ASSETS.fetch(request),
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const normalizedPathname = normalizePathname(url.pathname);

    if (isBlockedPath(normalizedPathname)) {
      return privateNotFoundResponse(false);
    }

    const handler = ROUTE_MAP.get(normalizedPathname);
    if (handler) {
      return handler(makePagesContext(request, env, ctx));
    }

    if (
      normalizedPathname === "/api/rank-tracker" ||
      normalizedPathname.startsWith("/api/rank-tracker/") ||
      normalizedPathname === "/admin/api/rank-tracker" ||
      normalizedPathname.startsWith("/admin/api/rank-tracker/")
    ) {
      return privateNotFoundResponse(true);
    }

    return env.ASSETS.fetch(request);
  },
};
