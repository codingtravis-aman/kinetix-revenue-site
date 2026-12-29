import { authenticateRequest, jsonResponse } from "../../../_lib/rank-tracker/auth.js";
import { GscApiError, GscConfigError } from "../../../_lib/rank-tracker/gsc.js";
import { getTrackedKeywords } from "../../../_lib/rank-tracker/keywords-csv.js";
import {
  SnapshotExistsError,
  StoreConfigError,
  createSnapshotStore,
} from "../../../_lib/rank-tracker/store.js";
import {
  ValidationError,
  assertValidMonthFormat,
  computeChangeVsLastMonth,
  createAndSaveMonthlySnapshot,
  filterRows,
  getCurrentUtcMonth,
  getPreviousCalendarMonth,
  validateMonth,
} from "../../../_lib/rank-tracker/tracker.js";

function buildEmptyStateRows() {
  return getTrackedKeywords().map((item) => ({
    id: item.id,
    country: item.country,
    city: item.city,
    keyword: item.keyword,
    target_page: item.target_page,
    ranking_url: null,
    ranking_url_display: "—",
    position: null,
    position_display: "No impressions",
    google_page: null,
    google_page_display: "No impressions",
    clicks: 0,
    impressions: 0,
    status: "No impressions",
    change_delta: null,
    change_display: "—",
  }));
}

function summarizeSnapshot(allRows, filteredRows, createdAt = null) {
  let rankedCount = 0;
  let pageOneCount = 0;
  let noImpressionsCount = 0;
  for (const row of allRows) {
    if (row.position !== null && row.position !== undefined) {
      rankedCount++;
      if (row.google_page === 1) pageOneCount++;
    } else {
      noImpressionsCount++;
    }
  }

  return {
    totalKeywords: allRows.length,
    rankedCount,
    pageOneCount,
    noImpressionsCount,
    filteredTotal: filteredRows.length,
    createdAt,
  };
}

function mapErrorToResponse(err) {
  if (err instanceof ValidationError) {
    return jsonResponse({ error: err.message }, { status: err.status || 400 });
  }
  if (err instanceof SnapshotExistsError) {
    return jsonResponse({ error: err.message, month: err.month }, { status: 409 });
  }
  if (err instanceof GscConfigError || err instanceof StoreConfigError) {
    return jsonResponse({ error: err.message }, { status: 503 });
  }
  if (err instanceof GscApiError) {
    return jsonResponse({ error: err.message }, { status: 502 });
  }
  return jsonResponse({ error: err?.message || "Internal Server Error" }, { status: 500 });
}

export async function onRequest(context) {
  const { request, env } = context;
  const auth = await authenticateRequest(request, env);

  if (!auth.authenticated) {
    return jsonResponse({ error: "Unauthorized" }, { status: 401 });
  }

  if (request.method === "GET") {
    try {
      const store = createSnapshotStore(env);
      const url = new URL(request.url);
      const requestedMonth = (url.searchParams.get("month") || "").trim();
      const country = url.searchParams.get("country") || "";
      const city = url.searchParams.get("city") || "";
      const search = url.searchParams.get("search") || "";

      if (requestedMonth) {
        assertValidMonthFormat(requestedMonth);
      }

      const months = await store.listMonths();

      if (months.length === 0) {
        if (requestedMonth) {
          return jsonResponse(
            { error: `Snapshot for ${requestedMonth} not found.` },
            { status: 404 },
          );
        }
        const baseRows = buildEmptyStateRows();
        const filtered = filterRows(baseRows, { country, city, search });
        return jsonResponse(
          {
            months: [],
            selectedMonth: null,
            previousMonth: null,
            snapshot: null,
            rows: filtered,
            keywords: filtered,
            summary: summarizeSnapshot(baseRows, filtered, null),
          },
          { status: 200 },
        );
      }

      const targetMonth = requestedMonth || months[0];
      const snapshot = await store.getSnapshot(targetMonth);
      if (!snapshot) {
        return jsonResponse(
          { error: `Snapshot for ${targetMonth} not found.` },
          { status: 404 },
        );
      }

      const prevMonth = getPreviousCalendarMonth(targetMonth);
      const previousSnapshot = await store.getSnapshot(prevMonth);
      const enrichedRows = computeChangeVsLastMonth(snapshot, previousSnapshot);
      const filteredRows = filterRows(enrichedRows, { country, city, search });

      return jsonResponse(
        {
          months,
          selectedMonth: snapshot.month,
          previousMonth: previousSnapshot ? prevMonth : null,
          snapshot: {
            month: snapshot.month,
            createdAt: snapshot.createdAt,
            siteUrl: snapshot.siteUrl,
            startDate: snapshot.startDate,
            endDate: snapshot.endDate,
            totalKeywords: snapshot.totalKeywords,
            rankedCount: snapshot.rankedCount,
          },
          rows: filteredRows,
          keywords: filteredRows,
          summary: summarizeSnapshot(enrichedRows, filteredRows, snapshot.createdAt),
        },
        { status: 200 },
      );
    } catch (err) {
      return mapErrorToResponse(err);
    }
  }

  if (request.method === "POST") {
    let body = {};
    try {
      const raw = await request.text();
      if (raw.trim()) {
        body = JSON.parse(raw);
      }
    } catch {
      return jsonResponse({ error: "Invalid JSON request body." }, { status: 400 });
    }

    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      return jsonResponse({ error: "Request body must be a JSON object." }, { status: 400 });
    }

    const now = env?.RANK_TRACKER_NOW ? new Date(env.RANK_TRACKER_NOW) : new Date();
    const fetchImpl = typeof env?.RANK_TRACKER_FETCH === "function" ? env.RANK_TRACKER_FETCH : fetch;

    try {
      const requestedMonth =
        typeof body.month === "string" && body.month.trim()
          ? body.month.trim()
          : getCurrentUtcMonth(now);
      validateMonth(requestedMonth, now);

      const store = createSnapshotStore(env);
      const saved = await createAndSaveMonthlySnapshot({
        month: requestedMonth,
        store,
        env,
        fetchImpl,
        now,
      });
      const months = await store.listMonths();

      return jsonResponse(
        {
          ok: true,
          month: saved.month,
          months,
          snapshot: {
            month: saved.month,
            createdAt: saved.createdAt,
            siteUrl: saved.siteUrl,
            startDate: saved.startDate,
            endDate: saved.endDate,
            totalKeywords: saved.totalKeywords,
            rankedCount: saved.rankedCount,
          },
          rows: saved.rows,
        },
        { status: 201 },
      );
    } catch (err) {
      return mapErrorToResponse(err);
    }
  }

  return jsonResponse(
    { error: "Method Not Allowed" },
    { status: 405, headers: { Allow: "GET, POST" } },
  );
}
