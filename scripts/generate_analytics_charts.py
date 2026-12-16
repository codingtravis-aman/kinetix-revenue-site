"""Generate 6 publication-grade analytics charts for Kinetix Revenue."""
import pathlib
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIRS = [
    ROOT / "assets" / "images" / "charts",
    ROOT / "kinetix-revenue" / "assets" / "images" / "charts",
]
for d in OUT_DIRS:
    d.mkdir(parents=True, exist_ok=True)

# Brand Design System Tokens
BG_CANVAS = "#0B1221"
BG_CARD = "#111A2E"
BORDER_SUBTLE = "#24324D"
GOLD = "#D4AF37"
GOLD_BRIGHT = "#F5D061"
CRIMSON = "#EF4444"
SLATE = "#64748B"
TEXT_WHITE = "#F8FAFC"
TEXT_MUTED = "#94A3B8"

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Segoe UI", "DejaVu Sans", "Arial", "Helvetica"],
    "axes.edgecolor": BORDER_SUBTLE,
    "axes.linewidth": 1.0,
    "text.color": TEXT_WHITE,
    "text.parse_math": False,
    "xtick.color": TEXT_MUTED,
    "ytick.color": TEXT_MUTED,
    "figure.facecolor": BG_CANVAS,
    "axes.facecolor": BG_CARD,
})


def save_chart(fig, filename):
    for d in OUT_DIRS:
        out = d / filename
        fig.savefig(
            out,
            dpi=240,
            bbox_inches="tight",
            pad_inches=0.35,
            facecolor=BG_CANVAS,
            edgecolor="none",
        )
    plt.close(fig)
    print(f"Generated {filename}")


def style_tufte_axes(ax):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(BORDER_SUBTLE)
    ax.spines["bottom"].set_color(BORDER_SUBTLE)
    ax.yaxis.grid(True, linestyle="--", linewidth=0.7, alpha=0.12, color=TEXT_MUTED)
    ax.set_axisbelow(True)


def add_header_footer(fig, title, subtitle, footnote):
    fig.text(0.04, 0.96, title, fontsize=15, fontweight="bold", color=TEXT_WHITE, ha="left", va="top")
    fig.text(0.04, 0.905, subtitle, fontsize=10.5, color=TEXT_MUTED, ha="left", va="top")
    fig.text(0.04, 0.02, footnote, fontsize=8.5, color=TEXT_MUTED, ha="left", va="bottom", style="italic")


