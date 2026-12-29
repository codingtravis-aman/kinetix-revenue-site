import { computeChangeVsLastMonth, filterRows } from "./tracker.js";

export const CSV_EXPORT_HEADERS = [
  "id",
  "month",
  "country",
  "city",
  "keyword",
  "target_page",
  "ranking_url",
  "position",
  "google_page",
  "change_vs_last_month",
  "clicks",
  "impressions",
];

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

export function sanitizeCsvTextField(value) {
  const str = String(value ?? "");
  if (str.length === 0) return "";
  return FORMULA_PREFIX_RE.test(str) ? `'${str}` : str;
}

export function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildMonthlyCsv({ snapshot, previousSnapshot = null, filters = {} } = {}) {
  if (!snapshot || !Array.isArray(snapshot.rows)) {
    throw new Error("A valid snapshot is required to build CSV export.");
  }

  const enriched = computeChangeVsLastMonth(snapshot, previousSnapshot);
  const filtered = filterRows(enriched, filters);
  const lines = [CSV_EXPORT_HEADERS.join(",")];

  for (const row of filtered) {
    const positionCell =
      row.position !== null && row.position !== undefined ? String(row.position) : "No impressions";
    const googlePageCell =
      row.google_page !== null && row.google_page !== undefined
        ? String(row.google_page)
        : "No impressions";

    const cells = [
      row.id ?? "",
      snapshot.month ?? "",
      sanitizeCsvTextField(row.country ?? ""),
      sanitizeCsvTextField(row.city ?? ""),
      sanitizeCsvTextField(row.keyword ?? ""),
      sanitizeCsvTextField(row.target_page ?? ""),
      sanitizeCsvTextField(row.ranking_url ?? ""),
      positionCell,
      googlePageCell,
      row.change_display ?? "—",
      row.clicks ?? 0,
      row.impressions ?? 0,
    ];

    lines.push(cells.map(escapeCsvCell).join(","));
  }

  return lines.join("\r\n");
}
