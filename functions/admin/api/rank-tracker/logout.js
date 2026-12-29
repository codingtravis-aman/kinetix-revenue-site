import { buildLogoutCookie, jsonResponse } from "../../../_lib/rank-tracker/auth.js";

export async function onRequest(context) {
  const { request } = context;

  if (request.method !== "POST") {
    return jsonResponse(
      { error: "Method Not Allowed" },
      { status: 405, headers: { Allow: "POST" } },
    );
  }

  return jsonResponse(
    { ok: true },
    {
      status: 200,
      headers: {
        "Set-Cookie": buildLogoutCookie(request),
      },
    },
  );
}