# 1. Chart 1: Lead Response Decay (Loss Aversion)
def build_lead_response_decay():
    fig, ax = plt.subplots(figsize=(10, 5.6), facecolor=BG_CANVAS)
    fig.subplots_adjust(left=0.09, right=0.95, top=0.78, bottom=0.18)
    style_tufte_axes(ax)

    t = np.linspace(0, 42, 400)
    # 21x odds within <=5 min window, exponential decay thereafter toward 1x baseline
    odds = np.where(t <= 5.0, 21.0 - 0.15 * t, 1.0 + 19.25 * np.exp(-0.145 * (t - 5.0)))

    # Shaded Revenue Leak Zone (> 5 minutes)
    ax.axvspan(5.0, 42.0, color=CRIMSON, alpha=0.11, zorder=1)
    ax.axvline(5.0, color=GOLD, linestyle=":", linewidth=1.4, alpha=0.75, zorder=2)

    # Curve + gold glow fill
    ax.plot(t, odds, color=GOLD, linewidth=3.2, zorder=4)
    ax.fill_between(t, odds, 0, where=(t <= 5.0), color=GOLD, alpha=0.22, zorder=2)
    ax.fill_between(t, odds, 0, where=(t >= 5.0), color=CRIMSON, alpha=0.07, zorder=2)

    # Benchmark points
    ax.scatter([5.0], [20.25], s=140, color=GOLD_BRIGHT, edgecolor=BG_CANVAS, linewidth=2.2, zorder=6)
    odds_30 = float(1.0 + 19.25 * np.exp(-0.145 * (30.0 - 5.0)))
    ax.scatter([30.0], [odds_30], s=130, color=CRIMSON, edgecolor=BG_CANVAS, linewidth=2.2, zorder=6)

    # Callout badges
    ax.annotate(
        "Reply <= 5 min\n21x Qualification Odds",
        xy=(5.0, 20.25),
        xytext=(8.8, 20.6),
        fontsize=10.5,
        fontweight="bold",
        color=GOLD_BRIGHT,
        bbox=dict(boxstyle="round,pad=0.45", facecolor="#16213A", edgecolor=GOLD, linewidth=1.3),
        arrowprops=dict(arrowstyle="->", color=GOLD_BRIGHT, lw=1.6, connectionstyle="arc3,rad=-0.12"),
        zorder=7,
    )
    ax.annotate(
        "Reply >= 30 min\n1x Baseline",
        xy=(30.0, odds_30),
        xytext=(24.5, 7.6),
        fontsize=10,
        fontweight="bold",
        color="#FCA5A5",
        bbox=dict(boxstyle="round,pad=0.45", facecolor="#24131D", edgecolor=CRIMSON, linewidth=1.2),
        arrowprops=dict(arrowstyle="->", color=CRIMSON, lw=1.5, connectionstyle="arc3,rad=0.15"),
        zorder=7,
    )

    ax.text(
        26.5, 18.8, "REVENUE LEAK ZONE\n(After 5 Minutes)",
        fontsize=9.5, fontweight="bold", color=CRIMSON, alpha=0.9, ha="center", va="center",
    )

    ax.set_xlim(0, 42)
    ax.set_ylim(0, 24.5)
    ax.set_xticks([0, 5, 10, 15, 20, 30, 40])
    ax.set_xticklabels(["0m", "5m", "10m", "15m", "20m", "30m", "40m"], fontsize=9.5)
    ax.set_yticks([1, 5, 10, 15, 21])
    ax.set_yticklabels(["1x", "5x", "10x", "15x", "21x"], fontsize=9.5)
    ax.set_xlabel("Time to First Response (Minutes)", fontsize=10, color=TEXT_MUTED, labelpad=8)
    ax.set_ylabel("Lead Qualification Odds", fontsize=10, color=TEXT_MUTED, labelpad=8)

    add_header_footer(
        fig,
        "Speed-to-Lead Decay: Why Every Minute Costs Booked Pipeline",
        "Qualification probability drops sharply after the first 5 minutes of enquiry submission",
        "Source: Lead Response Management Study (Oldroyd, MIT Sloan & InsideSales.com).",
    )
    save_chart(fig, "chart_lead_response_decay.png")


