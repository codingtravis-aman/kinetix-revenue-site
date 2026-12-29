import { COUNTRY_TO_GSC, getTrackedKeywords, normalizeKeyword } from "./keywords-csv.js";
import { fetchGscRowsForMonth } from "./gsc.js";
import { SnapshotExistsError } from "./store.js";

export const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export class ValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ValidationError";
    this.status = status;
  }
}

export function getCurrentUtcMonth(now = new Date()) {
  return now.toISOString().slice(0, 7);
}

export function isValidMonthFormat(month) {
  return typeof month === "string" && MONTH_REGEX.test(month);
}

export function assertValidMonthFormat(month) {
  if (!isValidMonthFormat(month)) {
    throw new ValidationError("Invalid month format. Expected YYYY-MM.", 400);
  }
  return month;
}

export function validateMonth(month, now = new Date()) {
  assertValidMonthFormat(month);
  const currentUtcMonth = getCurrentUtcMonth(now);
  if (month > currentUtcMonth) {
    throw new ValidationError("Future months cannot be snapshotted.", 400);
  }
  return month;
}

export function getPreviousCalendarMonth(month) {
  assertValidMonthFormat(month);
  const [yearStr, monthStr] = month.split("-");
  const year = Number(yearStr);
  const monthNum = Number(monthStr);
  if (monthNum === 1) {
    return `${year - 1}-12`;
  }
  return `${year}-${String(monthNum - 1).padStart(2, "0")}`;
}

export function computeGooglePage(position) {
  if (position === null || position === undefined || !Number.isFinite(position) || position <= 0) {
    return null;
  }
  return Math.ceil(position / 10);
}

export function normalizePathname(urlOrPath) {
  const raw = String(urlOrPath ?? "").trim();
  if (!raw) return "/";
  try {
    const parsed = raw.startsWith("/") ? new URL(raw, "https://kinetixrevenue.com") : new URL(raw);
    return parsed.pathname.replace(/\/+$/, "") || "/";
  } catch {
    return raw.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  }
}

function compareCandidateRows(a, b, targetPathNormalized) {
  if (b.impressions !== a.impressions) {
    return b.impressions - a.impressions;
  }
  if (b.clicks !== a.clicks) {
    return b.clicks - a.clicks;
  }
  if (a.position !== b.position) {
    return a.position - b.position;
  }
  const aTargetMatch = normalizePathname(a.page) === targetPathNormalized ? 1 : 0;
  const bTargetMatch = normalizePathname(b.page) === targetPathNormalized ? 1 : 0;
  if (bTargetMatch !== aTargetMatch) {
    return bTargetMatch - aTargetMatch;
  }
  if (a.page < b.page) return -1;
  if (a.page > b.page) return 1;
  return 0;
}

export function matchKeywordsWithGscRows(keywords, gscRows = []) {
  const tracked = Array.isArray(keywords) ? keywords : getTrackedKeywords();
  const rowIndex = new Map();

  for (const row of Array.isArray(gscRows) ? gscRows : []) {
    const keys = Array.isArray(row?.keys) ? row.keys : [];
    if (keys.length < 3) continue;

    const queryNorm = normalizeKeyword(keys[0]);
    const page = String(keys[1] ?? "").trim();
    const countryCode = String(keys[2] ?? "").trim().toLowerCase();
    const impressions = Number(row?.impressions ?? 0);
    const clicks = Number(row?.clicks ?? 0);
    const position = Number(row?.position ?? 0);

    if (
      !queryNorm ||
      !countryCode ||
      !Number.isFinite(impressions) ||
      impressions <= 0 ||
      !Number.isFinite(position) ||
      position <= 0
    ) {
      continue;
    }

    const bucketKey = `${queryNorm}::${countryCode}`;
    let bucket = rowIndex.get(bucketKey);
    if (!bucket) {
      bucket = [];
      rowIndex.set(bucketKey, bucket);
    }
    bucket.push({
      query: queryNorm,
      page,
      country: countryCode,
      impressions,
      clicks: Number.isFinite(clicks) && clicks > 0 ? clicks : 0,
      position,
    });
  }

  return tracked.map((item) => {
    const gscCountry = COUNTRY_TO_GSC[item.country];
    const queryNorm = normalizeKeyword(item.keyword);
    const matches = gscCountry ? rowIndex.get(`${queryNorm}::${gscCountry}`) : null;

    if (!matches || matches.length === 0) {
      return {
        id: item.id,
        country: item.country,
        city: item.city,
        keyword: item.keyword,
        target_page: item.target_page,
        ranking_url: null,
        position: null,
        google_page: null,
        clicks: 0,
        impressions: 0,
        status: "No impressions",
      };
    }

    let totalImpressions = 0;
    let totalClicks = 0;
    let weightedPositionSum = 0;
    const targetPathNormalized = normalizePathname(item.target_page);
    let bestRow = matches[0];

    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      totalImpressions += m.impressions;
      totalClicks += m.clicks;
      weightedPositionSum += m.position * m.impressions;
      if (i > 0 && compareCandidateRows(m, bestRow, targetPathNormalized) < 0) {
        bestRow = m;
      }
    }

    const position = Number((weightedPositionSum / totalImpressions).toFixed(2));
    const google_page = computeGooglePage(position);

    return {
      id: item.id,
      country: item.country,
      city: item.city,
      keyword: item.keyword,
      target_page: item.target_page,
      ranking_url: bestRow.page || null,
      position,
      google_page,
      clicks: totalClicks,
      impressions: totalImpressions,
      status: "Ranked",
    };
  });
}

