# Growth log

## Cycle 2026-wk53 (PR #5 merged 2026-12-31)

| Date | Page URL | Change | Baseline | Next check |
|---|---|---|---|---|
| 2026-12-31 | /contact, /thank-you | One GA4 generate_lead per submit, fired on /thank-you | GA4 1-30 Dec: generate_lead 0, form_start 5 | 14-28 days after deploy |
| 2026-12-31 | All tagged pages | GA4 disabled on non-production hosts | localhost and workers.dev traffic present in GA4 | 14 days after deploy |
| 2026-12-31 | /work/ | Title no longer claims case studies / ROI results | GA4 1-30 Dec: 13 sessions, 2 engaged (all hosts/pages report) | 28 days after deploy |

| 2026-12-31 | /tools | Restored truncated calculator script from c53b9e1 (branch growth/2026-wk53-tools-fix) | All tools on the page failed to run (syntax error) | 14 days after deploy |

Site baseline, GSC 1-28 Dec (data starts about 15 Dec): 11 clicks, 459 impressions, avg position 76.

Open: confirm Apps Script response before handling failed submits; bot filtering; re-check GTM live version.
