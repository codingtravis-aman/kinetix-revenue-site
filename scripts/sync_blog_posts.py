#!/usr/bin/env python3
"""Build static HTML blog pages and index cards from Decap CMS Markdown posts (content/blog/*.md).

Zero external dependencies (Python 3.8+ standard library only).
"""

from __future__ import annotations

import html
import json
import re
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLOG_CONTENT_DIR = ROOT / "content" / "blog"
BLOG_OUT_DIR = ROOT / "blog"
BLOG_INDEX_PATH = BLOG_OUT_DIR / "index.html"
TEMPLATE_PATH = BLOG_OUT_DIR / "technical-seo-checklist.html"
SITEMAP_PATH = ROOT / "sitemap.xml"

CMS_START = "<!-- CMS_BLOG_POSTS_START -->"
CMS_END = "<!-- CMS_BLOG_POSTS_END -->"
DEFAULT_IMG = "../assets/images/cards/card_nav_res_playbooks.png"


def parse_frontmatter(raw: str) -> tuple[dict[str, str], str]:
    """Parse simple YAML frontmatter and return (metadata, markdown_body)."""
    raw = raw.lstrip("\ufeff")
    m = re.match(r"^---\s*\r?\n(.*?)\r?\n---\s*\r?\n?(.*)$", raw, re.S)
    if not m:
        return {}, raw
    fm_block, body = m.group(1), m.group(2)
    meta: dict[str, str] = {}
    for line in fm_block.splitlines():
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        key = k.strip().lower()
        val = v.strip()
        if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
            val = val[1:-1]
        meta[key] = val
    return meta, body


def format_date(raw_date: str) -> tuple[str, str]:
    """Return (display_date, iso_date) from Decap CMS datetime string."""
    cleaned = raw_date.strip()
    if not cleaned:
        today = datetime.utcnow()
        return today.strftime("%d %b %Y"), today.strftime("%Y-%m-%d")
    for fmt in ("%Y-%m-%dT%H:%M:%S.%fZ", "%Y-%m-%dT%H:%M:%SZ", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d"):
        try:
            dt = datetime.strptime(cleaned[:26], fmt)
            return dt.strftime("%d %b %Y").lstrip("0"), dt.strftime("%Y-%m-%d")
        except ValueError:
            continue
    iso_m = re.match(r"(\d{4}-\d{2}-\d{2})", cleaned)
    if iso_m:
        dt = datetime.strptime(iso_m.group(1), "%Y-%m-%d")
        return dt.strftime("%d %b %Y").lstrip("0"), iso_m.group(1)
    return cleaned, datetime.utcnow().strftime("%Y-%m-%d")


def inline_md(text: str) -> str:
    """Convert inline Markdown (code, links, bold, italic) to safe HTML."""
    escaped = html.escape(text, quote=False)
    escaped = re.sub(r"`([^`]+)`", r"<code>\1</code>", escaped)
    escaped = re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        lambda m: f'<a href="{html.escape(m.group(2), quote=True)}">{m.group(1)}</a>',
        escaped,
    )
    escaped = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", escaped)
    return escaped


def markdown_to_html(md: str) -> tuple[str, list[tuple[str, str]]]:
    """Convert Markdown body to HTML and extract H2 headings for the TOC."""
    lines = md.splitlines()
    out: list[str] = []
    headings: list[tuple[str, str]] = []
    in_ul = False
    in_ol = False
    in_code = False
    para_buf: list[str] = []

    def flush_para() -> None:
        if para_buf:
            out.append(f"<p>{inline_md(' '.join(para_buf))}</p>")
            para_buf.clear()

    def close_lists() -> None:
        nonlocal in_ul, in_ol
        if in_ul:
            out.append("</ul>")
            in_ul = False
        if in_ol:
            out.append("</ol>")
            in_ol = False

    for line in lines:
        stripped = line.strip()
        if stripped.startswith("```"):
            flush_para()
            close_lists()
            if in_code:
                out.append("</code></pre>")
                in_code = False
            else:
                out.append("<pre><code>")
                in_code = True
            continue
        if in_code:
            out.append(html.escape(line))
            continue

        if not stripped:
            flush_para()
            close_lists()
            continue

        if re.match(r"^---+$", stripped):
            flush_para()
            close_lists()
            out.append("<hr>")
            continue

        h_m = re.match(r"^(#{1,3})\s+(.*)$", stripped)
        if h_m:
            flush_para()
            close_lists()
            level = len(h_m.group(1))
            raw_heading = h_m.group(2).strip()
            if level <= 2:
                hid = f"chapter-{len(headings)}"
                headings.append((hid, raw_heading))
                out.append(f'<h2 id="{hid}">{inline_md(raw_heading)}</h2>')
            else:
                out.append(f"<h3>{inline_md(raw_heading)}</h3>")
            continue

        if stripped.startswith(">"):
            flush_para()
            close_lists()
            out.append(f"<blockquote><p>{inline_md(stripped.lstrip('> ').strip())}</p></blockquote>")
            continue

        ul_m = re.match(r"^[-*+]\s+(.*)$", stripped)
        if ul_m:
            flush_para()
            if in_ol:
                out.append("</ol>")
                in_ol = False
            if not in_ul:
                out.append("<ul>")
                in_ul = True
            out.append(f"<li>{inline_md(ul_m.group(1))}</li>")
            continue

        ol_m = re.match(r"^\d+\.\s+(.*)$", stripped)
        if ol_m:
            flush_para()
            if in_ul:
                out.append("</ul>")
                in_ul = False
            if not in_ol:
                out.append("<ol>")
                in_ol = True
            out.append(f"<li>{inline_md(ol_m.group(1))}</li>")
            continue

        para_buf.append(stripped)

    flush_para()
    close_lists()
    if in_code:
        out.append("</code></pre>")
    return "\n".join(out), headings


