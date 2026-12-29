export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function serializeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

const BASE_STYLES = `
  *, *::before, *::after { box-sizing: border-box; }
  :root {
    --bg: #f4f6f9;
    --surface: #ffffff;
    --surface-muted: #f8fafc;
    --border: #e2e8f0;
    --text: #0f172a;
    --text-muted: #475569;
    --primary: #0f172a;
    --primary-hover: #1e293b;
    --accent: #2563eb;
    --accent-hover: #1d4ed8;
    --success-bg: #ecfdf5;
    --success-text: #065f46;
    --warn-bg: #fffbeb;
    --warn-text: #92400e;
    --danger-bg: #fef2f2;
    --danger-text: #991b1b;
    --neutral-bg: #f1f5f9;
    --neutral-text: #334155;
    --radius: 10px;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--text);
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--accent); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 15px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    text-decoration: none;
    transition: background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
    white-space: nowrap;
  }
  .btn:disabled { opacity: 0.6; cursor: not-allowed; }
  .btn-primary { background: var(--accent); color: #ffffff; }
  .btn-primary:hover:not(:disabled) { background: var(--accent-hover); text-decoration: none; }
  .btn-dark { background: var(--primary); color: #ffffff; }
  .btn-dark:hover:not(:disabled) { background: var(--primary-hover); text-decoration: none; }
  .btn-secondary { background: var(--surface); color: var(--text); border-color: var(--border); }
  .btn-secondary:hover:not(:disabled) { background: var(--surface-muted); text-decoration: none; }
  .alert {
    padding: 11px 14px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-size: 13px;
    margin-bottom: 16px;
  }
  .alert:empty { display: none; }
  .alert-error { background: var(--danger-bg); color: var(--danger-text); border-color: #fecaca; }
  .alert-success { background: var(--success-bg); color: var(--success-text); border-color: #a7f3d0; }
  .alert-info { background: #eff6ff; color: #1e40af; border-color: #bfdbfe; }
  .alert-warn { background: var(--warn-bg); color: var(--warn-text); border-color: #fde68a; }
`;

export function renderLoginPage({ error = "", configured = true } = {}) {
  const safeError = error ? escapeHtml(error) : "";
  const configBanner = !configured
    ? `<div class="alert alert-warn" role="alert">Admin authentication is not configured on the server. Set RANK_TRACKER_PASSWORD and RANK_TRACKER_SESSION_SECRET in environment variables.</div>`
    : "";
  const errorBanner = safeError
    ? `<div id="login-error" class="alert alert-error" role="alert">${safeError}</div>`
    : `<div id="login-error" class="alert alert-error" role="alert"></div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Admin Login — Kinetix Revenue Rank Tracker</title>
  <style>${BASE_STYLES}
    .login-shell {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .login-card {
      width: 100%;
      max-width: 400px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 28px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
    }
    .brand-eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 6px;
    }
    h1 {
      margin: 0 0 6px;
      font-size: 21px;
      line-height: 1.25;
      color: var(--text);
    }
    .subtitle {
      margin: 0 0 20px;
      font-size: 13px;
      color: var(--text-muted);
    }
    .field {
      margin-bottom: 14px;
    }
    .field label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--text);
      margin-bottom: 6px;
    }
    .field input {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 14px;
      font-family: inherit;
      color: var(--text);
      background: var(--surface);
    }
    .field input:focus {
      outline: 2px solid rgba(37, 99, 235, 0.25);
      border-color: var(--accent);
    }
    .login-submit {
      width: 100%;
      margin-top: 6px;
      padding: 10px 16px;
    }
  </style>
</head>
<body>
  <main class="login-shell">
    <section class="login-card" aria-labelledby="login-heading">
      <div class="brand-eyebrow">Kinetix Revenue</div>
      <h1 id="login-heading">Private Rank Tracker</h1>
      <p class="subtitle">Sign in to view monthly Google Search Console keyword rankings.</p>
      ${configBanner}
      ${errorBanner}
      <form id="login-form" method="post" action="/admin/api/rank-tracker/login" autocomplete="on">
        <div class="field">
          <label for="username">Username</label>
          <input id="username" name="username" type="text" autocomplete="username" value="admin" required />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" autocomplete="current-password" required />
        </div>
        <button id="login-btn" class="btn btn-dark login-submit" type="submit">Sign In</button>
      </form>
    </section>
  </main>
  <script>
    (function () {
      var form = document.getElementById("login-form");
      var errorBox = document.getElementById("login-error");
      var submitBtn = document.getElementById("login-btn");
      if (!form) return;

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        errorBox.textContent = "";
        var username = document.getElementById("username").value.trim();
        var password = document.getElementById("password").value;
        submitBtn.disabled = true;
        submitBtn.textContent = "Signing in...";

        fetch("/admin/api/rank-tracker/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ username: username, password: password })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              return { ok: res.ok, status: res.status, data: data };
            });
          })
          .then(function (result) {
            if (result.ok) {
              window.location.assign("/admin/rank-tracker");
              return;
            }
            errorBox.textContent = result.data && result.data.error
              ? result.data.error
              : "Sign in failed (HTTP " + result.status + ").";
            submitBtn.disabled = false;
            submitBtn.textContent = "Sign In";
          })
          .catch(function () {
            errorBox.textContent = "Network error while signing in. Please try again.";
            submitBtn.disabled = false;
            submitBtn.textContent = "Sign In";
          });
      });
    })();
  </script>
</body>
</html>`;
}