# 2. Chart 2: Server-Side Signal Integrity (Contrast / Isolation Effect)
def build_server_side_signal():
    fig, ax = plt.subplots(figsize=(10, 5.0), facecolor=BG_CANVAS)
    fig.subplots_adjust(left=0.33, right=0.93, top=0.76, bottom=0.19)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(BORDER_SUBTLE)
    ax.spines["bottom"].set_color(BORDER_SUBTLE)
    ax.xaxis.grid(True, linestyle="--", linewidth=0.7, alpha=0.12, color=TEXT_MUTED)
    ax.set_axisbelow(True)

    labels = [
        "Browser Pixel Only\n(Cookies + Ad Blockers)",
        "Server-Side GTM + Meta CAPI\n+ Offline CRM Sync",
    ]
    y_pos = np.array([0, 1])

    # Bottom bar: Browser Pixel (~62% captured, ~38% fragmented/lost)
    ax.barh(y_pos[0], 62, height=0.44, color=SLATE, edgecolor="none", zorder=3)
    ax.barh(y_pos[0], 38, left=62, height=0.44, color=CRIMSON, alpha=0.22, edgecolor=CRIMSON, linestyle="--", linewidth=1.2, zorder=3)
    ax.text(31, y_pos[0], "~62% Captured", ha="center", va="center", color=TEXT_WHITE, fontweight="bold", fontsize=10, zorder=5)
    ax.text(81, y_pos[0], "~38% Signal Loss\n(iOS / Blockers)", ha="center", va="center", color="#FCA5A5", fontweight="bold", fontsize=9, zorder=5)

    # Top bar: Kinetix sGTM + CAPI + CRM (~96% high-integrity verified booking signals)
    ax.barh(y_pos[1], 96, height=0.44, color=GOLD, edgecolor=GOLD_BRIGHT, linewidth=1.2, zorder=4)
    ax.text(48, y_pos[1], "High-Integrity Verified Signals Fed Back to Google & Meta", ha="center", va="center", color=BG_CANVAS, fontweight="bold", fontsize=10, zorder=5)
    ax.text(97.5, y_pos[1], "~96%", ha="left", va="center", color=GOLD_BRIGHT, fontweight="bold", fontsize=11, zorder=5)

    ax.set_yticks(y_pos)
    ax.set_yticklabels(labels, fontsize=10.5, fontweight="bold", color=TEXT_WHITE)
    ax.set_xlim(0, 108)
    ax.set_ylim(-0.55, 1.55)
    ax.set_xticks([0, 25, 50, 75, 100])
    ax.set_xticklabels(["0%", "25%", "50%", "75%", "100%"], fontsize=9.5)
    ax.set_xlabel("Share of Validated Booking Events Reaching Ad Algorithms", fontsize=10, color=TEXT_MUTED, labelpad=8)

    add_header_footer(
        fig,
        "Conversion Signal Flow: Browser Pixels vs. Server-Side Attribution",
        "First-party sGTM + CAPI + Offline CRM Sync eliminates pixel blind spots so bidding optimizes on booked calls",
        "Illustrative architecture model. No tracking captures 100%; validated against CRM.",
    )
    save_chart(fig, "chart_server_side_signal.png")


# 3. Chart 3: Modeled ROI Impact (Concrete ROI & Anchoring)
def build_modeled_roi_impact():
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10.5, 5.4), facecolor=BG_CANVAS)
    fig.subplots_adjust(left=0.07, right=0.96, top=0.75, bottom=0.18, wspace=0.28)

    # Left panel: Qualified Booked Appointments/Mo
    style_tufte_axes(ax1)
    cats = ["Before\n(Slow, Untracked)", "With Kinetix\nSystem"]
    vals1 = [15, 25]
    bars1 = ax1.bar([0, 1], vals1, width=0.52, color=[SLATE, GOLD], zorder=3)
    bars1[1].set_edgecolor(GOLD_BRIGHT)
    bars1[1].set_linewidth(1.3)
    ax1.text(0, 15 + 1.0, "15", ha="center", va="bottom", fontsize=13, fontweight="bold", color=TEXT_WHITE)
    ax1.text(1, 25 + 1.0, "25  (+67%)", ha="center", va="bottom", fontsize=13, fontweight="bold", color=GOLD_BRIGHT)
    ax1.set_xticks([0, 1])
    ax1.set_xticklabels(cats, fontsize=10, color=TEXT_WHITE, fontweight="bold")
    ax1.set_ylim(0, 32)
    ax1.set_title("Qualified Booked Appointments / Mo", fontsize=11.5, fontweight="bold", color=TEXT_WHITE, pad=12)

    # Right panel: Cost Per Booked Appointment Reduction Index
    style_tufte_axes(ax2)
    vals2 = [100, 60]
    bars2 = ax2.bar([0, 1], vals2, width=0.52, color=[CRIMSON, GOLD], zorder=3)
    bars2[1].set_edgecolor(GOLD_BRIGHT)
    bars2[1].set_linewidth(1.3)
    ax2.text(0, 100 + 4, "100\nBaseline", ha="center", va="bottom", fontsize=11.5, fontweight="bold", color="#FCA5A5")
    ax2.text(1, 60 + 4, "60\n(-40% CAC)", ha="center", va="bottom", fontsize=11.5, fontweight="bold", color=GOLD_BRIGHT)
    ax2.set_xticks([0, 1])
    ax2.set_xticklabels(cats, fontsize=10, color=TEXT_WHITE, fontweight="bold")
    ax2.set_ylim(0, 132)
    ax2.set_yticks([0, 25, 50, 75, 100])
    ax2.set_yticklabels(["0%", "25%", "50%", "75%", "100%"])
    ax2.set_title("Relative Cost Per Booked Call", fontsize=11.5, fontweight="bold", color=TEXT_WHITE, pad=12)

    add_header_footer(
        fig,
        "100 High-Intent Enquiries / Mo: Modeled Pipeline Conversion Impact",
        "Improving enquiry-to-booking conversion through fast landing pages, server-side CAPI, and sub-5s WhatsApp AI",
        "Modeled illustrative scenario (15% -> 25% booking conversion rate), not a guaranteed client result.",
    )
    save_chart(fig, "chart_modeled_roi_impact.png")