def resolve_img(raw_img: str) -> str:
    if not raw_img:
        return DEFAULT_IMG
    if raw_img.startswith(("http://", "https://", "../")):
        return raw_img
    return "../" + raw_img.lstrip("/")


def truncate_text(text: str, max_len: int) -> str:
    t = re.sub(r"\s+", " ", text).strip()
    if len(t) <= max_len:
        return t
    return t[: max_len - 1].rsplit(" ", 1)[0].rstrip(".,;:") + "…"


def build_post_html(template: str, slug: str, meta: dict[str, str], md_body: str) -> tuple[str, dict[str, str]]:
    raw_title = meta.get("title") or slug.replace("-", " ").title()
    disp_date, iso_date = format_date(meta.get("date", ""))
    summary = meta.get("summary") or f"Insights from Kinetix Revenue on {raw_title}."
    img_src = resolve_img(meta.get("featured_image", ""))

    seo_title = f"{raw_title} | Kinetix Revenue"
    if len(seo_title) > 60:
        seo_title = truncate_text(raw_title, 60)
    seo_desc = truncate_text(summary, 152)
    url = f"https://kinetixrevenue.com/blog/{slug}.html"

    body_html, headings = markdown_to_html(md_body)
    if not headings:
        headings = [("chapter-0", raw_title)]
        body_html = f'<h2 id="chapter-0">{html.escape(raw_title)}</h2>\n{body_html}'

    toc_items = "\n".join(
        f'<li class="{"active" if i == 0 else ""}"><a href="#{hid}">{html.escape(htxt)}</a></li>'
        for i, (hid, htxt) in enumerate(headings)
    )

    page = template
    page = re.sub(r"<title>.*?</title>", lambda _: f"<title>{html.escape(seo_title)}</title>", page, flags=re.I | re.S)
    page = re.sub(
        r'<meta\s+name="description"\s+content="[^"]*"',
        lambda _: f'<meta name="description" content="{html.escape(seo_desc, quote=True)}"',
        page,
        flags=re.I,
    )
    page = page.replace("https://kinetixrevenue.com/blog/technical-seo-checklist.html", url)
    page = re.sub(r'<meta\s+property="og:title"\s+content="[^"]*"', lambda _: f'<meta property="og:title" content="{html.escape(seo_title, quote=True)}"', page)
    page = re.sub(r'<meta\s+name="twitter:title"\s+content="[^"]*"', lambda _: f'<meta name="twitter:title" content="{html.escape(seo_title, quote=True)}"', page)
    page = re.sub(r'<meta\s+property="og:description"\s+content="[^"]*"', lambda _: f'<meta property="og:description" content="{html.escape(seo_desc, quote=True)}"', page)
    page = re.sub(r'<meta\s+name="twitter:description"\s+content="[^"]*"', lambda _: f'<meta name="twitter:description" content="{html.escape(seo_desc, quote=True)}"', page)

    article_ld = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Article",
                "@id": f"{url}#article",
                "headline": raw_title,
                "description": seo_desc,
                "datePublished": iso_date,
                "dateModified": iso_date,
                "author": {"@type": "Organization", "name": "Kinetix Team", "url": "https://kinetixrevenue.com/about.html"},
                "publisher": {"@type": "Organization", "name": "Kinetix Revenue", "url": "https://kinetixrevenue.com/"},
                "mainEntityOfPage": url,
            },
            {
                "@type": "BreadcrumbList",
                "@id": f"{url}#breadcrumb",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://kinetixrevenue.com/"},
                    {"@type": "ListItem", "position": 2, "name": "Blog", "item": "https://kinetixrevenue.com/blog/index.html"},
                    {"@type": "ListItem", "position": 3, "name": raw_title, "item": url},
                ],
            },
        ],
    }
    page = re.sub(
        r'<script type="application/ld\+json">.*?</script>',
        lambda _: f'<script type="application/ld+json">{json.dumps(article_ld)}</script>',
        page,
        count=1,
        flags=re.S,
    )
    page = re.sub(
        r'<span class="date pb-3 d-block">.*?</span><h1 data-animate="blur-out">.*?</h1>',
        lambda _: f'<span class="date pb-3 d-block">{html.escape(disp_date)}</span><h1 data-animate="blur-out">{html.escape(raw_title)}</h1>',
        page,
        count=1,
        flags=re.S,
    )
    page = re.sub(
        r'<ul id="toc-list" class="toc-list">.*?</ul>',
        lambda _: f'<ul id="toc-list" class="toc-list">{toc_items}</ul>',
        page,
        count=1,
        flags=re.S,
    )
    page = re.sub(
        r'<img src="\.\./assets/images/new/Gemini_Generated_Image_60ytke60ytke60yt\.png"[^>]*>',
        lambda _: f'<img src="{html.escape(img_src, quote=True)}" width="640" height="358" class="img-fluid mb-4 wp-post-image" alt="{html.escape(raw_title, quote=True)}" decoding="async" fetchpriority="high" />',
        page,
        count=1,
    )
    page = re.sub(
        r'<div id="guide-content" class="single-post-content">.*?</div><div class="d-flex mt-5">',
        lambda _: f'<div id="guide-content" class="single-post-content">{body_html}</div><div class="d-flex mt-5">',
        page,
        count=1,
        flags=re.S,
    )

    return page, {
        "slug": slug,
        "title": raw_title,
        "date": disp_date,
        "iso_date": iso_date,
        "summary": truncate_text(summary, 165),
        "img": img_src,
        "url": url,
    }


