"""Generate 76 unique dark-navy & gold visual artwork PNGs for every card slot across Kinetix Revenue."""
import math
import pathlib
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIRS = [
    ROOT / "assets" / "images" / "cards",
    ROOT / "kinetix-revenue" / "assets" / "images" / "cards",
]
for d in OUT_DIRS:
    d.mkdir(parents=True, exist_ok=True)

BG = "#070D19"
PANEL = "#0F172A"
PANEL_ALT = "#131F36"
BORDER = "#243554"
GOLD = "#D4AF37"
GOLD_HI = "#F5D061"
EMERALD = "#10B981"
CYAN = "#38BDF8"
SLATE = "#64748B"
CRIMSON = "#EF4444"
WHITE = "#F8FAFC"
MUTED = "#94A3B8"

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Segoe UI", "DejaVu Sans", "Arial"],
    "text.parse_math": False,
    "figure.facecolor": BG,
    "axes.facecolor": BG,
})


def save_png(fig, name: str):
    for d in OUT_DIRS:
        fig.savefig(d / name, dpi=160, bbox_inches="tight", pad_inches=0.06, facecolor=BG, edgecolor="none")
    plt.close(fig)


def setup_canvas():
    fig = plt.figure(figsize=(6.4, 3.8), facecolor=BG)
    ax = fig.add_axes([0.0, 0.0, 1.0, 1.0], facecolor=BG)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 60)
    ax.axis("off")

    # Subtle obsidian grid + corner radial glow accent
    for gx in range(10, 100, 10):
        ax.plot([gx, gx], [0, 60], color="#142038", linewidth=0.5, alpha=0.45, zorder=0)
    for gy in range(10, 60, 10):
        ax.plot([0, 100], [gy, gy], color="#142038", linewidth=0.5, alpha=0.45, zorder=0)

    # Outer frame
    outer = patches.FancyBboxPatch((2.2, 2.2), 95.6, 55.6, boxstyle="round,pad=0.4,rounding_size=2.6",
                                   facecolor=PANEL, edgecolor=BORDER, linewidth=1.2, zorder=1)
    ax.add_patch(outer)
    return fig, ax


def draw_header(ax, tag: str, title: str, badge_val: str = "", accent=GOLD):
    # Top pill tag
    pill = patches.FancyBboxPatch((5.5, 49.0), max(22, len(tag) * 1.65 + 4), 4.8,
                                  boxstyle="round,pad=0.3,rounding_size=2.2",
                                  facecolor="#19253E", edgecolor=accent, linewidth=0.9, zorder=3)
    ax.add_patch(pill)
    ax.text(7.2, 51.4, tag, fontsize=7.8, fontweight="bold", color=GOLD_HI if accent == GOLD else accent, va="center", zorder=4)
    if badge_val:
        ax.text(94.5, 51.4, badge_val, fontsize=11.5, fontweight="bold", color=GOLD_HI, ha="right", va="center", zorder=4)
    ax.text(5.8, 43.0, title, fontsize=11.0, fontweight="bold", color=WHITE, va="center", zorder=4)


# Style 1: Area sparkline / growth curve dashboard
def render_curve(filename, tag, title, stat, seed_type, color_main, labels):
    fig, ax = setup_canvas()
    draw_header(ax, tag, title, stat, color_main)

    # Chart window
    box = patches.FancyBboxPatch((5.8, 7.0), 88.4, 31.0, boxstyle="round,pad=0.3,rounding_size=1.8",
                                 facecolor="#0A1222", edgecolor="#1E2D4A", linewidth=0.9, zorder=2)
    ax.add_patch(box)

    x = np.linspace(10, 90, 60)
    rng = np.random.default_rng(abs(hash(filename)) % 10000)
    noise = rng.normal(0, 0.75, len(x))
    if seed_type == "up":
        y = 12.0 + 18.0 * ((x - 10) / 80.0) ** 1.35 + np.sin((x - 10) / 5.5) * 1.4 + noise * 0.6
    elif seed_type == "down":
        y = 30.0 - 17.5 * ((x - 10) / 80.0) ** 0.8 + np.cos((x - 10) / 6.0) * 1.1 + noise * 0.5
    elif seed_type == "spike":
        y = 13.0 + 17.0 / (1.0 + np.exp(-0.16 * (x - 42))) + np.sin(x / 4.0) * 0.9
    else:
        y = 16.0 + 10.0 * np.sin((x - 10) / 14.0) + (x - 10) * 0.14 + noise * 0.5
    y = np.clip(y, 10.0, 34.5)

    for gy in [14, 21, 28]:
        ax.plot([9, 91], [gy, gy], color="#1D2C49", linestyle="--", linewidth=0.7, zorder=2)

    ax.fill_between(x, 8.5, y, color=color_main, alpha=0.18, zorder=3)
    ax.plot(x, y, color=color_main, linewidth=2.5, zorder=4)
    ax.scatter([x[-1]], [y[-1]], s=65, color=GOLD_HI, edgecolor=BG, linewidth=1.6, zorder=5)

    # Bottom footer labels
    for i, lbl in enumerate(labels[:3]):
        xp = 8.5 + i * 28.5
        chip = patches.FancyBboxPatch((xp, 8.8), 25.0, 4.2, boxstyle="round,pad=0.2,rounding_size=1.2",
                                      facecolor="#141F35", edgecolor="#283C61", linewidth=0.8, zorder=4)
        ax.add_patch(chip)
        ax.text(xp + 12.5, 10.9, lbl, fontsize=7.0, color="#CBD5E1", fontweight="bold", ha="center", va="center", zorder=5)

    save_png(fig, filename)