# 4. Chart 4: 5-System Search Stack Radar (Completeness Gap)
def build_search_stack_radar():
    labels = [
        "SEO\n(Technical & Local)",
        "AEO\n(Direct Answers)",
        "GEO\n(LLM Citations)",
        "AIO\n(AI Overviews)",
        "SXO\n(Conversion UX)",
    ]
    typical = [76, 18, 12, 20, 28]
    kinetix = [94, 92, 90, 91, 95]

    angles = np.linspace(0, 2 * np.pi, len(labels), endpoint=False).tolist()
    angles += angles[:1]
    typical += typical[:1]
    kinetix += kinetix[:1]

    fig = plt.figure(figsize=(9.5, 6.6), facecolor=BG_CANVAS)
    ax = fig.add_axes([0.12, 0.17, 0.76, 0.56], polar=True, facecolor=BG_CARD)
    ax.set_theta_offset(np.pi / 2)
    ax.set_theta_direction(-1)

    ax.plot(angles, typical, color=SLATE, linewidth=2.0, linestyle="--", label="Typical SEO Agency", zorder=3)
    ax.fill(angles, typical, color=SLATE, alpha=0.22, zorder=2)

    ax.plot(angles, kinetix, color=GOLD_BRIGHT, linewidth=2.8, label="Kinetix 5-System Search Stack", zorder=5)
    ax.fill(angles, kinetix, color=GOLD, alpha=0.24, zorder=4)
    ax.scatter(angles[:-1], kinetix[:-1], color=GOLD_BRIGHT, s=55, edgecolor=BG_CANVAS, linewidth=1.4, zorder=6)

    ax.set_ylim(0, 108)
    ax.set_yticks([25, 50, 75, 100])
    ax.set_yticklabels(["25", "50", "75", "100"], fontsize=8, color=TEXT_MUTED)
    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(labels, fontsize=10, fontweight="bold", color=TEXT_WHITE)
    ax.tick_params(axis="x", pad=18)
    ax.yaxis.grid(True, color=BORDER_SUBTLE, linestyle="--", linewidth=0.8, alpha=0.65)
    ax.xaxis.grid(True, color=BORDER_SUBTLE, linestyle="-", linewidth=0.8, alpha=0.55)
    ax.spines["polar"].set_color(BORDER_SUBTLE)

    leg = ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.15), ncol=2, frameon=False, fontsize=10)
    for txt in leg.get_texts():
        txt.set_color(TEXT_WHITE)

    add_header_footer(
        fig,
        "Search Visibility Gap: Typical SEO Agency vs. Kinetix 5-System Stack",
        "Ranking in blue links alone misses buyers searching inside ChatGPT, Perplexity, and Google AI Overviews",
        "Architecture capability model comparing single-channel SEO vs. Kinetix Search Stack (SEO, AEO, GEO, AIO, SXO).",
    )
    save_chart(fig, "chart_search_stack_radar.png")


