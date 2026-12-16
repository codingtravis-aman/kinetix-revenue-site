#!/usr/bin/env python3
"""Sync Decap CMS JSON content (content/pages/*.json) into static HTML files.

Surgically updates only elements/attributes marked with `data-cms*` hooks so that
all CSS classes, <head> metadata, Schema JSON-LD, and GTM-NN5T6KTK remain intact.
Zero external dependencies (Python 3.8+ standard library only).
"""

from __future__ import annotations

import argparse
import html
import json
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT / "content" / "pages"

PAGE_MAP: dict[str, str] = {
    "home": "index.html",
    "work": "work/index.html",
    "about": "about.html",
    "ai-website-audit": "ai-website-audit.html",
    "contact": "contact.html",
    "service-performance-marketing": "services/performance-marketing.html",
    "service-analytics-tracking": "services/analytics-tracking.html",
    "service-next-gen-search": "services/next-gen-search.html",
    "service-ai-automation": "services/ai-automation.html",
    "service-web-funnel-development": "services/web-funnel-development.html",
}

VOID_ELEMENTS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}


def flatten_json(obj: object, prefix: str = "") -> dict[str, str]:
    """Flatten nested dicts and lists into dot-separated string keys."""
    flat: dict[str, str] = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            key = f"{prefix}.{k}" if prefix else str(k)
            if isinstance(v, (dict, list)):
                flat.update(flatten_json(v, key))
            elif v is not None:
                flat[key] = str(v)
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            key = f"{prefix}.{idx}" if prefix else str(idx)
            if isinstance(item, (dict, list)):
                flat.update(flatten_json(item, key))
            elif item is not None:
                flat[key] = str(item)
    return flat


def resolve_asset_path(raw_path: str, html_rel_path: str) -> str:
    """Normalize an asset path relative to the target HTML file."""
    cleaned = raw_path.strip()
    if not cleaned or cleaned.startswith(("http://", "https://", "data:", "#")):
        return cleaned
    cleaned = cleaned.lstrip("/")
    while cleaned.startswith("./") or cleaned.startswith("../"):
        cleaned = cleaned[2:] if cleaned.startswith("./") else cleaned[3:]
    depth = len(Path(html_rel_path).parent.parts)
    prefix = "../" * depth if depth > 0 else "./"
    return f"{prefix}{cleaned}"


def set_tag_attribute(tag_text: str, attr_name: str, new_value: str) -> str:
    """Replace or insert an attribute value inside a single opening HTML tag."""
    escaped = html.escape(new_value, quote=True)
    pattern = re.compile(rf'(\b{re.escape(attr_name)}\s*=\s*)(["\'])(.*?)\2', re.DOTALL)
    if pattern.search(tag_text):
        return pattern.sub(lambda m: f'{m.group(1)}"{escaped}"', tag_text, count=1)
    if tag_text.endswith("/>"):
        return f'{tag_text[:-2]} {attr_name}="{escaped}"/>'
    return f'{tag_text[:-1]} {attr_name}="{escaped}">'