def build_card_html(post: dict[str, str]) -> str:
    href = f"../blog/{post['slug']}.html"
    return (
        f'<div class="col-12 col-md-6 post-card-item mb-5">\n'
        f'  <div class="post-card-thumb mb-4">\n'
        f'    <a href="{href}" class="post-grid-pic d-block text-decoration-none"><img src="{html.escape(post["img"], quote=True)}" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="{html.escape(post["title"], quote=True)}" loading="lazy" decoding="async"></a>\n'
        f'  </div>\n'
        f'  <div class="post-card-content text-white">\n'
        f'    <span class="date pb-2 d-block">{html.escape(post["date"])}</span>\n'
        f'    <h2 class="h5"><a href="{href}">{html.escape(post["title"])}</a></h2>\n'
        f'    <p>{html.escape(post["summary"])}</p>\n'
        f'  </div>\n'
        f'</div>'
    )


def update_sitemap(posts: list[dict[str, str]]) -> None:
    if not SITEMAP_PATH.exists() or not posts:
        return
    sm = SITEMAP_PATH.read_text(encoding="utf-8")
    added = []
    for p in posts:
        if p["url"] not in sm:
            added.append(
                f"  <url>\n"
                f"    <loc>{p['url']}</loc>\n"
                f"    <lastmod>{p['iso_date']}</lastmod>\n"
                f"    <changefreq>monthly</changefreq>\n"
                f"    <priority>0.75</priority>\n"
                f"  </url>"
            )
    if added:
        sm = sm.replace("</urlset>", "\n".join(added) + "\n</urlset>")
        SITEMAP_PATH.write_text(sm, encoding="utf-8")


def main() -> None:
    if not BLOG_CONTENT_DIR.exists():
        print("No content/blog directory found; nothing to sync.")
        return

    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    md_files = sorted(BLOG_CONTENT_DIR.glob("*.md"))
    posts: list[dict[str, str]] = []

    for md_path in md_files:
        slug = md_path.stem.lower()
        slug = re.sub(r"[^a-z0-9-]+", "-", slug).strip("-")
        meta, body = parse_frontmatter(md_path.read_text(encoding="utf-8"))
        out_html, post_info = build_post_html(template, slug, meta, body)
        (BLOG_OUT_DIR / f"{slug}.html").write_text(out_html, encoding="utf-8")
        posts.append(post_info)
        print(f"Built blog/{slug}.html")

    posts.sort(key=lambda p: p["iso_date"], reverse=True)

    if BLOG_INDEX_PATH.exists():
        idx_html = BLOG_INDEX_PATH.read_text(encoding="utf-8")
        cards_block = f"{CMS_START}\n" + "\n".join(build_card_html(p) for p in posts) + f"\n{CMS_END}"
        if CMS_START in idx_html and CMS_END in idx_html:
            idx_html = re.sub(
                re.escape(CMS_START) + r".*?" + re.escape(CMS_END),
                lambda _: cards_block,
                idx_html,
                count=1,
                flags=re.S,
            )
        else:
            idx_html = idx_html.replace(
                '<div class="row post-card-items">',
                f'<div class="row post-card-items">{cards_block}',
                1,
            )
        BLOG_INDEX_PATH.write_text(idx_html, encoding="utf-8")

    update_sitemap(posts)
    print(f"Synced {len(posts)} CMS blog post(s).")


if __name__ == "__main__":
    main()
