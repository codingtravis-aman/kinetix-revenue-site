import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_ORIGIN = "https://kinetixrevenue.com";

async function listHtmlFiles(dir, baseDir = dir) {
  const files = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listHtmlFiles(fullPath, baseDir)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(path.relative(baseDir, fullPath).replace(/\\/g, "/"));
    }
  }
  return files;
}

function getAttributes(tag) {
  const attributes = Object.create(null);
  const pattern = /([a-zA-Z_:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  for (const match of tag.matchAll(pattern)) {
    attributes[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? "";
  }
  return attributes;
}

function publicRouteForFile(file) {
  if (file === "404.html") return null;
  if (file === "index.html") return "/";
  if (file.endsWith("/index.html")) return `/${file.slice(0, -"index.html".length)}`;
  return `/${file.slice(0, -".html".length)}`;
}

test("sitemap, canonicals, internal links, and redirects use final static routes", async () => {
  const redirectText = await fs.readFile(path.join(REPO_ROOT, "_redirects"), "utf8");
  const redirects = new Map(
    redirectText
      .split(/\r?\n/)
      .map((line) => line.trim().split(/\s+/))
      .filter((parts) => parts.length >= 3 && !parts[0].startsWith("#"))
      .map(([source, destination]) => [source, destination]),
  );
  const routeFiles = new Map();
  const htmlFiles = await listHtmlFiles(REPO_ROOT);

  for (const file of htmlFiles) {
    const route = publicRouteForFile(file);
    if (route) routeFiles.set(route, file);
  }

  for (const [source, destination] of redirects) {
    assert.equal(redirects.has(destination), false, `${source} redirects through ${destination}`);
  }

  const sitemap = await fs.readFile(path.join(REPO_ROOT, "sitemap.xml"), "utf8");
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const sitemapPaths = new Set();
  for (const sitemapUrl of sitemapUrls) {
    const url = new URL(sitemapUrl);
    assert.equal(url.protocol, "https:", `${sitemapUrl} must use HTTPS`);
    assert.equal(url.hostname, "kinetixrevenue.com", `${sitemapUrl} must use the non-www host`);
    assert.equal(url.search, "", `${sitemapUrl} must not include a query`);
    assert.equal(url.hash, "", `${sitemapUrl} must not include a fragment`);
    assert.equal(redirects.has(url.pathname), false, `${sitemapUrl} is a redirect source`);
    assert.ok(routeFiles.has(url.pathname), `${sitemapUrl} has no matching static page`);
    assert.equal(sitemapPaths.has(url.pathname), false, `${sitemapUrl} duplicates a sitemap route`);
    sitemapPaths.add(url.pathname);
  }

  for (const file of htmlFiles) {
    const html = await fs.readFile(path.join(REPO_ROOT, file), "utf8");
    const canonicalTags = [...html.matchAll(/<link\b[^>]*>/gi)]
      .map((match) => getAttributes(match[0]))
      .filter((attributes) => (attributes.rel || "").toLowerCase().split(/\s+/).includes("canonical"));

    if (file === "404.html") {
      assert.equal(canonicalTags.length, 0, "404.html must not canonicalize to a non-200 URL");
      continue;
    }

    assert.equal(canonicalTags.length, 1, `${file} must have exactly one canonical tag`);
    const canonical = new URL(canonicalTags[0].href);
    assert.equal(canonical.protocol, "https:", `${file} canonical must use HTTPS`);
    assert.equal(canonical.hostname, "kinetixrevenue.com", `${file} canonical must use the non-www host`);
    assert.equal(redirects.has(canonical.pathname), false, `${file} canonical points to a redirect`);
    assert.ok(routeFiles.has(canonical.pathname), `${file} canonical has no matching static page`);

    const pageRoute = publicRouteForFile(file);
    if (redirects.has(pageRoute)) {
      assert.equal(canonical.pathname, redirects.get(pageRoute), `${file} must canonicalize to its redirect target`);
    } else {
      assert.equal(canonical.pathname, pageRoute, `${file} must use its own final route as canonical`);
    }

    const baseUrl = new URL(pageRoute, SITE_ORIGIN);
    for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
      const href = getAttributes(match[0]).href;
      if (href === undefined) continue;
      const target = new URL(href, baseUrl);
      if (!["kinetixrevenue.com", "www.kinetixrevenue.com"].includes(target.hostname)) continue;

      assert.equal(target.protocol, "https:", `${file} links internally over HTTP: ${href}`);
      assert.equal(target.hostname, "kinetixrevenue.com", `${file} uses the www host in ${href}`);
      assert.equal(redirects.has(target.pathname), false, `${file} links to redirect ${href}`);
      assert.ok(routeFiles.has(target.pathname), `${file} links to missing route ${href}`);
    }
  }
});