class CmsSpanCollector(HTMLParser):
    """Collect exact character spans for elements with `data-cms*` attributes."""

    def __init__(self, source: str) -> None:
        super().__init__(convert_charrefs=False)
        self.source = source
        self.line_offsets = self._compute_line_offsets(source)
        self.open_stack: list[dict] = []
        self.attr_edits: list[tuple[int, int, dict[str, str]]] = []
        self.content_edits: list[tuple[int, int, str, bool]] = []

    @staticmethod
    def _compute_line_offsets(text: str) -> list[int]:
        offsets = [0]
        for idx, ch in enumerate(text):
            if ch == "\n":
                offsets.append(idx + 1)
        return offsets

    def _abs_offset(self, pos: tuple[int, int]) -> int:
        lineno, col = pos
        return self.line_offsets[lineno - 1] + col

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        start = self._abs_offset(self.getpos())
        raw_tag = self.get_starttag_text() or ""
        end = start + len(raw_tag)
        attr_dict = {k: (v or "") for k, v in attrs}

        if any(k in attr_dict for k in ("data-cms-href", "data-cms-src", "data-cms-alt")):
            self.attr_edits.append((start, end, attr_dict))

        if tag.lower() not in VOID_ELEMENTS:
            self.open_stack.append({
                "tag": tag.lower(),
                "inner_start": end,
                "cms_key": attr_dict.get("data-cms"),
                "is_html": attr_dict.get("data-cms-html") == "true",
            })

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        start = self._abs_offset(self.getpos())
        raw_tag = self.get_starttag_text() or ""
        end = start + len(raw_tag)
        attr_dict = {k: (v or "") for k, v in attrs}
        if any(k in attr_dict for k in ("data-cms-href", "data-cms-src", "data-cms-alt")):
            self.attr_edits.append((start, end, attr_dict))

    def handle_endtag(self, tag: str) -> None:
        end_pos = self._abs_offset(self.getpos())
        t = tag.lower()
        for i in range(len(self.open_stack) - 1, -1, -1):
            if self.open_stack[i]["tag"] == t:
                entry = self.open_stack.pop(i)
                if entry["cms_key"]:
                    self.content_edits.append((
                        entry["inner_start"],
                        end_pos,
                        entry["cms_key"],
                        entry["is_html"],
                    ))
                break


def sync_page(slug: str, rel_html: str, dry_run: bool = False) -> bool:
    json_path = CONTENT_DIR / f"{slug}.json"
    html_path = ROOT / rel_html
    if not json_path.exists() or not html_path.exists():
        return False

    data = flatten_json(json.loads(json_path.read_text(encoding="utf-8")))
    original_html = html_path.read_text(encoding="utf-8")

    collector = CmsSpanCollector(original_html)
    collector.feed(original_html)
    collector.close()

    # Build non-overlapping (start, end, replacement) patches
    patches: list[tuple[int, int, str]] = []

    for start, end, attrs in collector.attr_edits:
        tag_text = original_html[start:end]
        updated = tag_text
        if "data-cms-href" in attrs and attrs["data-cms-href"] in data:
            updated = set_tag_attribute(updated, "href", data[attrs["data-cms-href"]])
        if "data-cms-src" in attrs and attrs["data-cms-src"] in data:
            target_attr = attrs.get("data-cms-attr") or "src"
            resolved = resolve_asset_path(data[attrs["data-cms-src"]], rel_html)
            updated = set_tag_attribute(updated, target_attr, resolved)
        if "data-cms-alt" in attrs and attrs["data-cms-alt"] in data:
            updated = set_tag_attribute(updated, "alt", data[attrs["data-cms-alt"]])
        if updated != tag_text:
            patches.append((start, end, updated))

    for inner_start, inner_end, key, is_html in collector.content_edits:
        if key not in data:
            continue
        new_inner = data[key] if is_html else html.escape(data[key], quote=False)
        if original_html[inner_start:inner_end] != new_inner:
            patches.append((inner_start, inner_end, new_inner))

    if not patches:
        return False

    # Apply patches in reverse offset order
    patches.sort(key=lambda item: item[0], reverse=True)
    result = original_html
    for start, end, repl in patches:
        result = result[:start] + repl + result[end:]

    if result == original_html:
        return False

    if not dry_run:
        html_path.write_text(result, encoding="utf-8")
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync content/pages/*.json into static HTML files.")
    parser.add_argument("--check", action="store_true", help="Report changes without writing files.")
    args = parser.parse_args()

    changed = []
    for slug, rel_html in PAGE_MAP.items():
        if sync_page(slug, rel_html, dry_run=args.check):
            changed.append(rel_html)

    if args.check:
        if changed:
            print("Out of sync:", ", ".join(changed))
            return 1
        print("All 10 CMS-managed pages are in sync.")
        return 0

    if changed:
        print(f"Synced {len(changed)} page(s): {', '.join(changed)}")
    else:
        print("All 10 CMS-managed pages are already up to date.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
