import {
  authenticateRequest,
  buildSecurityHeaders,
  htmlResponse,
  jsonResponse,
} from "../../_lib/rank-tracker/auth.js";
import { renderLoginPage } from "../../_lib/rank-tracker/views.js";

function sendHtml(html, status, method) {
  if (method === "HEAD") {
    const headers = buildSecurityHeaders({ isHtml: true });
    headers.set("Content-Type", "text/html; charset=utf-8");
    return new Response(null, { status, headers });
  }
  return htmlResponse(html, { status });
}

export async function onRequest(context) {
  const { request, env } = context;
  const auth = await authenticateRequest(request, env);

  if (!auth.authenticated) {
    return sendHtml(
      renderLoginPage({ configured: auth.configured }),
      401,
      request.method,
    );
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return jsonResponse(
      { error: "Method Not Allowed" },
      { status: 405, headers: { Allow: "GET, HEAD" } },
    );
  }

  const headers = buildSecurityHeaders({
    isHtml: false,
    extraHeaders: { Location: "/admin/rank-tracker" },
  });
  return new Response(null, { status: 302, headers });
}
