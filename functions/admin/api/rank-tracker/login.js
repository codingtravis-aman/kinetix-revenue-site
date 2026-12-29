import {
  buildSessionCookie,
  createSessionToken,
  isAuthConfigured,
  jsonResponse,
  verifyLoginCredentials,
} from "../../../_lib/rank-tracker/auth.js";

async function parseCredentialsBody(request) {
  const contentType = String(request.headers.get("content-type") || "").toLowerCase();
  const raw = await request.text();
  if (!raw.trim()) {
    return {};
  }
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(raw);
    return {
      username: params.get("username") ?? undefined,
      password: params.get("password") ?? "",
    };
  }
  return JSON.parse(raw);
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "POST") {
    return jsonResponse(
      { error: "Method Not Allowed" },
      { status: 405, headers: { Allow: "POST" } },
    );
  }

  if (!isAuthConfigured(env)) {
    return jsonResponse(
      { error: "Rank tracker auth is not configured." },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await parseCredentialsBody(request);
  } catch {
    return jsonResponse({ error: "Invalid request body." }, { status: 400 });
  }

  const result = await verifyLoginCredentials(
    { username: body?.username, password: body?.password },
    env,
  );

  if (!result.configured) {
    return jsonResponse(
      { error: "Rank tracker auth is not configured." },
      { status: 503 },
    );
  }

  if (!result.ok) {
    return jsonResponse({ error: "Invalid username or password." }, { status: 401 });
  }

  const token = await createSessionToken(
    { sub: result.username },
    env.RANK_TRACKER_SESSION_SECRET,
  );

  return jsonResponse(
    { ok: true, username: result.username },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildSessionCookie(token, request),
      },
    },
  );
}
