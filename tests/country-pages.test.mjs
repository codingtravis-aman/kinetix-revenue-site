import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const COUNTRY_PAGES = [
  {
    file: "manufacturer-seo-usa.html",
    slug: "manufacturer-seo-usa",
    canonical: "https://kinetixrevenue.com/manufacturer-seo-usa",
    hreflang: "en-US",
    expectedCities: ["Houston", "Chicago", "Detroit"],
  },
  {
    file: "manufacturer-seo-uk.html",
    slug: "manufacturer-seo-uk",
    canonical: "https://kinetixrevenue.com/manufacturer-seo-uk",
    hreflang: "en-GB",
    expectedCities: ["Birmingham", "Manchester", "Sheffield"],
  },
  {
    file: "manufacturer-seo-uae.html",
    slug: "manufacturer-seo-uae",
    canonical: "https://kinetixrevenue.com/manufacturer-seo-uae",
    hreflang: "en-AE",
    expectedCities: ["Dubai", "Abu Dhabi", "Sharjah", "Jebel Ali"],
  },
  {
    file: "manufacturer-seo-india.html",
    slug: "manufacturer-seo-india",
    canonical: "https://kinetixrevenue.com/manufacturer-seo-india",
    hreflang: "en-IN",
    expectedCities: ["Mumbai", "Gurugram", "Noida", "Ahmedabad", "Ludhiana"],
  },
];

const EXISTING_INDIA_CITY_PAGES = [
  "seo-for-manufacturers-delhi.html",
  "seo-for-manufacturers-faridabad.html",
  "seo-for-manufacturers-kharkhoda.html",
  "seo-for-manufacturers-meerut.html",
  "seo-for-manufacturers-pune.html",
];

const BANNED_AI_WORDS = [
  "delve",
  "unlock",
  "elevate",
  "supercharge",
  "game-changer",
  "seamless",
  "holistic",
  "synergy",
  "tapestry",
  "leverage",
  "unleash",
  "skyrocket",
  "realm",
  "ever-evolving",
  "cutting-edge",
  "revolutionize",
  "empower",
  "bespoke",
];

const BANNED_OPENERS = [
  "in today's fast-paced digital landscape",
  "are you ready to take your business to the next level",
  "in this article, we will explore",
  "look no further",
];

async function listHtmlFilesRecursive(dirPath, baseDir = dirPath) {
  const results = [];
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "pseo" || entry.name === "scripts") {
      continue;
    }
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listHtmlFilesRecursive(fullPath, baseDir)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(path.relative(baseDir, fullPath).replace(/\\/g, "/"));
    }
  }
  return results;
}

function stripNonVisibleTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
}

function htmlToPlainText(html) {
  return stripNonVisibleTags(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function extractMainHtml(html) {
  const match = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  return match ? match[1] : html;
}

function parseAttributes(tagStr) {
  const attrs = Object.create(null);
  const attrRe = /([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let m;
  while ((m = attrRe.exec(tagStr)) !== null) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return attrs;
}

function extractTags(html, tagName) {
  const re = new RegExp(`<${tagName}\\b([^>]*)>`, "gi");
  const tags = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    tags.push(parseAttributes(m[1]));
  }
  return tags;
}

function extractHeadings(html) {
  const visible = stripNonVisibleTags(html);
  const re = /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  const headings = [];
  let m;
  while ((m = re.exec(visible)) !== null) {
    headings.push({
      level: Number(m[1].slice(1)),
      text: htmlToPlainText(m[2]),
    });
  }
  return headings;
}

function extractJsonLdBlocks(html) {
  const re = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    blocks.push(JSON.parse(m[1].trim()));
  }
  return blocks;
}

function walkJsonObjects(node, visitor) {
  if (Array.isArray(node)) {
    for (const item of node) walkJsonObjects(item, visitor);
  } else if (node && typeof node === "object") {
    visitor(node);
    for (const val of Object.values(node)) walkJsonObjects(val, visitor);
  }
}

function tokenizeWords(text) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4),
  );
}