# 5. Chart 5: After-Hours Timeline (FOMO / Speed Comparison)
def build_after_hours_timeline():
    fig, ax = plt.subplots(figsize=(10.5, 5.2), facecolor=BG_CANVAS)
    fig.subplots_adjust(left=0.04, right=0.96, top=0.77, bottom=0.14)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 4.4)
    ax.axis("off")

    # Top track: Kinetix AI Agent (Gold)
    y_top = 3.15
    ax.plot([1.4, 8.6], [y_top, y_top], color=GOLD, linewidth=3.2, zorder=2)
    top_nodes = [
        (1.4, "9:47 PM", "High-Intent Form\nSubmitted"),
        (5.0, "9:47:05 PM (+5s)", "AI WhatsApp Reply\nwith Live Slots"),
        (8.6, "9:49 PM", "Confirmed Booking\n(Tomorrow 4:00 PM)"),
    ]
    ax.text(1.4, 3.92, "KINETIX AI WHATSAPP AGENT  (SUB-5s RESPONSE)", fontsize=9.5, fontweight="bold", color=GOLD_BRIGHT, ha="left")
    for x, t_lbl, desc in top_nodes:
        ax.scatter([x], [y_top], s=210, color=GOLD_BRIGHT, edgecolor=BG_CANVAS, linewidth=2.5, zorder=5)
        box = patches.FancyBboxPatch((x - 1.18, y_top - 0.92), 2.36, 0.72, boxstyle="round,pad=0.08", facecolor="#16213A", edgecolor=GOLD, linewidth=1.2, zorder=4)
        ax.add_patch(box)
        ax.text(x, y_top - 0.36, t_lbl, ha="center", va="center", fontsize=9.2, fontweight="bold", color=GOLD_BRIGHT, zorder=5)
        ax.text(x, y_top - 0.67, desc, ha="center", va="center", fontsize=8.6, color=TEXT_WHITE, zorder=5)

    # Bottom track: Legacy Manual Follow-Up (Crimson dashed)
    y_bot = 1.15
    ax.plot([1.4, 8.6], [y_bot, y_bot], color=CRIMSON, linewidth=2.4, linestyle="--", zorder=2)
    bot_nodes = [
        (1.4, "9:47 PM", "High-Intent Form\nSubmitted"),
        (5.0, "Next Morning (+11h)", "Manual Callback\nAttempted"),
        (8.6, "Result", "Lost to Faster\nCompetitor"),
    ]
    ax.text(1.4, 1.72, "TYPICAL MANUAL FOLLOW-UP  (REVENUE LEAK)", fontsize=9.5, fontweight="bold", color="#FCA5A5", ha="left")
    for x, t_lbl, desc in bot_nodes:
        ax.scatter([x], [y_bot], s=180, color=CRIMSON, edgecolor=BG_CANVAS, linewidth=2.2, zorder=5)
        box = patches.FancyBboxPatch((x - 1.18, y_bot - 0.92), 2.36, 0.72, boxstyle="round,pad=0.08", facecolor="#22121B", edgecolor=CRIMSON, linewidth=1.1, zorder=4)
        ax.add_patch(box)
        ax.text(x, y_bot - 0.36, t_lbl, ha="center", va="center", fontsize=9.2, fontweight="bold", color="#FCA5A5", zorder=5)
        ax.text(x, y_bot - 0.67, desc, ha="center", va="center", fontsize=8.6, color=TEXT_WHITE, zorder=5)

    add_header_footer(
        fig,
        "9:47 PM High-Ticket Enquiry: Sub-5s AI Booking vs. Morning Callback",
        "Automated n8n + WhatsApp Business API converts after-hours demand before buyers contact competitors",
        "Illustrative speed-to-lead workflow timeline comparing automated 24/7 booking vs. manual next-business-day follow-up.",
    )
    save_chart(fig, "chart_after_hours_timeline.png")


