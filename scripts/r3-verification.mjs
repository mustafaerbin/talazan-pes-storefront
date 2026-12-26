#!/usr/bin/env node
/**
 * Phase 3 R3 — responsive matrix + theme capture + runtime notes.
 * Requires: local storefront (default :23000), Google Chrome channel.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const phase = process.env.R3_PHASE === "baseline" ? "baseline" : "after";
const outRoot = path.join(repoRoot, "docs/storefront-phase3-evidence/r3", phase);
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const shopRoutes = ["/", "/ara", "/kategori/ayakkab", "/urun/49217", "/sepet"];
const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];

fs.mkdirSync(path.join(outRoot, "responsive"), { recursive: true });
fs.mkdirSync(path.join(outRoot, "real-store"), { recursive: true });
fs.mkdirSync(path.join(outRoot, "themes"), { recursive: true });
fs.mkdirSync(path.join(repoRoot, "docs/storefront-phase3-evidence/r3/runtime"), { recursive: true });

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
const matrix = [];
const consoleErrors = [];
const failedReqs = [];

for (const w of widths) {
  const page = await context.newPage();
  await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push({ w, text: m.text() });
  });
  page.on("requestfailed", (r) => {
    failedReqs.push({ w, url: r.url(), err: r.failure()?.errorText });
  });

  for (const route of shopRoutes) {
    consoleErrors.length = 0;
    failedReqs.length = 0;
    try {
      await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 90000 });
      await page.waitForSelector("main, [role=main], body", { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1200);
      const metrics = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      }));
      matrix.push({
        route,
        targetWidth: w,
        ...metrics,
        consoleErrors: consoleErrors.slice(0, 3),
        failedRequests: failedReqs.filter((f) => !f.url.includes("_next")).slice(0, 2),
      });
      if (phase === "after" && [320, 390, 1440].includes(w) && ["/", "/urun/49217"].includes(route)) {
        const slug = `${route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "_")}-${w}.png`;
        await page.screenshot({
          path: path.join(outRoot, "real-store", slug),
          fullPage: false,
        });
      }
    } catch (err) {
      matrix.push({ route, targetWidth: w, error: String(err) });
    }
  }
  await page.close();
}

for (const theme of themes) {
  for (const [layout, w, h] of [
    ["desktop", 1440, 900],
    ["mobile", 390, 844],
  ]) {
    const page = await context.newPage();
    await page.setViewportSize({ width: w, height: h });
    const url = `${base}/dev/theme-preview?theme=${theme}&layout=${layout}`;
    await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: path.join(outRoot, "themes", `${theme}-${layout}-${w}.png`),
      fullPage: false,
    });
    if (phase === "after") {
      const heroContrast = await page.evaluate(() => {
        const hero = document.querySelector(".theme-hero");
        if (!hero) return null;
        const cs = getComputedStyle(hero);
        return { bg: cs.backgroundColor, color: cs.color };
      });
      matrix.push({ themePreview: theme, layout, heroContrast });
    }
    await page.close();
  }
}

await browser.close();

const runtimePath = path.join(repoRoot, "docs/storefront-phase3-evidence/r3/runtime", `responsive-matrix-${phase}.json`);
fs.writeFileSync(
  runtimePath,
  JSON.stringify(
    {
      capturedAt: new Date().toISOString(),
      phase,
      base,
      overflowCount: matrix.filter((m) => m.horizontalOverflow).length,
      errorCells: matrix.filter((m) => m.error).length,
      entries: matrix,
    },
    null,
    2,
  ),
);
console.log(`R3 ${phase}: matrix written`, runtimePath);