# Style 2: Multi-bar comparison / pipeline bars
def render_bars(filename, tag, title, stat, bar_labels, bar_vals, accent=GOLD):
    fig, ax = setup_canvas()
    draw_header(ax, tag, title, stat, accent)

    box = patches.FancyBboxPatch((5.8, 7.0), 88.4, 31.0, boxstyle="round,pad=0.3,rounding_size=1.8",
                                 facecolor="#0A1222", edgecolor="#1E2D4A", linewidth=0.9, zorder=2)
    ax.add_patch(box)

    n = len(bar_labels)
    ys = np.linspace(31.5, 12.0, n)
    for i, (lbl, val) in enumerate(zip(bar_labels, bar_vals)):
        y = ys[i]
        ax.text(9.0, y, lbl, fontsize=8.0, fontweight="bold", color="#E2E8F0", va="center", ha="left", zorder=4)
        # Track
        trk = patches.FancyBboxPatch((36.0, y - 1.8), 52.0, 3.6, boxstyle="round,pad=0.1,rounding_size=1.2",
                                     facecolor="#17233B", edgecolor="none", zorder=3)
        ax.add_patch(trk)
        fill_w = max(6.0, 52.0 * (val / 100.0))
        bar_col = accent if i == 0 or val >= 80 else "#475569"
        bar = patches.FancyBboxPatch((36.0, y - 1.8), fill_w, 3.6, boxstyle="round,pad=0.1,rounding_size=1.2",
                                     facecolor=bar_col, edgecolor="none", zorder=4)
        ax.add_patch(bar)
        ax.text(89.5, y, f"{val}%", fontsize=7.8, fontweight="bold", color=GOLD_HI if val >= 80 else MUTED, va="center", ha="left", zorder=5)

    save_png(fig, filename)


# Style 3: Node workflow / attribution / n8n pipeline diagram
def render_pipeline(filename, tag, title, stat, nodes, accent=GOLD):
    fig, ax = setup_canvas()
    draw_header(ax, tag, title, stat, accent)

    box = patches.FancyBboxPatch((5.8, 7.0), 88.4, 31.0, boxstyle="round,pad=0.3,rounding_size=1.8",
                                 facecolor="#0A1222", edgecolor="#1E2D4A", linewidth=0.9, zorder=2)
    ax.add_patch(box)

    # 3 or 4 connected nodes
    n = len(nodes)
    xs = np.linspace(17.5, 82.5, n)
    ax.plot([xs[0], xs[-1]], [24.0, 24.0], color=accent, linewidth=2.0, alpha=0.7, zorder=3)

    for i, (top_txt, sub_txt) in enumerate(nodes):
        x = xs[i]
        node_box = patches.FancyBboxPatch((x - 9.2, 16.5), 18.4, 15.0, boxstyle="round,pad=0.25,rounding_size=1.8",
                                          facecolor="#15223C", edgecolor=GOLD_HI if i == n - 1 else accent,
                                          linewidth=1.3 if i == n - 1 else 1.0, zorder=4)
        ax.add_patch(node_box)
        ax.scatter([x], [31.5], s=36, color=EMERALD if i == n - 1 else accent, zorder=5)
        ax.text(x, 26.2, top_txt, fontsize=8.0, fontweight="bold", color=WHITE, ha="center", va="center", zorder=5)
        ax.text(x, 20.6, sub_txt, fontsize=6.9, color="#94A3B8", ha="center", va="center", zorder=5)
        if i < n - 1:
            ax.annotate("", xy=(xs[i + 1] - 9.8, 24.0), xytext=(x + 9.8, 24.0),
                        arrowprops=dict(arrowstyle="->", color=GOLD_HI, lw=1.6), zorder=5)

    # Status strip
    ax.text(9.0, 10.2, "ACTIVE TELEMETRY: FIRST-PARTY AUTOMATED EXECUTION", fontsize=7.0, fontweight="bold", color=EMERALD, zorder=4)
    save_png(fig, filename)


