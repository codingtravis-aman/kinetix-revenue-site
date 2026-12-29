import { bytesToBase64Url, textToBase64Url } from "./auth.js";

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GSC_API_BASE = "https://www.googleapis.com/webmasters/v3/sites";
export const GSC_COUNTRY_REGEX = "^(usa|gbr|are|ind)$";
export const GSC_QUERY_PREFIX_REGEX =
  "^(seo for manufacturers in |seo services for manufacturers in |manufacturing seo agency |b2b seo company |industrial seo services )";
export const DEFAULT_ROW_LIMIT = 25000;

const encoder = new TextEncoder();

export class GscConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "GscConfigError";
    this.status = 503;
  }
}

export class GscApiError extends Error {
  constructor(message, upstreamStatus = 502) {
    super(message);
    this.name = "GscApiError";
    this.status = 502;
    this.upstreamStatus = upstreamStatus;
  }
}

function decodeBase64ToBytes(b64) {
  const cleaned = String(b64).replace(/\s+/g, "");
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function pemToPkcs8Bytes(pem) {
  const normalized = String(pem ?? "").replace(/\\n/g, "\n").trim();
  const match = normalized.match(
    /-----BEGIN PRIVATE KEY-----([\s\S]+?)-----END PRIVATE KEY-----/,
  );
  const body = match ? match[1] : normalized;
  if (!body || /-----BEGIN RSA PRIVATE KEY-----/.test(normalized)) {
    throw new GscConfigError(
      "GSC private key must be a valid PKCS#8 PEM key (BEGIN PRIVATE KEY).",
    );
  }
  try {
    return decodeBase64ToBytes(body);
  } catch {
    throw new GscConfigError("GSC private key PEM contains invalid base64 data.");
  }
}

export async function importPkcs8PrivateKey(pem) {
  const keyBytes = pemToPkcs8Bytes(pem);
  try {
    return await crypto.subtle.importKey(
      "pkcs8",
      keyBytes.buffer,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"],
    );
  } catch {
    throw new GscConfigError("Failed to import GSC PKCS#8 private key.");
  }
}

export async function createServiceAccountJwt({
  clientEmail,
  privateKeyPem,
  tokenUri = GOOGLE_TOKEN_URL,
  nowMs = Date.now(),
}) {
  if (!clientEmail || !privateKeyPem) {
    throw new GscConfigError("Service account email and private key are required.");
  }
  const nowSec = Math.floor(nowMs / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const claims = {
    iss: clientEmail,
    scope: GSC_SCOPE,
    aud: tokenUri || GOOGLE_TOKEN_URL,
    iat: nowSec,
    exp: nowSec + 3600,
  };
  const signingInput = `${textToBase64Url(JSON.stringify(header))}.${textToBase64Url(JSON.stringify(claims))}`;
  const key = await importPkcs8PrivateKey(privateKeyPem);
  const sig = new Uint8Array(
    await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, encoder.encode(signingInput)),
  );
  return `${signingInput}.${bytesToBase64Url(sig)}`;
}

export function resolveGscCredentials(env) {
  const siteUrl = typeof env?.GSC_SITE_URL === "string" ? env.GSC_SITE_URL.trim() : "";
  if (!siteUrl) {
    throw new GscConfigError("GSC_SITE_URL is not configured.");
  }

  const rawSaJson =
    typeof env?.GSC_SERVICE_ACCOUNT_JSON === "string" ? env.GSC_SERVICE_ACCOUNT_JSON.trim() : "";
  if (rawSaJson) {
    let parsed;
    try {
      parsed = JSON.parse(rawSaJson);
    } catch {
      throw new GscConfigError("GSC_SERVICE_ACCOUNT_JSON is not valid JSON.");
    }
    const clientEmail = String(parsed?.client_email || "").trim();
    const privateKey = String(parsed?.private_key || "").trim();
    const tokenUri = String(parsed?.token_uri || GOOGLE_TOKEN_URL).trim() || GOOGLE_TOKEN_URL;
    if (!clientEmail || !privateKey) {
      throw new GscConfigError(
        "GSC_SERVICE_ACCOUNT_JSON must include client_email and private_key.",
      );
    }
    return {
      mode: "service_account",
      siteUrl,
      clientEmail,
      privateKey,
      tokenUri,
    };
  }

  const saEmail =
    typeof env?.GSC_SERVICE_ACCOUNT_EMAIL === "string"
      ? env.GSC_SERVICE_ACCOUNT_EMAIL.trim()
      : "";
  const saKey = typeof env?.GSC_PRIVATE_KEY === "string" ? env.GSC_PRIVATE_KEY.trim() : "";
  if (saEmail && saKey) {
    return {
      mode: "service_account",
      siteUrl,
      clientEmail: saEmail,
      privateKey: saKey,
      tokenUri: GOOGLE_TOKEN_URL,
    };
  }

  const clientId = typeof env?.GSC_CLIENT_ID === "string" ? env.GSC_CLIENT_ID.trim() : "";
  const clientSecret =
    typeof env?.GSC_CLIENT_SECRET === "string" ? env.GSC_CLIENT_SECRET.trim() : "";
  const refreshToken =
    typeof env?.GSC_REFRESH_TOKEN === "string" ? env.GSC_REFRESH_TOKEN.trim() : "";
  if (clientId && clientSecret && refreshToken) {
    return {
      mode: "refresh_token",
      siteUrl,
      clientId,
      clientSecret,
      refreshToken,
      tokenUri: GOOGLE_TOKEN_URL,
    };
  }

  throw new GscConfigError(
    "GSC credentials are not configured. Set GSC_SERVICE_ACCOUNT_JSON, or GSC_SERVICE_ACCOUNT_EMAIL + GSC_PRIVATE_KEY, or OAuth2 refresh credentials.",
  );
}

export async function getGscAccessToken(env, { fetchImpl = fetch, nowMs = Date.now() } = {}) {
  const creds = resolveGscCredentials(env);

  let body;
  if (creds.mode === "service_account") {
    const assertion = await createServiceAccountJwt({
      clientEmail: creds.clientEmail,
      privateKeyPem: creds.privateKey,
      tokenUri: creds.tokenUri,
      nowMs,
    });
    body = new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    });
  } else {
    body = new URLSearchParams({
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      refresh_token: creds.refreshToken,
      grant_type: "refresh_token",
    });
  }

  let res;
  try {
    res = await fetchImpl(creds.tokenUri, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });
  } catch (err) {
    throw new GscApiError(
      `Failed to contact Google OAuth2 token endpoint: ${err?.message || "network error"}`,
    );
  }

  let data;
  try {
    data = await res.json();
  } catch {
    throw new GscApiError(
      `Google OAuth2 token endpoint returned non-JSON response (HTTP ${res.status}).`,
      res.status,
    );
  }

  if (!res.ok || !data?.access_token) {
    const detail = data?.error_description || data?.error || `HTTP ${res.status}`;
    throw new GscApiError(`Google OAuth2 token exchange failed: ${detail}`, res.status);
  }

  return {
    accessToken: data.access_token,
    siteUrl: creds.siteUrl,
  };
}

