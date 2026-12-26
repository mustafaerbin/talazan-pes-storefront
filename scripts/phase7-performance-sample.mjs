#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getSourceRevision } from "./lib/source-revision.mjs";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(repoRoot, "docs/storefront-phase7-evidence/final/runtime");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

const PAGES = [
  { id: "home", path: "/" },
  { id: "catalog", path: "/ara" },
  { id: "cart", path: "/sepet" },
  { id: "checkout", path: "/odeme" },
  { id: "account", path: "/hesabim" },
  { id: "blog", path: "/blog" },
];

const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 900 },
];

async function measure(page, url) {
  const nav = await page.goto(url, { waitUntil: "load", timeout: 120000 });
  const timing = await page.evaluate(() => {
    const nav = performance.getEntriesByType("navigation")[0];
    return nav
      ? {
          domContentLoaded: nav.domContentLoadedEventEnd,
          loadEventEnd: nav.loadEventEnd,
          transferSize: nav.transferSize,
        }
      : null;
  });
  let cls = null;
  try {
    cls = await page.evaluate(() => {
      return new Promise((resolve) => {
        let value = 0;
        const obs = new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) value += e.value;
          }
        });
        obs.observe({ type: "layout-shift", buffered: true });
        setTimeout(() => {
          obs.disconnect();
          resolve(value);
        }, 2500);
      });
    });
  } catch {
    cls = "NOT_MEASURED";
  }
  return {
    status: nav?.status() ?? null,
    timing,
    clsSample: cls,
    note: "Local dev measurement — not production Core Web Vitals.",
  };
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = [];
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const p of PAGES) {
      results.push({ viewport: vp.name, page: p.id, ...(await measure(page, `${base}${p.path}`)) });
    }
    await page.close();
  }
  await browser.close();
  const summary = {
    capturedAt: new Date().toISOString(),
    sourceRevision: getSourceRevision(repoRoot),
    environment: "next dev / localhost:23000",
    results,
  };
  fs.writeFileSync(path.join(outDir, "performance-sample.json"), JSON.stringify(summary, null, 2));
  console.log("wrote performance-sample.json", results.length);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});