# Style 4: AI Chat / WhatsApp / UI Screen Mockup
def render_chat_ui(filename, tag, title, stat, msg_user, msg_bot, slot_label):
    fig, ax = setup_canvas()
    draw_header(ax, tag, title, stat, EMERALD)

    box = patches.FancyBboxPatch((5.8, 7.0), 88.4, 31.0, boxstyle="round,pad=0.3,rounding_size=1.8",
                                 facecolor="#0A1222", edgecolor="#1E2D4A", linewidth=0.9, zorder=2)
    ax.add_patch(box)

    # Incoming buyer bubble
    b1 = patches.FancyBboxPatch((9.0, 29.0), 46.0, 6.2, boxstyle="round,pad=0.25,rounding_size=1.6",
                                facecolor="#1B2845", edgecolor="#33486E", linewidth=0.9, zorder=3)
    ax.add_patch(b1)
    ax.text(11.0, 32.1, msg_user, fontsize=7.8, color=WHITE, va="center", zorder=4)

    # AI reply bubble (WhatsApp emerald border + gold timestamp)
    b2 = patches.FancyBboxPatch((31.0, 18.5), 59.5, 8.2, boxstyle="round,pad=0.25,rounding_size=1.6",
                                facecolor="#0E2925", edgecolor=EMERALD, linewidth=1.1, zorder=3)
    ax.add_patch(b2)
    ax.text(33.2, 23.8, msg_bot, fontsize=7.6, fontweight="bold", color="#D1FAE5", va="center", zorder=4)
    ax.text(88.5, 20.1, "AI Reply: 3.4s", fontsize=6.8, fontweight="bold", color=GOLD_HI, ha="right", va="center", zorder=4)

    # Confirmed slot bar
    b3 = patches.FancyBboxPatch((9.0, 9.2), 81.5, 6.5, boxstyle="round,pad=0.2,rounding_size=1.4",
                                facecolor="#1D1A0B", edgecolor=GOLD, linewidth=1.1, zorder=3)
    ax.add_patch(b3)
    ax.text(11.5, 12.45, slot_label, fontsize=8.0, fontweight="bold", color=GOLD_HI, va="center", zorder=4)
    ax.text(88.0, 12.45, "CONFIRMED", fontsize=7.2, fontweight="bold", color=EMERALD, ha="right", va="center", zorder=4)

    save_png(fig, filename)


# Style 5: AI Citation / Radar / Matrix UI Card
def render_matrix(filename, tag, title, stat, rows, accent=GOLD):
    fig, ax = setup_canvas()
    draw_header(ax, tag, title, stat, accent)

    box = patches.FancyBboxPatch((5.8, 7.0), 88.4, 31.0, boxstyle="round,pad=0.3,rounding_size=1.8",
                                 facecolor="#0A1222", edgecolor="#1E2D4A", linewidth=0.9, zorder=2)
    ax.add_patch(box)

    ys = np.linspace(32.5, 12.0, len(rows))
    for i, (lbl, badge_txt, status_col) in enumerate(rows):
        y = ys[i]
        row_bg = patches.FancyBboxPatch((8.5, y - 2.4), 83.0, 4.8, boxstyle="round,pad=0.15,rounding_size=1.1",
                                        facecolor="#131E35", edgecolor="#223354", linewidth=0.8, zorder=3)
        ax.add_patch(row_bg)
        ax.scatter([11.5], [y], s=42, color=status_col, zorder=4)
        ax.text(14.5, y, lbl, fontsize=7.9, fontweight="bold", color=WHITE, va="center", zorder=4)
        ax.text(89.0, y, badge_txt, fontsize=7.5, fontweight="bold", color=status_col, ha="right", va="center", zorder=4)

    save_png(fig, filename)