export function renderDashboardPage({ username = "admin", initialState = null } = {}) {
  const safeUsername = escapeHtml(username || "admin");
  const currentUtcMonth = new Date().toISOString().slice(0, 7);
  const embeddedInitialState =
    initialState !== null ? serializeJsonForScript(initialState) : "null";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Keyword Rank Tracker — Kinetix Revenue Admin</title>
  <style>${BASE_STYLES}
    .topbar {
      background: var(--primary);
      color: #ffffff;
      padding: 14px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .topbar-title-wrap {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .topbar-eyebrow {
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #93c5fd;
      font-weight: 700;
    }
    .topbar h1 {
      margin: 0;
      font-size: 18px;
      font-weight: 700;
      color: #ffffff;
    }
    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .user-pill {
      font-size: 12px;
      color: #cbd5e1;
      background: rgba(255, 255, 255, 0.08);
      padding: 6px 10px;
      border-radius: 999px;
    }
    .container {
      max-width: 1380px;
      margin: 0 auto;
      padding: 20px 24px 40px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 560px) {
      .kpi-grid { grid-template-columns: 1fr; }
    }
    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px 16px;
    }
    .kpi-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin-bottom: 6px;
    }
    .kpi-value {
      font-size: 22px;
      font-weight: 700;
      color: var(--text);
      line-height: 1.2;
      word-break: break-word;
    }
    .kpi-value.kpi-ts {
      font-size: 13px;
      font-weight: 600;
      padding-top: 4px;
    }
    .controls-panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 16px;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .controls-row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px;
    }
    .filter-group, .action-group {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 10px;
    }
    .control-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 140px;
    }
    .control-field.search-field {
      min-width: 240px;
      flex: 1 1 240px;
    }
    .control-field label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--text-muted);
    }
    .control-field select,
    .control-field input {
      padding: 8px 10px;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 13px;
      font-family: inherit;
      color: var(--text);
      background: var(--surface);
      min-height: 36px;
    }
    .control-field select:focus,
    .control-field input:focus {
      outline: 2px solid rgba(37, 99, 235, 0.25);
      border-color: var(--accent);
    }
    .table-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }
    .table-meta {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      background: var(--surface-muted);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      color: var(--text-muted);
    }
    .table-scroll {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }
    thead th {
      background: var(--surface-muted);
      border-bottom: 1px solid var(--border);
      padding: 10px 12px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      white-space: nowrap;
    }
    tbody td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
    }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: #f8fafc; }
    .url-cell {
      max-width: 320px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }
    .badge-up { background: var(--success-bg); color: var(--success-text); }
    .badge-down { background: var(--danger-bg); color: var(--danger-text); }
    .badge-flat { background: var(--neutral-bg); color: var(--neutral-text); }
    .badge-new { background: #eff6ff; color: #1d4ed8; }
    .badge-lost { background: var(--warn-bg); color: var(--warn-text); }
    .muted { color: var(--text-muted); }
    .empty-cell {
      text-align: center;
      padding: 28px 16px;
      color: var(--text-muted);
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-title-wrap">
      <span class="topbar-eyebrow">Kinetix Revenue Admin</span>
      <h1>Manufacturer SEO Keyword Rank Tracker</h1>
    </div>
    <div class="topbar-actions">
      <span class="user-pill">Signed in as <strong id="current-username">${safeUsername}</strong></span>
      <button id="btn-logout" class="btn btn-secondary" type="button">Logout</button>
    </div>
  </header>

  <main class="container">
    <div id="status-banner" class="alert" role="status" aria-live="polite"></div>

    <section class="kpi-grid" aria-label="Rank tracker summary">
      <div class="kpi-card">
        <div class="kpi-label">Total Keywords</div>
        <div id="kpi-total" class="kpi-value">200</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ranked</div>
        <div id="kpi-ranked" class="kpi-value">0</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Page 1</div>
        <div id="kpi-page1" class="kpi-value">0</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">No Impressions</div>
        <div id="kpi-no-impressions" class="kpi-value">200</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Snapshot Timestamp</div>
        <div id="kpi-timestamp" class="kpi-value kpi-ts">No snapshots yet</div>
      </div>
    </section>

    <section class="controls-panel" aria-label="Filters and snapshot controls">
      <div class="controls-row">
        <div class="filter-group">
          <div class="control-field">
            <label for="filter-month">Month</label>
            <select id="filter-month" name="month"></select>
          </div>
          <div class="control-field">
            <label for="filter-country">Country</label>
            <select id="filter-country" name="country">
              <option value="All">All Countries</option>
              <option value="USA">USA</option>
              <option value="UK">UK</option>
              <option value="UAE">UAE</option>
              <option value="India">India</option>
            </select>
          </div>
          <div class="control-field">
            <label for="filter-city">City</label>
            <select id="filter-city" name="city">
              <option value="All">All Cities</option>
            </select>
          </div>
          <div class="control-field search-field">
            <label for="filter-search">Search</label>
            <input id="filter-search" name="search" type="search" placeholder="Filter by keyword, city, or URL..." />
          </div>
        </div>

        <div class="action-group">
          <div class="control-field">
            <label for="snapshot-month">Snapshot Month</label>
            <input id="snapshot-month" name="snapshotMonth" type="month" value="${escapeHtml(currentUtcMonth)}" max="${escapeHtml(currentUtcMonth)}" />
          </div>
          <button id="btn-fetch-snapshot" class="btn btn-primary" type="button">Fetch &amp; Save Monthly Snapshot</button>
          <a id="btn-export-csv" class="btn btn-secondary" href="/admin/api/rank-tracker/export">Export CSV</a>
        </div>
      </div>
    </section>

    <section class="table-card" aria-label="Keyword rankings table">
      <div class="table-meta">
        <span id="table-count">Loading keywords...</span>
        <span id="snapshot-range"></span>
      </div>
      <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Keyword</th>
              <th scope="col">Country</th>
              <th scope="col">City</th>
              <th scope="col">Ranking URL</th>
              <th scope="col">Position</th>
              <th scope="col">Google Page</th>
              <th scope="col">Change vs Last Month</th>
            </tr>
          </thead>
          <tbody id="rank-table-body">
            <tr>
              <td class="empty-cell" colspan="7">Loading rank tracker data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <script id="initial-state" type="application/json">${embeddedInitialState}</script>
  <script>
    (function () {
      var monthSelect = document.getElementById("filter-month");
      var countrySelect = document.getElementById("filter-country");
      var citySelect = document.getElementById("filter-city");
      var searchInput = document.getElementById("filter-search");
      var snapshotMonthInput = document.getElementById("snapshot-month");
      var fetchBtn = document.getElementById("btn-fetch-snapshot");
      var exportLink = document.getElementById("btn-export-csv");
      var logoutBtn = document.getElementById("btn-logout");
      var statusBanner = document.getElementById("status-banner");
      var tbody = document.getElementById("rank-table-body");
      var tableCount = document.getElementById("table-count");
      var snapshotRange = document.getElementById("snapshot-range");
      var kpiTotal = document.getElementById("kpi-total");
      var kpiRanked = document.getElementById("kpi-ranked");
      var kpiPage1 = document.getElementById("kpi-page1");
      var kpiNoImpressions = document.getElementById("kpi-no-impressions");
      var kpiTimestamp = document.getElementById("kpi-timestamp");

      var state = {
        months: [],
        selectedMonth: "",
        allRows: [],
        snapshot: null
      };

      function showBanner(type, message) {
        statusBanner.className = "alert" + (type ? " alert-" + type : "");
        statusBanner.textContent = message || "";
      }

      function formatTimestamp(iso) {
        if (!iso) return "No snapshots yet";
        var d = new Date(iso);
        if (isNaN(d.getTime())) return String(iso);
        return d.toISOString().replace("T", " ").slice(0, 19) + " UTC";
      }

      function getFilteredRows() {
        var country = countrySelect.value;
        var city = citySelect.value;
        var search = searchInput.value.trim().toLowerCase();

        return state.allRows.filter(function (row) {
          if (country && country !== "All" && row.country !== country) return false;
          if (city && city !== "All" && row.city !== city) return false;
          if (search) {
            var parts = [
              row.keyword || "",
              row.country || "",
              row.city || "",
              row.ranking_url || "",
              row.target_page || ""
            ];
            var matched = parts.some(function (p) {
              return String(p).toLowerCase().indexOf(search) !== -1;
            });
            if (!matched) return false;
          }
          return true;
        });
      }

      function syncMonthSelect() {
        var prev = monthSelect.value;
        monthSelect.textContent = "";
        if (!state.months || state.months.length === 0) {
          var emptyOpt = document.createElement("option");
          emptyOpt.value = "";
          emptyOpt.textContent = "No snapshots saved";
          monthSelect.appendChild(emptyOpt);
          monthSelect.disabled = true;
          return;
        }
        monthSelect.disabled = false;
        state.months.forEach(function (m) {
          var opt = document.createElement("option");
          opt.value = m;
          opt.textContent = m;
          monthSelect.appendChild(opt);
        });
        if (state.selectedMonth && state.months.indexOf(state.selectedMonth) !== -1) {
          monthSelect.value = state.selectedMonth;
        } else if (prev && state.months.indexOf(prev) !== -1) {
          monthSelect.value = prev;
        } else {
          monthSelect.value = state.months[0];
        }
      }

      function syncCitySelect() {
        var country = countrySelect.value;
        var prevCity = citySelect.value;
        var citySet = Object.create(null);
        state.allRows.forEach(function (row) {
          if (country === "All" || row.country === country) {
            if (row.city) citySet[row.city] = true;
          }
        });
        var cities = Object.keys(citySet).sort();
        citySelect.textContent = "";
        var allOpt = document.createElement("option");
        allOpt.value = "All";
        allOpt.textContent = "All Cities";
        citySelect.appendChild(allOpt);

        cities.forEach(function (city) {
          var opt = document.createElement("option");
          opt.value = city;
          opt.textContent = city;
          citySelect.appendChild(opt);
        });

        citySelect.value = citySet[prevCity] ? prevCity : "All";
      }

      function updateExportLink() {
        var params = new URLSearchParams();
        if (state.selectedMonth) params.set("month", state.selectedMonth);
        if (countrySelect.value && countrySelect.value !== "All") {
          params.set("country", countrySelect.value);
        }
        if (citySelect.value && citySelect.value !== "All") {
          params.set("city", citySelect.value);
        }
        if (searchInput.value.trim()) {
          params.set("search", searchInput.value.trim());
        }
        var qs = params.toString();
        exportLink.href = "/admin/api/rank-tracker/export" + (qs ? "?" + qs : "");
        if (!state.selectedMonth) {
          exportLink.setAttribute("aria-disabled", "true");
        } else {
          exportLink.removeAttribute("aria-disabled");
        }
      }

      function createChangeBadge(row) {
        var label = row.change_display || "—";
        var span = document.createElement("span");
        var cls = "badge badge-flat";
        if (label === "New") {
          cls = "badge badge-new";
        } else if (label === "Lost") {
          cls = "badge badge-lost";
        } else if (typeof row.change_delta === "number") {
          if (row.change_delta > 0) cls = "badge badge-up";
          else if (row.change_delta < 0) cls = "badge badge-down";
        }
        span.className = cls;
        span.textContent = label;
        return span;
      }

      function renderTableAndKpis() {
        var rows = getFilteredRows();
        var ranked = 0;
        var page1 = 0;
        var noImpressions = 0;

        rows.forEach(function (r) {
          if (r.position !== null && r.position !== undefined) {
            ranked++;
            if (r.google_page === 1) page1++;
          } else {
            noImpressions++;
          }
        });

        kpiTotal.textContent = String(rows.length);
        kpiRanked.textContent = String(ranked);
        kpiPage1.textContent = String(page1);
        kpiNoImpressions.textContent = String(noImpressions);
        kpiTimestamp.textContent = state.snapshot && state.snapshot.createdAt
          ? formatTimestamp(state.snapshot.createdAt)
          : "No snapshots yet";

        tableCount.textContent = "Showing " + rows.length + " of " + state.allRows.length + " keywords";
        if (state.snapshot && state.snapshot.startDate && state.snapshot.endDate) {
          snapshotRange.textContent = "GSC window: " + state.snapshot.startDate + " to " + state.snapshot.endDate;
        } else {
          snapshotRange.textContent = "No monthly snapshot saved yet";
        }

        tbody.textContent = "";
        if (rows.length === 0) {
          var emptyTr = document.createElement("tr");
          var emptyTd = document.createElement("td");
          emptyTd.className = "empty-cell";
          emptyTd.colSpan = 7;
          emptyTd.textContent = "No keywords match the selected filters.";
          emptyTr.appendChild(emptyTd);
          tbody.appendChild(emptyTr);
          updateExportLink();
          return;
        }

        var frag = document.createDocumentFragment();
        rows.forEach(function (row) {
          var tr = document.createElement("tr");

          var tdKeyword = document.createElement("td");
          tdKeyword.textContent = row.keyword || "";
          tr.appendChild(tdKeyword);

          var tdCountry = document.createElement("td");
          tdCountry.textContent = row.country || "";
          tr.appendChild(tdCountry);

          var tdCity = document.createElement("td");
          tdCity.textContent = row.city || "";
          tr.appendChild(tdCity);

          var tdUrl = document.createElement("td");
          tdUrl.className = "url-cell";
          if (row.ranking_url && /^https?:\\/\\//i.test(row.ranking_url)) {
            var a = document.createElement("a");
            a.href = row.ranking_url;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = row.ranking_url;
            a.title = row.ranking_url;
            tdUrl.appendChild(a);
          } else {
            tdUrl.classList.add("muted");
            tdUrl.textContent = "—";
          }
          tr.appendChild(tdUrl);

          var tdPos = document.createElement("td");
          if (row.position !== null && row.position !== undefined) {
            tdPos.textContent = String(row.position);
          } else {
            tdPos.className = "muted";
            tdPos.textContent = "No impressions";
          }
          tr.appendChild(tdPos);

          var tdPage = document.createElement("td");
          if (row.google_page !== null && row.google_page !== undefined) {
            tdPage.textContent = String(row.google_page);
          } else {
            tdPage.className = "muted";
            tdPage.textContent = "No impressions";
          }
          tr.appendChild(tdPage);

          var tdChange = document.createElement("td");
          tdChange.appendChild(createChangeBadge(row));
          tr.appendChild(tdChange);

          frag.appendChild(tr);
        });
        tbody.appendChild(frag);
        updateExportLink();
      }

      function applyPayload(data) {
        state.months = Array.isArray(data.months) ? data.months : [];
        state.selectedMonth = data.selectedMonth || (data.snapshot && data.snapshot.month) || "";
        state.snapshot = data.snapshot || null;
        state.allRows = Array.isArray(data.rows)
          ? data.rows
          : Array.isArray(data.keywords)
            ? data.keywords
            : [];

        syncMonthSelect();
        syncCitySelect();
        renderTableAndKpis();
      }

      function loadSnapshots(month) {
        var url = "/admin/api/rank-tracker/snapshots";
        if (month) {
          url += "?month=" + encodeURIComponent(month);
        }
        return fetch(url, { credentials: "same-origin" })
          .then(function (res) {
            if (res.status === 401) {
              window.location.reload();
              return null;
            }
            return res.json().catch(function () { return {}; }).then(function (data) {
              return { ok: res.ok, status: res.status, data: data };
            });
          })
          .then(function (result) {
            if (!result) return;
            if (!result.ok) {
              showBanner("error", result.data && result.data.error ? result.data.error : "Failed to load rank tracker data.");
              return;
            }
            applyPayload(result.data);
          })
          .catch(function () {
            showBanner("error", "Network error while loading snapshots.");
          });
      }

      monthSelect.addEventListener("change", function () {
        if (monthSelect.value) {
          showBanner("", "");
          loadSnapshots(monthSelect.value);
        }
      });

      countrySelect.addEventListener("change", function () {
        syncCitySelect();
        renderTableAndKpis();
      });

      citySelect.addEventListener("change", function () {
        renderTableAndKpis();
      });

      searchInput.addEventListener("input", function () {
        renderTableAndKpis();
      });

      exportLink.addEventListener("click", function (event) {
        if (!state.selectedMonth) {
          event.preventDefault();
          showBanner("info", "Save at least one monthly snapshot before exporting a CSV report.");
        }
      });

      fetchBtn.addEventListener("click", function () {
        var month = snapshotMonthInput.value.trim();
        if (!/^\\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
          showBanner("error", "Select a valid month (YYYY-MM) before fetching a snapshot.");
          return;
        }
        fetchBtn.disabled = true;
        fetchBtn.textContent = "Fetching GSC Snapshot...";
        showBanner("info", "Pulling Search Console data for " + month + "...");

        fetch("/admin/api/rank-tracker/snapshots", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ month: month })
        })
          .then(function (res) {
            if (res.status === 401) {
              window.location.reload();
              return null;
            }
            return res.json().catch(function () { return {}; }).then(function (data) {
              return { ok: res.ok, status: res.status, data: data };
            });
          })
          .then(function (result) {
            if (!result) return;
            if (!result.ok) {
              showBanner("error", result.data && result.data.error ? result.data.error : "Snapshot save failed (HTTP " + result.status + ").");
              return;
            }
            showBanner("success", "Saved immutable snapshot for " + month + ".");
            return loadSnapshots(month);
          })
          .catch(function () {
            showBanner("error", "Network error while saving monthly snapshot.");
          })
          .finally(function () {
            fetchBtn.disabled = false;
            fetchBtn.textContent = "Fetch & Save Monthly Snapshot";
          });
      });

      logoutBtn.addEventListener("click", function () {
        logoutBtn.disabled = true;
        fetch("/admin/api/rank-tracker/logout", {
          method: "POST",
          credentials: "same-origin"
        })
          .finally(function () {
            window.location.assign("/admin/rank-tracker");
          });
      });

      var initialEl = document.getElementById("initial-state");
      var hydrated = false;
      if (initialEl && initialEl.textContent && initialEl.textContent !== "null") {
        try {
          var parsedInitial = JSON.parse(initialEl.textContent);
          if (parsedInitial && typeof parsedInitial === "object") {
            applyPayload(parsedInitial);
            hydrated = true;
          }
        } catch (_err) {
          // Fallback to API fetch below
        }
      }
      if (!hydrated) {
        loadSnapshots("");
      }
    })();
  </script>
</body>
</html>`;
}
