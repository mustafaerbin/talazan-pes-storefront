#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getSourceRevision } from "./lib/source-revision.mjs";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(repoRoot, "docs/storefront-phase7-evidence/final/runtime");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

async function fetchText(pathname) {
  const res = await fetch(`${base}${pathname}`);
  return { status: res.status, text: await res.text(), headers: Object.fromEntries(res.headers) };
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const robots = await fetchText("/robots.txt");
  const sitemapIndex = await fetchText("/sitemap/0.xml");
  const robotsSitemapLines = (robots.text.match(/^Sitemap:.*$/gim) ?? []);
  const privatePaths = ["/giris", "/kayit", "/sepet", "/odeme", "/hesabim", "/favoriler", "/dev/phase6-preview"];
  const checks = {
    robotsDisallowsDev: /Disallow:.*\/dev/.test(robots.text),
    robotsDisallowsAccount: /Disallow:.*\/hesabim/.test(robots.text),
    partitionedSitemapReachable: sitemapIndex.status === 200,
    sitemapHasUrlset: sitemapIndex.text.includes("<urlset") || sitemapIndex.text.includes("<sitemapindex"),
    robotsListsPartitionedSitemaps: robotsSitemapLines.some((l) => l.includes("/sitemap/0.xml")),
    privateNotInSitemap: privatePaths.every((p) => !sitemapIndex.text.includes(`${p}</loc>`) && !sitemapIndex.text.includes(`${p}<`)),
  };
  const samplePages = ["/", "/hakkimizda", "/iletisim", "/sss", "/blog"];
  const metadata = [];
  for (const p of samplePages) {
    const { status, text } = await fetchText(p);
    const title = text.match(/<title>([^<]*)<\/title>/i)?.[1] ?? null;
    const desc = text.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i)?.[1] ?? null;
    const canonical = text.match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i)?.[1] ?? null;
    metadata.push({ path: p, status, title, description: desc, canonical });
  }
  const summary = {
    capturedAt: new Date().toISOString(),
    sourceRevision: getSourceRevision(repoRoot),
    checks,
    metadataSample: metadata,
    sitemapNote:
      "Partitioned product sitemaps via generateSitemaps; truncation flagged in planProductSitemapSlugs when page budget exceeded.",
  };
  fs.writeFileSync(path.join(outDir, "seo-verification.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(checks, null, 2));
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});