export async function createAndSaveMonthlySnapshot({
  month,
  store,
  env,
  fetchImpl = fetch,
  now = new Date(),
  keywords = getTrackedKeywords(),
} = {}) {
  const targetMonth = validateMonth(month || getCurrentUtcMonth(now), now);

  if (await store.hasSnapshot(targetMonth)) {
    throw new SnapshotExistsError(targetMonth);
  }

  const gscResult = await fetchGscRowsForMonth({
    month: targetMonth,
    env,
    fetchImpl,
    now,
  });

  const rows = matchKeywordsWithGscRows(keywords, gscResult.rows);
  const rankedCount = rows.filter((r) => r.position !== null).length;

  const snapshot = {
    month: targetMonth,
    createdAt: now.toISOString(),
    siteUrl: gscResult.siteUrl,
    startDate: gscResult.startDate,
    endDate: gscResult.endDate,
    totalKeywords: rows.length,
    rankedCount,
    rows,
  };

  if (await store.hasSnapshot(targetMonth)) {
    throw new SnapshotExistsError(targetMonth);
  }

  return store.saveSnapshot(snapshot);
}

export function computeChangeVsLastMonth(currentSnapshot, previousSnapshot = null) {
  if (!currentSnapshot || !Array.isArray(currentSnapshot.rows)) {
    return [];
  }

  const prevById = new Map();
  const prevByKeywordCountry = new Map();
  const hasPrevSnapshot = Boolean(previousSnapshot && Array.isArray(previousSnapshot.rows));

  if (hasPrevSnapshot) {
    for (const prevRow of previousSnapshot.rows) {
      if (prevRow.id !== undefined && prevRow.id !== null) {
        prevById.set(prevRow.id, prevRow);
      }
      prevByKeywordCountry.set(
        `${normalizeKeyword(prevRow.keyword)}::${prevRow.country}`,
        prevRow,
      );
    }
  }

  return currentSnapshot.rows.map((curr) => {
    const prev = hasPrevSnapshot
      ? prevById.get(curr.id) ??
        prevByKeywordCountry.get(`${normalizeKeyword(curr.keyword)}::${curr.country}`) ??
        null
      : null;

    const currPos =
      curr.position !== null && curr.position !== undefined && Number.isFinite(curr.position)
        ? Number(curr.position)
        : null;
    const prevPos =
      prev && prev.position !== null && prev.position !== undefined && Number.isFinite(prev.position)
        ? Number(prev.position)
        : null;

    let change_delta = null;
    let change_display = "—";

    if (!hasPrevSnapshot) {
      change_delta = null;
      change_display = "—";
    } else if (currPos !== null && prevPos !== null) {
      let delta = Number((prevPos - currPos).toFixed(1));
      if (Object.is(delta, -0) || delta === 0) {
        delta = 0;
      }
      change_delta = delta;
      if (delta > 0) {
        change_display = `+${delta.toFixed(1)}`;
      } else if (delta < 0) {
        change_display = delta.toFixed(1);
      } else {
        change_display = "0.0";
      }
    } else if (currPos !== null && prevPos === null) {
      change_delta = null;
      change_display = "New";
    } else if (currPos === null && prevPos !== null) {
      change_delta = null;
      change_display = "Lost";
    }

    const googlePage =
      curr.google_page !== null && curr.google_page !== undefined
        ? curr.google_page
        : computeGooglePage(currPos);

    return {
      ...curr,
      position: currPos,
      google_page: googlePage,
      position_display: currPos !== null ? String(currPos) : "No impressions",
      google_page_display: googlePage !== null ? String(googlePage) : "No impressions",
      ranking_url_display: curr.ranking_url || "—",
      change_delta,
      change_display,
    };
  });
}

export function filterRows(rows, { country = "", city = "", search = "" } = {}) {
  const countryNorm = String(country ?? "").trim().toLowerCase();
  const cityNorm = String(city ?? "").trim().toLowerCase();
  const searchNorm = String(search ?? "").trim().toLowerCase();

  return (Array.isArray(rows) ? rows : []).filter((row) => {
    if (countryNorm && countryNorm !== "all") {
      if (String(row.country ?? "").trim().toLowerCase() !== countryNorm) {
        return false;
      }
    }
    if (cityNorm && cityNorm !== "all") {
      if (String(row.city ?? "").trim().toLowerCase() !== cityNorm) {
        return false;
      }
    }
    if (searchNorm) {
      const haystacks = [
        String(row.keyword ?? "").toLowerCase(),
        String(row.city ?? "").toLowerCase(),
        String(row.country ?? "").toLowerCase(),
        String(row.ranking_url ?? "").toLowerCase(),
        String(row.target_page ?? "").toLowerCase(),
      ];
      if (!haystacks.some((h) => h.includes(searchNorm))) {
        return false;
      }
    }
    return true;
  });
}