# Complete 76-card specification mapped 1-to-1 to every static HTML & WP PHP slot
SPECS = [
    # --- INDEX.HTML KPI RIBBON (4) ---
    ("card_home_kpi_01_qualification.png", "curve", "LEAD QUALIFICATION", "Speed-to-Lead Qualification Curve", "21x", "down", GOLD, ["<= 5m Reply", "Instant Triage", "Zero Form Drop"]),
    ("card_home_kpi_02_speed.png", "chat", "SPEED TO LEAD", "24/7 WhatsApp Business AI Agent", "< 5s", "Can we book an assessment today?", "Instant slots open at 2:30 PM & 5:00 PM.", "Calendar Synced: Tomorrow 4:00 PM"),
    ("card_home_kpi_03_signal.png", "pipeline", "SIGNAL ACCURACY", "Server-Side GTM + CAPI + CRM", "99.4%", [("Browser Event", "First-Party"), ("sGTM Cloud", "Deduplicated"), ("Meta + Google", "Conversions API"), ("CRM Revenue", "Closed Deal Sync")], GOLD),
    ("card_home_kpi_04_cac.png", "bars", "ACQUISITION EFFICIENCY", "Booked Appointment CAC Reduction", "-40%", ["Kinetix Full-Loop", "Verified CAPI Bidding", "Fast Funnel Capture", "Legacy Browser Pixel"], [92, 88, 84, 46], GOLD),

    # --- INDEX.HTML FEATURED SYSTEMS (3) ---
    ("card_home_sys_01_healthcare.png", "chat", "HEALTHCARE & AESTHETICS", "Patient Funnel + 5s WhatsApp Booking", "LIVE FLOW", "Hi, do you have aesthetic slots?", "Yes! Dr. Kapoor has openings today.", "Consultation Booked -> CAPI Fired"),
    ("card_home_sys_02_realestate.png", "pipeline", "REAL ESTATE & CONTRACTORS", "Offline CRM Sync + Local Search Ads", "99.4%", [("High-Intent Click", "Google & Meta"), ("Fast Funnel", "<1.2s Load"), ("Site Visit Booked", "WhatsApp AI"), ("Offline CRM Sync", "ROAS Scaled")], GOLD),
    ("card_home_sys_03_b2b.png", "matrix", "EDUCATION & B2B TECH", "GEO/AEO Citations + Calendar Triage", "21x", [("ChatGPT Search Citations", "CITED #1", GOLD_HI), ("Perplexity Source Grounding", "VERIFIED", EMERALD), ("n8n Qualification -> Calendar", "< 5s SYNC", CYAN), ("CRM Pipeline Revenue Attribution", "100% OWNED", GOLD)], GOLD),

    # --- INDEX.HTML CONTENT GRID HOVER CARDS (3) ---
    ("card_home_pillar_01_sgtm.png", "pipeline", "ANALYTICS & sGTM", "First-Party Conversion Telemetry", "99.4%", [("Ad Click", "GCLID / FBCLID"), ("sGTM Subdomain", "Zero Ad Block"), ("Meta CAPI + GA4", "Verified Events"), ("Looker Studio", "Live ROAS")], GOLD),
    ("card_home_pillar_02_search.png", "matrix", "NEXT-GEN SEARCH", "5-System GEO, AEO & SEO Stack", "#1 CITED", [("Technical SEO & Maps", "INDEXED", EMERALD), ("Answer Engine (AEO)", "40-60w BLOCKS", GOLD_HI), ("Generative Engine (GEO)", "LLM ENTITY", GOLD_HI), ("Search Experience (SXO)", "FAST BOOKING", CYAN)], GOLD),
    ("card_home_pillar_03_whatsapp.png", "chat", "AI AUTOMATION", "24/7 WhatsApp Lead Qualification", "< 5s", "Need enterprise demo pricing & scope.", "Qualifying team size & goals right now...", "Calendar Invite Sent & CRM Logged"),

    # --- INDEX.HTML SERVICE SHOWCASE RIGHT CARDS (10) ---
    ("card_home_svc_01a.png", "matrix", "01 · SEARCH STACK", "SEO + AEO + GEO + AIO + SXO", "5 SYSTEMS", [("Google Search & Maps", "RANK #1", EMERALD), ("Google AI Overviews", "FEATURED", GOLD_HI), ("ChatGPT & Perplexity", "CITED SOURCE", GOLD_HI), ("Conversion SXO UX", "PIPELINE", CYAN)], GOLD),
    ("card_home_svc_01b.png", "curve", "SEARCH ROADMAP", "Compounding Entity & Citation Velocity", "+180%", "up", GOLD, ["Schema Graph", "Clean Crawl", "AI Citations"]),
    ("card_home_svc_02a.png", "bars", "02 · PAID MEDIA", "7-Platform Intent Acquisition", "7 CHANNELS", ["Google Search & PMax", "Meta + Instagram", "YouTube + LinkedIn", "TikTok / Bing / AI Ads"], [96, 91, 86, 82], GOLD),
    ("card_home_svc_02b.png", "matrix", "ACCOUNT GOVERNANCE", "100% Direct Client Account Ownership", "100% OWNED", [("Zero Ad Spend Markup", "DIRECT BILLING", EMERALD), ("Full Historical Pixel Data", "CLIENT OWNED", GOLD_HI), ("Negative Keyword Discipline", "ACTIVE", CYAN), ("CRM Revenue Optimization", "VERIFIED", GOLD)], GOLD),
    ("card_home_svc_03a.png", "pipeline", "03 · TELEMETRY", "GA4 + Server-Side GTM + Meta CAPI", "99.4%", [("First-Party Domain", "sGTM Hosted"), ("Event Deduplication", "Zero Double-Count"), ("Offline CRM Sync", "Booked Calls"), ("Ad Platform Feedback", "Lower CPA")], GOLD),
    ("card_home_svc_03b.png", "curve", "LIVE REPORTING", "Looker Studio Executive Revenue View", "REAL-TIME", "spike", EMERALD, ["True Booking CPA", "Show Rate %", "Closed ROAS"]),
    ("card_home_svc_04a.png", "chat", "04 · AI AGENTS", "24/7 WhatsApp Qualification on n8n", "< 5s", "Looking to renovate kitchen this month.", "Great! Sharing estimate times for Thu 3 PM.", "Site Visit Booked -> HubSpot Synced"),
    ("card_home_svc_04b.png", "pipeline", "AUTOMATION BUILD", "Self-Owned n8n Revenue Infrastructure", "21x LIFT", [("Lead Capture", "Ads & Funnels"), ("n8n Orchestrator", "Client Hosted"), ("AI Qualification", "Intent + Budget"), ("Auto Reminders", "High Show Rate")], EMERALD),
    ("card_home_svc_05a.png", "curve", "05 · FUNNEL DEV", "Mobile-First Sub-Second Booking UX", "< 1.2s", "down", EMERALD, ["90+ Core Web Vitals", "Semantic HTML", "Zero Nav Leaks"]),
    ("card_home_svc_05b.png", "bars", "CONVERSION STACK", "Funnel Architecture Performance Lift", "3.1x CVR", ["Dedicated Ad Landing", "Multi-Step Qualifier", "WhatsApp Quick Trigger", "Generic Slow Brochure"], [95, 90, 88, 32], GOLD),

    # --- INDEX.HTML BLOG SLIDER PLAYBOOKS (8) ---
    ("card_home_blog_01.png", "matrix", "PLAYBOOK 01", "Technical SEO Checklist for AI Search", "30 CHECKS", [("Google + Bing Indexing", "HEALTHY", EMERALD), ("GPTBot / PerplexityBot", "ALLOWED", EMERALD), ("Server-Rendered HTML", "VERIFIED", GOLD_HI), ("Organization JSON-LD", "DEPLOYED", GOLD)], GOLD),
    ("card_home_blog_02.png", "curve", "PLAYBOOK 02", "5s WhatsApp Booking Show-Rate Lift", "2x SHOW", "up", EMERALD, ["Instant Reply", "Calendar Lock", "SMS Reminders"]),
    ("card_home_blog_03.png", "bars", "PLAYBOOK 03", "Winning ChatGPT & Perplexity Shortlists", "AEO GUIDE", ["Entity Clarity", "40-60w Answers", "FAQ + Service Schema", "Third-Party Proof"], [95, 92, 90, 86], GOLD),
    ("card_home_blog_04.png", "pipeline", "PLAYBOOK 04", "Server-Side GTM vs. Browser Pixels", "ZERO LOSS", [("iOS Safari / ITP", "Pixel Blocked"), ("sGTM Subdomain", "Recovered"), ("Meta CAPI Match", "9.2 / 10 Score")], GOLD),
    ("card_home_blog_05.png", "curve", "PLAYBOOK 05", "Turning Paid Ad Clicks Into Calls", "+67% BOOK", "spike", GOLD, ["Message Match", "Zero Header Leaks", "Sticky WhatsApp CTA"]),
    ("card_home_blog_06.png", "curve", "PLAYBOOK 06", "Cost of Slow Lead Response Follow-Up", "21x CLIFF", "down", CRIMSON, ["Minute 1: Peak", "Minute 5: Warning", "Minute 30: Lost"]),
    ("card_home_blog_07.png", "bars", "PLAYBOOK 07", "5 Signs Ad Tracking Wastes Budget", "AUDIT", ["Pixel Deduplication", "Offline Closed Deals", "WhatsApp Click Tracking", "Cross-Domain Funnel"], [88, 94, 85, 90], EMERALD),
    ("card_home_blog_08.png", "matrix", "PLAYBOOK 08", "Why AI Assistants Skip Static Sites", "AI SEARCH", [("Client-Side JS Only", "SKIPPED BY BOTS", CRIMSON), ("Missing Entity Schema", "LOW CONFIDENCE", CRIMSON), ("Kinetix Semantic HTML", "CITED IN ANSWERS", EMERALD)], GOLD),

    # --- WORK/INDEX.HTML ADDITIONAL CASE CARDS (2) ---
    ("card_work_04_home_improvement.png", "pipeline", "CONTRACTORS", "Home Improvement Local Search + CRM Sync", "-40% CAC", [("Google + Bing Ads", "High Intent"), ("Estimate Funnel", "Instant Quote"), ("GA4 + sGTM", "Tracked"), ("Closed Job Sync", "Bidding Scaled")], GOLD),
    ("card_work_05_b2b_tech.png", "matrix", "B2B TECH", "LinkedIn Ads + ChatGPT Authority + n8n", "24/7 DEMO", [("LinkedIn + Google Search", "DECISION MAKERS", GOLD_HI), ("GEO/AEO Vendor Shortlist", "CITED TOP 3", EMERALD), ("n8n Calendar Routing", "UNDER 5s", CYAN), ("Looker Pipeline View", "ATTRIBUTION", GOLD)], GOLD),

    # --- BLOG/INDEX.HTML ADDITIONAL PLAYBOOK CARDS (5) ---
    ("card_blog_02_aeo.png", "bars", "PLAYBOOK 02", "Answer Engine Optimisation Matrix", "30 POINTS", ["Technical Access", "Entity Disambiguation", "Liftable Answer Blocks", "AI Referral Tracking"], [96, 94, 92, 88], GOLD),
    ("card_blog_03_tracking.png", "pipeline", "PLAYBOOK 03", "Eliminating Ad Signal Loss via CAPI", "99.4%", [("Browser Pixel", "Missed 35%"), ("First-Party sGTM", "100% Routed"), ("Offline CRM Sync", "ROAS Verified")], EMERALD),
    ("card_blog_04_whatsapp.png", "chat", "PLAYBOOK 04", "n8n WhatsApp AI Qualification Flow", "SUB-5s", "Can I schedule a consultation call?", "Instant! Qualifying goals & sending calendar link.", "Slot Reserved + CRM Deal Created"),
    ("card_blog_05_paid_ads.png", "bars", "PLAYBOOK 05", "7-Platform Paid Media Orchestration", "7 NETWORKS", ["Google + Bing Search", "Meta + Instagram", "YouTube + TikTok", "LinkedIn + ChatGPT Ads"], [95, 92, 88, 84], GOLD),
    ("card_blog_06_funnels.png", "curve", "PLAYBOOK 06", "Sub-Second Ad Landing Conversion", "90+ CWV", "up", GOLD, ["Mobile-First DOM", "Pre-Wired sGTM", "2-Step Booking"]),

    # --- AI-EXCELLENCE.HTML (11) ---
    ("card_aiex_01_team.png", "matrix", "10-AGENT SYSTEM", "Dedicated Internal AI Agent Squad", "24/7 OPS", [("Research & Competitor Agent", "ACTIVE", EMERALD), ("Technical SEO & AEO Auditor", "ACTIVE", EMERALD), ("Conversion Copy & Schema", "HUMAN REVIEWED", GOLD_HI), ("Analytics Telemetry Monitor", "CONTINUOUS", CYAN)], GOLD),
    ("card_aiex_02_velocity.png", "curve", "EXECUTION SPEED", "Sub-5s Automated Speed-to-Lead", "< 5s", "down", EMERALD, ["Instant Webhook", "Context Triage", "Live Calendar"]),
    ("card_aiex_03_loop.png", "pipeline", "AI + HUMAN LOOP", "5 Integrated Revenue Systems", "FULL LOOP", [("Next-Gen Search", "Citations"), ("Paid Acquisition", "Intent"), ("Server Tracking", "Attribution"), ("AI Booking", "Closed Pipeline")], GOLD),
    ("card_aiex_pillar_01.png", "bars", "PILLAR 01 · RESEARCH", "AI Entity & Competitor Mapping", "GEO + AEO", ["Search SERP Audits", "LLM Prompt Panels", "Competitor Gap Map", "Intent Clustering"], [96, 94, 90, 88], GOLD),
    ("card_aiex_pillar_02.png", "curve", "PILLAR 02 · BUILD", "Clean Semantic Funnel Engineering", "< 1.2s", "up", EMERALD, ["Zero JS Bloat", "Accessible Forms", "Schema Graphs"]),
    ("card_aiex_pillar_03.png", "chat", "PILLAR 03 · AUTOMATION", "n8n WhatsApp Agent Qualification", "< 5s AI", "Are new client spots open this week?", "Yes — matching you with the strategy lead now.", "Qualified & Booked Automatically"),
    ("card_aiex_pillar_04.png", "pipeline", "PILLAR 04 · TRACKING", "Server-Side GTM + CAPI + CRM Sync", "99.4%", [("GA4 Taxonomy", "Standardized"), ("sGTM Subdomain", "First-Party"), ("CRM Feedback", "ROI Loop")], GOLD),
    ("card_aiex_principle_01.png", "matrix", "PRINCIPLE 01", "100% Reporting & Cost Transparency", "OPEN VIEW", [("Live Looker Studio Dashboards", "CLIENT OWNED", GOLD_HI), ("Direct Ad Account Billing", "NO MARKUP", EMERALD), ("Full AI Workflow Visibility", "DOCUMENTED", CYAN)], GOLD),
    ("card_aiex_principle_02.png", "bars", "PRINCIPLE 02", "Senior Quality Gate Before Shipping", "QA PASSED", ["Architecture Review", "Schema Validation", "Core Web Vitals", "Copy Precision"], [98, 96, 95, 97], EMERALD),
    ("card_aiex_principle_03.png", "pipeline", "PRINCIPLE 03", "Human Strategy Leads Execution", "HUMAN LED", [("Senior Strategist", "Direction"), ("AI Agent Assist", "Velocity"), ("Senior QA Signoff", "Accountable")], GOLD),
    ("card_aiex_principle_04.png", "curve", "PRINCIPLE 04", "Weekly Prompt, Bid & Funnel Sprints", "COMPOUNDING", "up", GOLD, ["Weekly A/B Tests", "Prompt Tuning", "ROAS Growth"]),

    # --- SERVICE 01: NEXT-GEN SEARCH (6) ---
    ("card_svc_search_01.png", "curve", "01 · TECHNICAL SEO", "Clean Crawl Budget & 90+ CWV Speed", "90+ CWV", "up", EMERALD, ["Zero Orphan URLs", "Fast TTFB", "Maps Authority"]),
    ("card_svc_search_02.png", "matrix", "02 · ANSWER ENGINE", "Liftable 40–60w Answer Architecture", "#1 CITED", [("Question H2 Headlines", "MATCH BUYERS", GOLD_HI), ("40-60w Standalone Summary", "QUOTABLE", EMERALD), ("Exact-Parity FAQPage JSON-LD", "VERIFIED", CYAN)], GOLD),
    ("card_svc_search_03.png", "bars", "03 · GENERATIVE GEO", "LLM Entity Trust Across AI Engines", "LLM TRUST", ["ChatGPT Search", "Perplexity Citations", "Claude Grounding", "Gemini Knowledge"], [95, 94, 90, 92], GOLD),
    ("card_svc_search_04.png", "pipeline", "04 · AI OVERVIEWS", "Google AI Overview Snapshot Capture", "TOP SLOT", [("Topic Cluster Hub", "Authority"), ("Structured Schema", "Machines Read"), ("AI Overview Slot", "Cited Link")], GOLD),
    ("card_svc_search_05.png", "curve", "05 · SEARCH UX (SXO)", "Turning Organic Search Into Booked Calls", "3x CVR", "spike", GOLD, ["Sticky CTAs", "Trust Proof", "WhatsApp Capture"]),
    ("card_svc_search_06.png", "bars", "06 · ATTRIBUTION", "GA4 & Looker AI Referral Tracking", "MEASURED", ["ChatGPT Referrals", "Perplexity Sessions", "Branded Search Lift", "Organic Call Bookings"], [90, 92, 88, 96], EMERALD),

    # --- SERVICE 02: PERFORMANCE MARKETING (6) ---
    ("card_svc_ads_01.png", "bars", "01 · SEARCH & PMAX", "Exact-Intent Google & Bing Capture", "HIGH INTENT", ["Exact Match Keywords", "Negative Discipline", "Local Service Ads", "PMax Clean Signals"], [96, 94, 90, 88], GOLD),
    ("card_svc_ads_02.png", "curve", "02 · PAID SOCIAL", "Meta & Instagram Direct-Response Funnels", "LOW CPA", "down", EMERALD, ["Hook Testing", "Meta CAPI Signals", "WhatsApp Lead Flows"]),
    ("card_svc_ads_03.png", "pipeline", "03 · VIDEO FUNNELS", "YouTube Demand Capture & Retargeting", "FULL LOOP", [("In-Stream Hook", "Problem Aware"), ("Proof Sequence", "Retargeted"), ("Landing Funnel", "Booked Call")], GOLD),
    ("card_svc_ads_04.png", "matrix", "04 · B2B TARGETING", "LinkedIn Account-Based Demand", "DECISION MAKERS", [("Job Title & Industry Filter", "B2B TECH", GOLD_HI), ("Retargeting With Case Proof", "HIGH TRUST", EMERALD), ("Calendar Demo Routing", "ZERO FRICTION", CYAN)], GOLD),
    ("card_svc_ads_05.png", "bars", "05 · AI AD NETWORKS", "TikTok, Bing & ChatGPT Ad Surfaces", "EARLY MOVER", ["TikTok Spark Capture", "Microsoft Bing Intent", "ChatGPT Ad Readiness", "Cross-Channel Budget"], [85, 92, 90, 94], GOLD),
    ("card_svc_ads_06.png", "pipeline", "06 · CLIENT OWNED", "100% Owned Accounts & CRM Bidding", "ZERO MARKUP", [("Your Card Billing", "Direct"), ("Your Pixel & Data", "Owned"), ("Offline CRM Bidding", "Scaled")], EMERALD),

    # --- SERVICE 03: ANALYTICS & TRACKING (6) ---
    ("card_svc_track_01.png", "matrix", "01 · EVENT TAXONOMY", "Deduplicated GA4 Revenue Events", "100% CLEAN", [("Form Lead Submit", "DEDUPED", EMERALD), ("WhatsApp Click + Chat", "TRACKED", GOLD_HI), ("Calendar Call Confirmed", "QUALIFIED", CYAN), ("Deal Closed Milestone", "SYNCED", GOLD)], GOLD),
    ("card_svc_track_02.png", "pipeline", "02 · SERVER GTM", "First-Party sGTM on Your Subdomain", "99.4%", [("collect.yourdomain.com", "First-Party"), ("Cloud Server Tagging", "ITP Safe"), ("Vendor Endpoints", "Encrypted")], GOLD),
    ("card_svc_track_03.png", "bars", "03 · META CAPI", "Browser Pixel + Server CAPI Match", "9.2+ EMQ", ["Event Match Quality", "Hashed Email + Phone", "FBP / FBC Continuity", "Zero Double Counting"], [94, 96, 92, 98], EMERALD),
    ("card_svc_track_04.png", "pipeline", "04 · CRM SYNC", "Offline Closed-Deal Conversion Sync", "REAL ROAS", [("HubSpot / CRM Stage", "Won Deal"), ("Webhook Match", "GCLID / FBCLID"), ("Ad Platform Upload", "Smart Bidding")], GOLD),
    ("card_svc_track_05.png", "curve", "05 · LOOKER STUDIO", "Executive Live Revenue Dashboard", "1 VIEW", "up", GOLD, ["Ad Spend vs Pipeline", "Show-Up Rate", "Channel ROAS"]),
    ("card_svc_track_06.png", "matrix", "06 · VERIFIED BUILD", "Full Tracking QA & Container Handover", "DAY-1 OWNED", [("Tag Assistant Debug Logs", "0 ERRORS", EMERALD), ("Server Container Access", "CLIENT ADMIN", GOLD_HI), ("Looker Report Ownership", "PERMANENT", CYAN)], GOLD),

    # --- SERVICE 04: AI AUTOMATION & WHATSAPP (6) ---
    ("card_svc_ai_01.png", "chat", "01 · INSTANT REPLY", "Sub-5s WhatsApp & Web Chat Response", "< 5s", "Just submitted the aesthetic form.", "Hi! Saw your inquiry—want to check today's times?", "Engaged in 3.2s Zero Drop-Off"),
    ("card_svc_ai_02.png", "matrix", "02 · QUALIFICATION", "Automated Budget & Urgency Screening", "21x ODDS", [("Service & Use-Case Check", "QUALIFIED", EMERALD), ("Timeline & Budget Fit", "SCORED", GOLD_HI), ("Spam / Low-Intent Filter", "ISOLATED", CYAN)], GOLD),
    ("card_svc_ai_03.png", "pipeline", "03 · BOOKING BOT", "Live Google Calendar & Zoom Scheduling", "24/7 LIVE", [("AI Reads Open Slots", "Real-Time"), ("Prospect Picks Time", "1-Tap Confirm"), ("Calendar + CRM Invite", "Booked")], EMERALD),
    ("card_svc_ai_04.png", "pipeline", "04 · N8N PIPELINE", "Self-Hosted n8n Automation Architecture", "CLIENT OWNED", [("Meta / Web Lead Form", "Trigger"), ("n8n Workflow Engine", "Self-Owned"), ("WhatsApp + CRM + Slack", "Synced")], GOLD),
    ("card_svc_ai_05.png", "curve", "05 · REACTIVATION", "Automated Missed-Lead Reactivation", "+38% LIFT", "up", GOLD, ["24h Follow-Up", "No-Show Reschedule", "Database Revival"]),
    ("card_svc_ai_06.png", "chat", "06 · HUMAN HANDOFF", "Clean Context Transfer to Sales Team", "ZERO CONTEXT LOSS", "Can we review custom integration timelines?", "Connecting our revenue lead with your full notes.", "Slack Alert + CRM Summary Ready"),

    # --- SERVICE 05: WEB & FUNNEL DEVELOPMENT (6) ---
    ("card_svc_web_01.png", "curve", "01 · AD LANDING", "Single-Goal Paid Traffic Landing UX", "HIGH CVR", "up", GOLD, ["Message Match", "Zero Nav Leaks", "Above-Fold CTA"]),
    ("card_svc_web_02.png", "pipeline", "02 · BOOKING FUNNEL", "Multi-Step Qualification & Slot Flow", "3.1x RATE", [("Hero Intent Hook", "Offer Fit"), ("3-Step Qualifier", "Scored"), ("Embedded Calendar", "Confirmed")], GOLD),
    ("card_svc_web_03.png", "matrix", "03 · AI-READY WEB", "Semantic HTML + Structured JSON-LD", "BOT READY", [("Server-Rendered Content", "NO JS SHELL", EMERALD), ("Organization + Service Schema", "VALIDATED", GOLD_HI), ("Clean Accessibility DOM", "AGENT READY", CYAN)], GOLD),
    ("card_svc_web_04.png", "bars", "04 · CONVERSION COPY", "Buyer-Psychology Offer Positioning", "TESTED COPY", ["Pain-to-Outcome Framing", "Social Proof Stacking", "Objection FAQs", "High-Contrast CTAs"], [95, 92, 90, 96], GOLD),
    ("card_svc_web_05.png", "curve", "05 · MOBILE SPEED", "Sub-1.2s Mobile LCP Engineering", "< 1.2s", "down", EMERALD, ["Lean CSS/JS", "90+ PageSpeed", "Zero Layout Shift"]),
    ("card_svc_web_06.png", "pipeline", "06 · PRE-WIRED STACK", "sGTM, CAPI & WhatsApp Built In", "LAUNCH READY", [("GA4 + sGTM Hooks", "Pre-Wired"), ("WhatsApp AI Widget", "Sub-5s"), ("Live Looker Link", "Ready")], GOLD),
]


def main():
    assert len(SPECS) == 76, f"Expected 76 specs, got {len(SPECS)}"
    names = [s[0] for s in SPECS]
    assert len(names) == len(set(names)), "Duplicate filenames in SPECS!"

    for spec in SPECS:
        fname, kind = spec[0], spec[1]
        if kind == "curve":
            render_curve(fname, *spec[2:])
        elif kind == "bars":
            render_bars(fname, *spec[2:])
        elif kind == "pipeline":
            render_pipeline(fname, *spec[2:])
        elif kind == "chat":
            render_chat_ui(fname, *spec[2:])
        elif kind == "matrix":
            render_matrix(fname, *spec[2:])
        else:
            raise ValueError(kind)

    print(f"Generated {len(SPECS)} unique card PNGs into root & WP assets/images/cards/")


if __name__ == "__main__":
    main()
