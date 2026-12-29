import {
  authenticateRequest,
  buildSecurityHeaders,
  jsonResponse,
} from "../../../_lib/rank-tracker/auth.js";
import { buildMonthlyCsv } from "../../../_lib/rank-tracker/csv-export.js";
import { StoreConfigError, createSnapshotStore } from "../../../_lib/rank-tracker/store.js";
import {
  ValidationError,
  assertValidMonthFormat,
  getPreviousCalendarMonth,
} from "../../../_lib/rank-tracker/tracker.js";

export async function onRequest(context) {
  const { request, env } = context;
  const auth = await authenticateRequest(request, env);

  if (!auth.authenticated) {
    return jsonResponse({ error: "Unauthorized" }, { status: 401 });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return jsonResponse(
      { error: "Method Not Allowed" },
      { status: 405, headers: { Allow: "GET, HEAD" } },
    );
  }

  try {
    const store = createSnapshotStore(env);
    const url = new URL(request.url);
    const requestedMonth = (url.searchParams.get("month") || "").trim();
    const country = url.searchParams.get("country") || "";
    const city = url.searchParams.get("city") || "";
    const search = url.searchParams.get("search") || "";

    let targetMonth = requestedMonth;
    if (targetMonth) {
      assertValidMonthFormat(targetMonth);
    } else {
      const months = await store.listMonths();
      if (months.length === 0) {
        return jsonResponse(
          { error: "No snapshots available to export." },
          { status: 400 },
        );
      }
      targetMonth = months[0];
    }

    const snapshot = await store.getSnapshot(targetMonth);
    if (!snapshot) {
      return jsonResponse(
        { error: `Snapshot for ${targetMonth} not found.` },
        { status: 404 },
      );
    }

    const prevMonth = getPreviousCalendarMonth(targetMonth);
    const previousSnapshot = await store.getSnapshot(prevMonth);
    const csv = buildMonthlyCsv({
      snapshot,
      previousSnapshot,
      filters: { country, city, search },
    });

    const headers = buildSecurityHeaders({
      isHtml: false,
      extraHeaders: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="rank-tracker-${targetMonth}.csv"`,
      },
    });

    return new Response(request.method === "HEAD" ? null : csv, {
      status: 200,
      headers,
    });
  } catch (err) {
    if (err instanceof ValidationError) {
      return jsonResponse({ error: err.message }, { status: err.status || 400 });
    }
    if (err instanceof StoreConfigError) {
      return jsonResponse({ error: err.message }, { status: 503 });
    }
    return jsonResponse({ error: err?.message || "Internal Server Error" }, { status: 500 });
  }
}