# 6. Chart 6: Unified Growth Engine vs. Siloed Multi-Vendor Stack
def build_growth_engine_anchoring():
    fig, ax = plt.subplots(figsize=(10.5, 5.0), facecolor=BG_CANVAS)
    fig.subplots_adjust(left=0.28, right=0.92, top=0.76, bottom=0.19)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(BORDER_SUBTLE)
    ax.spines["bottom"].set_color(BORDER_SUBTLE)
    ax.xaxis.grid(True, linestyle="--", linewidth=0.7, alpha=0.12, color=TEXT_MUTED)
    ax.set_axisbelow(True)

    y_bundle = 0
    y_stack = 1

    # Siloed multi-vendor friction score / coordination overhead (top bar)
    ax.barh(y_stack, 32, height=0.45, color="#475569", edgecolor=BG_CANVAS, linewidth=1.2, zorder=3)
    ax.barh(y_stack, 34, left=32, height=0.45, color="#64748B", edgecolor=BG_CANVAS, linewidth=1.2, zorder=3)
    ax.barh(y_stack, 34, left=66, height=0.45, color="#7C8EA6", edgecolor=BG_CANVAS, linewidth=1.2, zorder=3)

    ax.text(16, y_stack, "Disconnected\nWeb Dev", ha="center", va="center", fontsize=9.2, fontweight="bold", color=TEXT_WHITE, zorder=5)
    ax.text(49, y_stack, "Broken Browser\nTracking", ha="center", va="center", fontsize=9.2, fontweight="bold", color=TEXT_WHITE, zorder=5)
    ax.text(83, y_stack, "Slow Manual\nCallbacks", ha="center", va="center", fontsize=9.2, fontweight="bold", color=BG_CANVAS, zorder=5)
    ax.text(102, y_stack, "High Lead\nLeakage", ha="left", va="center", fontsize=10, fontweight="bold", color="#FCA5A5")

    # Unified Kinetix Growth Engine (bottom bar)
    ax.barh(y_bundle, 96, height=0.45, color=GOLD, edgecolor=GOLD_BRIGHT, linewidth=1.5, zorder=4)
    ax.text(48, y_bundle, "Unified 5-System Stack: Search + Paid Ads + sGTM/CAPI + AI + Funnels", ha="center", va="center", fontsize=8.8, fontweight="bold", color=BG_CANVAS, zorder=5)
    ax.text(98, y_bundle, "Full Loop", ha="left", va="center", fontsize=10, fontweight="bold", color=GOLD_BRIGHT)

    ax.set_yticks([y_bundle, y_stack])
    ax.set_yticklabels(["The Kinetix Growth Engine\n(Single Accountable Team)", "Fragmented Vendors\n(3–4 Separate Agencies)"], fontsize=10.2, fontweight="bold", color=TEXT_WHITE)
    ax.set_xlim(0, 118)
    ax.set_ylim(-0.55, 1.55)
    ax.set_xticks([0, 25, 50, 75, 100])
    ax.set_xticklabels(["0%", "25%", "50%", "75%", "100%"], fontsize=9.5)
    ax.set_xlabel("Cross-Channel Signal & Conversion Synchronization (%)", fontsize=10, color=TEXT_MUTED, labelpad=8)

    add_header_footer(
        fig,
        "Full-Loop Integration: The Kinetix Growth Engine vs. Siloed Vendors",
        "Deploying web funnels, server-side attribution, AI WhatsApp booking, ads & search as one compounding system",
        "Architecture model illustrating closed-loop synchronization across acquisition, tracking, and 24/7 qualification.",
    )
    save_chart(fig, "chart_growth_engine_anchoring.png")


if __name__ == "__main__":
    build_lead_response_decay()
    build_server_side_signal()
    build_modeled_roi_impact()
    build_search_stack_radar()
    build_after_hours_timeline()
    build_growth_engine_anchoring()
    print("All 6 analytics charts generated successfully.")