export function getMonthDateRange(month, now = new Date()) {
  if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error(`Invalid month format "${month}". Expected YYYY-MM.`);
  }
  const [yearStr, monthStr] = month.split("-");
  const year = Number(yearStr);
  const monthNum = Number(monthStr);
  const lastDay = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();

  const currentUtcMonth = now.toISOString().slice(0, 7);
  const todayUtc = now.toISOString().slice(0, 10);
  const isCurrentMonth = month === currentUtcMonth;

  const startDate = `${yearStr}-${monthStr}-01`;
  const endDate = isCurrentMonth
    ? todayUtc
    : `${yearStr}-${monthStr}-${String(lastDay).padStart(2, "0")}`;
  const dataState = isCurrentMonth ? "all" : "final";

  return { startDate, endDate, dataState };
}

export async function fetchGscRowsForMonth({
  month,
  env,
  fetchImpl = fetch,
  now = new Date(),
  rowLimit = DEFAULT_ROW_LIMIT,
} = {}) {
  const { startDate, endDate, dataState } = getMonthDateRange(month, now);
  const { accessToken, siteUrl } = await getGscAccessToken(env, {
    fetchImpl,
    nowMs: now.getTime(),
  });

  const endpoint = `${GSC_API_BASE}/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
  const allRows = [];
  let startRow = 0;

  while (true) {
    const requestPayload = {
      startDate,
      endDate,
      dimensions: ["query", "page", "country"],
      dimensionFilterGroups: [
        {
          groupType: "and",
          filters: [
            {
              dimension: "country",
              operator: "includingRegex",
              expression: GSC_COUNTRY_REGEX,
            },
            {
              dimension: "query",
              operator: "includingRegex",
              expression: GSC_QUERY_PREFIX_REGEX,
            },
          ],
        },
      ],
      dataState,
      rowLimit,
      startRow,
    };

    let res;
    try {
      res = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
      });
    } catch (err) {
      throw new GscApiError(
        `Failed to query Google Search Console API: ${err?.message || "network error"}`,
      );
    }

    let data;
    try {
      data = await res.json();
    } catch {
      throw new GscApiError(
        `Google Search Console API returned non-JSON response (HTTP ${res.status}).`,
        res.status,
      );
    }

    if (!res.ok) {
      const msg = data?.error?.message || data?.error_description || `HTTP ${res.status}`;
      throw new GscApiError(`Google Search Console API error: ${msg}`, res.status);
    }

    const pageRows = Array.isArray(data?.rows) ? data.rows : [];
    for (const row of pageRows) {
      allRows.push(row);
    }

    if (pageRows.length < rowLimit) {
      break;
    }
    startRow += pageRows.length;
  }

  return {
    siteUrl,
    month,
    startDate,
    endDate,
    dataState,
    rows: allRows,
  };
}
