export const SESSION_COOKIE_NAME = "kx_rt_session";
export const SESSION_TTL_SECONDS = 43200; // 12 hours

export const HTML_CSP =
  "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; form-action 'self'";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function bytesToBase64Url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < arr.length; i += chunkSize) {
    binary += String.fromCharCode(...arr.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function base64UrlToBytes(str) {
  if (typeof str !== "string" || str.length === 0 || /[^A-Za-z0-9\-_]/.test(str)) {
    throw new Error("Invalid base64url string.");
  }
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function textToBase64Url(text) {
  return bytesToBase64Url(encoder.encode(String(text)));
}

export function base64UrlToText(str) {
  return decoder.decode(base64UrlToBytes(str));
}

export function constantTimeEqualBytes(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) {
    return false;
  }
  if (a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function sha256Bytes(text) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(String(text ?? "")));
  return new Uint8Array(digest);
}

export async function constantTimeEqualStrings(a, b) {
  const [hashA, hashB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  return constantTimeEqualBytes(hashA, hashB);
}

export function isAuthConfigured(env) {
  const password = typeof env?.RANK_TRACKER_PASSWORD === "string" ? env.RANK_TRACKER_PASSWORD : "";
  const secret =
    typeof env?.RANK_TRACKER_SESSION_SECRET === "string" ? env.RANK_TRACKER_SESSION_SECRET : "";
  return password.length > 0 && secret.length > 0;
}

export function getConfiguredUsername(env) {
  const username =
    typeof env?.RANK_TRACKER_USERNAME === "string" ? env.RANK_TRACKER_USERNAME.trim() : "";
  return username || "admin";
}

export async function verifyLoginCredentials({ username, password } = {}, env) {
  if (!isAuthConfigured(env)) {
    return { ok: false, configured: false, reason: "Rank tracker auth is not configured" };
  }

  const hasCustomUsername =
    typeof env?.RANK_TRACKER_USERNAME === "string" && env.RANK_TRACKER_USERNAME.trim().length > 0;
  const expectedUsername = getConfiguredUsername(env);
  const submittedUsername =
    (username === undefined || username === null) && !hasCustomUsername
      ? "admin"
      : String(username ?? "");
  const submittedPassword = typeof password === "string" ? password : String(password ?? "");

  const [userOk, passOk] = await Promise.all([
    constantTimeEqualStrings(submittedUsername, expectedUsername),
    constantTimeEqualStrings(submittedPassword, env.RANK_TRACKER_PASSWORD),
  ]);

  if (!userOk || !passOk) {
    return { ok: false, configured: true, reason: "Invalid credentials" };
  }

  return { ok: true, configured: true, username: expectedUsername };
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(String(secret)),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

export async function createSessionToken(
  { sub = "admin", ttlSeconds = SESSION_TTL_SECONDS, nowMs = Date.now() } = {},
  secret,
) {
  if (typeof secret !== "string" || secret.length === 0) {
    throw new Error("RANK_TRACKER_SESSION_SECRET is required.");
  }
  const iat = Math.floor(nowMs / 1000);
  const exp = iat + ttlSeconds;
  const payload = { sub: String(sub || "admin"), iat, exp };
  const payloadB64 = textToBase64Url(JSON.stringify(payload));
  const key = await importHmacKey(secret);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64)));
  return `${payloadB64}.${bytesToBase64Url(sig)}`;
}

export async function verifySessionToken(token, secret, nowMs = Date.now()) {
  if (typeof token !== "string" || typeof secret !== "string" || !token || !secret) {
    return { valid: false, payload: null };
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, payload: null };
  }

  const [payloadB64, sigB64] = parts;
  let providedSig;
  try {
    providedSig = base64UrlToBytes(sigB64);
  } catch {
    return { valid: false, payload: null };
  }

  if (providedSig.length !== 32) {
    return { valid: false, payload: null };
  }

  const key = await importHmacKey(secret);
  const expectedSig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64)),
  );
  if (!constantTimeEqualBytes(expectedSig, providedSig)) {
    return { valid: false, payload: null };
  }

  let payload;
  try {
    payload = JSON.parse(base64UrlToText(payloadB64));
  } catch {
    return { valid: false, payload: null };
  }

  if (
    !payload ||
    typeof payload.sub !== "string" ||
    !Number.isFinite(payload.iat) ||
    !Number.isFinite(payload.exp)
  ) {
    return { valid: false, payload: null };
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (nowSec >= payload.exp || payload.iat > nowSec + 60) {
    return { valid: false, payload: null };
  }

  return { valid: true, payload };
}

export function parseCookies(cookieHeader) {
  const result = Object.create(null);
  if (typeof cookieHeader !== "string" || cookieHeader.trim() === "") {
    return result;
  }
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = pair.slice(0, eqIndex).trim();
    const rawVal = pair.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function isHttpsRequest(request) {
  try {
    const proto = new URL(request.url).protocol;
    if (proto === "https:") return true;
  } catch {
    // Ignore malformed URLs and inspect forwarded headers
  }
  const xfp = String(request?.headers?.get?.("x-forwarded-proto") || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  return xfp === "https";
}

export function buildSessionCookie(token, request, maxAgeSeconds = SESSION_TTL_SECONDS) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/admin",
    "SameSite=Lax",
    `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
  ];
  if (isHttpsRequest(request)) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function buildLogoutCookie(request) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/admin",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isHttpsRequest(request)) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export async function authenticateRequest(request, env, nowMs = Date.now()) {
  if (!isAuthConfigured(env)) {
    return { authenticated: false, configured: false, session: null };
  }
  const cookieHeader = request?.headers?.get?.("cookie") || "";
  const cookies = parseCookies(cookieHeader);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) {
    return { authenticated: false, configured: true, session: null };
  }
  const verified = await verifySessionToken(token, env.RANK_TRACKER_SESSION_SECRET, nowMs);
  return {
    authenticated: verified.valid,
    configured: true,
    session: verified.payload,
  };
}

export function buildSecurityHeaders({ isHtml = false, extraHeaders = {} } = {}) {
  const headers = new Headers(extraHeaders);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (isHtml) {
    headers.set("Content-Security-Policy", HTML_CSP);
  }
  return headers;
}

export function jsonResponse(body, { status = 200, headers = {} } = {}) {
  const resHeaders = buildSecurityHeaders({ isHtml: false, extraHeaders: headers });
  if (!resHeaders.has("Content-Type")) {
    resHeaders.set("Content-Type", "application/json; charset=utf-8");
  }
  return new Response(JSON.stringify(body), { status, headers: resHeaders });
}

export function htmlResponse(html, { status = 200, headers = {} } = {}) {
  const resHeaders = buildSecurityHeaders({ isHtml: true, extraHeaders: headers });
  if (!resHeaders.has("Content-Type")) {
    resHeaders.set("Content-Type", "text/html; charset=utf-8");
  }
  return new Response(html, { status, headers: resHeaders });
}