function jaccardSimilarity(setA, setB) {
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

test("Scope guard: ONLY the 4 missing country pages exist, no 200 city pages created, and existing 5 city pages preserved", async () => {
  const allHtmlFiles = await listHtmlFilesRecursive(REPO_ROOT);

  const manufacturerCountryFiles = allHtmlFiles
    .filter((f) => path.basename(f).startsWith("manufacturer-seo-"))
    .sort();
  assert.deepEqual(
    manufacturerCountryFiles,
    COUNTRY_PAGES.map((p) => p.file).sort(),
    "Exactly the 4 manufacturer-seo-*.html country pages must exist",
  );

  const cityManufacturerFiles = allHtmlFiles
    .filter((f) => path.basename(f).startsWith("seo-for-manufacturers-"))
    .sort();
  assert.deepEqual(
    cityManufacturerFiles,
    EXISTING_INDIA_CITY_PAGES.slice().sort(),
    "Existing 5 seo-for-manufacturers-*.html pages must remain exact (no 200 city pages created)",
  );
});

test("Each of the 4 country pages satisfies HTML, heading hierarchy, canonical, clean links, hreflang, JSON-LD, assets, and Copywriter.md rules", async (t) => {
  const mainTexts = new Map();
  const titles = new Set();
  const descriptions = new Set();
  const h1Texts = new Set();

  for (const page of COUNTRY_PAGES) {
    await t.test(page.file, async () => {
      const filePath = path.join(REPO_ROOT, page.file);
      const html = await fs.readFile(filePath, "utf8");

      // Basic valid HTML structure
      assert.match(html, /<!DOCTYPE html>/i);
      assert.match(html, /<html\b[^>]*>/i);
      assert.match(html, /<head\b[^>]*>[\s\S]*<\/head>/i);
      assert.match(html, /<body\b[^>]*>[\s\S]*<\/body>/i);
      assert.match(html, /<\/html>\s*$/i);

      // Single <h1> and sequential headings
      const headings = extractHeadings(html);
      const h1s = headings.filter((h) => h.level === 1);
      assert.equal(h1s.length, 1, `${page.file} must have exactly one <h1>`);
      assert.ok(h1s[0].text.length > 10);
      h1Texts.add(h1s[0].text);

      for (let i = 1; i < headings.length; i++) {
        const prev = headings[i - 1].level;
        const curr = headings[i].level;
        assert.ok(
          curr <= prev + 1,
          `${page.file} skips heading level from h${prev} ("${headings[i - 1].text}") to h${curr} ("${headings[i].text}")`,
        );
      }

      // Title & meta description uniqueness
      const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
      assert.ok(titleMatch, `${page.file} must have a <title>`);
      titles.add(titleMatch[1].trim());

      const metaTags = extractTags(html, "meta");
      const descTag = metaTags.find((m) => (m.name || "").toLowerCase() === "description");
      assert.ok(descTag?.content, `${page.file} must have meta description`);
      descriptions.add(descTag.content.trim());

      const ogUrl = metaTags.find((m) => (m.property || "").toLowerCase() === "og:url");
      assert.equal(ogUrl?.content, page.canonical);

      // Canonical & reciprocal hreflang (no x-default)
      const linkTags = extractTags(html, "link");
      const canonicalLinks = linkTags.filter((l) => (l.rel || "").toLowerCase() === "canonical");
      assert.equal(canonicalLinks.length, 1, `${page.file} must have exactly one canonical link`);
      assert.equal(canonicalLinks[0].href, page.canonical);
      assert.ok(!canonicalLinks[0].href.endsWith(".html"));

      const hreflangLinks = linkTags.filter(
        (l) => (l.rel || "").toLowerCase() === "alternate" && l.hreflang,
      );
      assert.equal(
        hreflangLinks.some((l) => l.hreflang.toLowerCase() === "x-default"),
        false,
        `${page.file} must not include x-default hreflang`,
      );
      const hreflangMap = new Map(hreflangLinks.map((l) => [l.hreflang, l.href]));
      assert.equal(hreflangMap.size, COUNTRY_PAGES.length);
      for (const expected of COUNTRY_PAGES) {
        assert.equal(
          hreflangMap.get(expected.hreflang),
          expected.canonical,
          `${page.file} missing reciprocal hreflang ${expected.hreflang} -> ${expected.canonical}`,
        );
      }

      // Zero internal .html links
      const anchorTags = extractTags(html, "a");
      for (const a of anchorTags) {
        const href = (a.href || "").trim();
        if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) {
          continue;
        }
        const isInternal =
          href.startsWith("/") ||
          href.startsWith("./") ||
          href.startsWith("../") ||
          href.startsWith("https://kinetixrevenue.com") ||
          href.startsWith("http://kinetixrevenue.com");
        if (isInternal) {
          assert.equal(
            /\.html(?:[?#]|$)/i.test(href),
            false,
            `${page.file} contains internal .html link: ${href}`,
          );
        }
      }

      // Valid @graph JSON-LD with no Offer price and no Review / AggregateRating
      const jsonLdBlocks = extractJsonLdBlocks(html);
      assert.ok(jsonLdBlocks.length >= 1, `${page.file} must contain JSON-LD`);
      const graphBlock = jsonLdBlocks.find((b) => Array.isArray(b["@graph"]));
      assert.ok(graphBlock, `${page.file} JSON-LD must use @graph`);

      const types = new Set();
      walkJsonObjects(graphBlock, (obj) => {
        if (typeof obj["@type"] === "string") {
          types.add(obj["@type"]);
        } else if (Array.isArray(obj["@type"])) {
          obj["@type"].forEach((tName) => types.add(tName));
        }
        assert.equal("price" in obj, false, `${page.file} JSON-LD must not include price`);
        assert.equal("priceCurrency" in obj, false, `${page.file} JSON-LD must not include priceCurrency`);
        assert.equal("priceRange" in obj, false, `${page.file} JSON-LD must not include priceRange`);
        assert.equal("offers" in obj, false, `${page.file} JSON-LD must not include offers`);
      });

      for (const requiredType of ["WebPage", "BreadcrumbList", "Service", "FAQPage", "Organization"]) {
        assert.ok(types.has(requiredType), `${page.file} JSON-LD missing @type ${requiredType}`);
      }
      for (const forbiddenType of ["Offer", "Review", "AggregateRating"]) {
        assert.equal(types.has(forbiddenType), false, `${page.file} JSON-LD must not include ${forbiddenType}`);
      }

      // All local ./assets/... references exist on disk
      const assetRefs = new Set();
      const assetAttrRe = /\b(?:src|href)\s*=\s*["'](\.?\/assets\/[^"']+)["']/gi;
      let assetMatch;
      while ((assetMatch = assetAttrRe.exec(html)) !== null) {
        assetRefs.add(assetMatch[1]);
      }
      assert.ok(assetRefs.size >= 3, `${page.file} expected local ./assets references`);
      for (const ref of assetRefs) {
        const cleanRel = ref.replace(/^\.?\//, "").split(/[?#]/)[0];
        const diskPath = path.join(REPO_ROOT, cleanRel);
        try {
          await fs.access(diskPath);
        } catch {
          assert.fail(`${page.file} references missing local asset: ${ref}`);
        }
      }

      // Copywriter.md compliance: banned AI words, banned openers, unsolicited pricing
      const mainHtml = extractMainHtml(html);
      const mainText = htmlToPlainText(mainHtml);
      const fullVisibleText = `${titleMatch[1]} ${descTag.content} ${htmlToPlainText(html)}`;
      const lowerFullText = fullVisibleText.toLowerCase();

      for (const word of BANNED_AI_WORDS) {
        const wordRe = new RegExp(`\\b${word.replace("-", "[-\\s]?")}\\b`, "i");
        assert.equal(
          wordRe.test(fullVisibleText),
          false,
          `${page.file} contains banned Copywriter.md word "${word}"`,
        );
      }
      for (const opener of BANNED_OPENERS) {
        assert.equal(
          lowerFullText.includes(opener),
          false,
          `${page.file} contains banned Copywriter.md opener "${opener}"`,
        );
      }

      // Zero unsolicited pricing patterns in visible copy or JSON-LD text
      const pricingSurface = `${mainText} ${JSON.stringify(graphBlock)}`;
      assert.equal(
        /(?:\$\s*\d|£\s*\d|\bAED\b|\bINR\b|₹|\/mo\b|\/month\b)/i.test(pricingSurface),
        false,
        `${page.file} must not contain unsolicited pricing`,
      );

      // Regional city coverage check
      for (const city of page.expectedCities) {
        assert.ok(
          mainText.includes(city),
          `${page.file} should reference regional manufacturing hub "${city}"`,
        );
      }

      // India page must link cleanly to all 5 existing India city pages
      if (page.slug === "manufacturer-seo-india") {
        for (const cityFile of EXISTING_INDIA_CITY_PAGES) {
          const cleanSlug = `/${cityFile.replace(/\.html$/, "")}`;
          assert.ok(
            html.includes(`href="${cleanSlug}"`) || html.includes(`href='${cleanSlug}'`),
            `manufacturer-seo-india.html must link cleanly to ${cleanSlug}`,
          );
        }
      }

      mainTexts.set(page.slug, tokenizeWords(mainText));
    });
  }

  assert.equal(titles.size, COUNTRY_PAGES.length, "Each country page must have a unique <title>");
  assert.equal(descriptions.size, COUNTRY_PAGES.length, "Each country page must have a unique meta description");
  assert.equal(h1Texts.size, COUNTRY_PAGES.length, "Each country page must have a unique <h1>");

  // Pairwise uniqueness of main body copy across the 4 pages
  const slugs = Array.from(mainTexts.keys());
  for (let i = 0; i < slugs.length; i++) {
    for (let j = i + 1; j < slugs.length; j++) {
      const sim = jaccardSimilarity(mainTexts.get(slugs[i]), mainTexts.get(slugs[j]));
      assert.ok(
        sim < 0.7,
        `${slugs[i]} and ${slugs[j]} main copy too similar (Jaccard=${sim.toFixed(2)})`,
      );
    }
  }
});

test("Discovery files: sitemap.xml and llms.txt include all 4 clean extensionless country URLs", async () => {
  const sitemap = await fs.readFile(path.join(REPO_ROOT, "sitemap.xml"), "utf8");
  const llmsTxt = await fs.readFile(path.join(REPO_ROOT, "llms.txt"), "utf8");

  for (const page of COUNTRY_PAGES) {
    assert.ok(
      sitemap.includes(`<loc>${page.canonical}</loc>`),
      `sitemap.xml must include <loc>${page.canonical}</loc>`,
    );
    assert.equal(
      sitemap.includes(`${page.canonical}.html`),
      false,
      `sitemap.xml must not include .html for ${page.slug}`,
    );

    assert.ok(
      llmsTxt.includes(page.canonical),
      `llms.txt must include ${page.canonical}`,
    );
    assert.equal(
      llmsTxt.includes(`${page.canonical}.html`),
      false,
      `llms.txt must not include .html for ${page.slug}`,
    );
  }
});
