#!/usr/bin/env node
/**
 * Phase 3 R4 — multi-theme structural verification, responsive matrix, visual evidence.
 * Requires: dev storefront (:23000), Google Chrome channel.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const outRoot = path.join(repoRoot, "docs/storefront-phase3-evidence/r4");
const runtimeRoot = path.join(outRoot, "runtime");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const previewViews = ["home", "listing", "pdp"];
const palettes = [
  { id: "default", query: "" },
  { id: "shared", query: "&palette=shared" },
];

for (const sub of ["themes", "themes/shared-palette", "responsive", "runtime", "real-store", "mobile-nav"]) {
  fs.mkdirSync(path.join(outRoot, sub), { recursive: true });
}

function previewUrl(theme, layout, view, paletteQuery, capture = true) {
  const cap = capture ? "&capture=1" : "";
  return `${base}/dev/theme-preview?theme=${theme}&layout=${layout}&view=${view}${cap}${paletteQuery}`;
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
const matrix = [];

async function waitForStorefront(page) {
  await page.waitForSelector("header", { timeout: 30000 }).catch(() => {});
  await page.waitForSelector("img", { timeout: 20000 }).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(800);
}

// --- Multi-theme responsive matrix (synthetic preview, default palette) ---
for (const theme of themes) {
  for (const view of previewViews) {
    for (const w of widths) {
      const page = await context.newPage();
      const layout = w < 768 ? "mobile" : "desktop";
      const height = w < 768 ? 844 : 900;
      await page.setViewportSize({ width: w, height });
      const url = previewUrl(theme, layout, view, "");
      try {
        await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
        await waitForStorefront(page);
        const metrics = await page.evaluate(() => ({
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          headerVariant: document.querySelector("[data-header-variant]")?.getAttribute("data-header-variant"),
        }));
        matrix.push({ theme, view, targetWidth: w, palette: "default", ...metrics });
      } catch (err) {
        matrix.push({ theme, view, targetWidth: w, palette: "default", error: String(err) });
      }
      await page.close();
    }
  }
}

const matrixCells = themes.length * previewViews.length * widths.length;

// --- Theme comparison screenshots (desktop + mobile, default + shared palette) ---
for (const palette of palettes) {
  const paletteDir = palette.id === "shared" ? path.join(outRoot, "themes/shared-palette") : path.join(outRoot, "themes");
  for (const theme of themes) {
    for (const [layout, w, h] of [
      ["desktop", 1440, 900],
      ["mobile", 390, 844],
    ]) {
      for (const [view, fullPage] of [
        ["home", true],
        ["listing", false],
        ["pdp", false],
      ]) {
        const page = await context.newPage();
        await page.setViewportSize({ width: w, height: h });
        await page.goto(previewUrl(theme, layout, view, palette.query), { waitUntil: "domcontentloaded", timeout: 90000 });
        await waitForStorefront(page);
        const name = `${theme}-${palette.id}-${view}-${layout}-${w}.png`;
        await page.screenshot({ path: path.join(paletteDir, name), fullPage });
        await page.close();
      }
    }
    // Footer focus (desktop)
    const footerPage = await context.newPage();
    await footerPage.setViewportSize({ width: 1440, height: 900 });
    await footerPage.goto(previewUrl(theme, "desktop", "footer", palette.query), { waitUntil: "domcontentloaded", timeout: 90000 });
    await waitForStorefront(footerPage);
    await footerPage.locator("footer").first().scrollIntoViewIfNeeded().catch(() => {});
    await footerPage.screenshot({
      path: path.join(paletteDir, `${theme}-${palette.id}-footer-desktop-1440.png`),
      fullPage: false,
    });
    await footerPage.close();
  }
}

// --- Mobile navigation ---
for (const theme of themes) {
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(previewUrl(theme, "mobile", "home", ""), { waitUntil: "domcontentloaded", timeout: 90000 });
  await waitForStorefront(page);
  const menuButton = page.locator('[aria-label="Menüyü aç"]').first();
  if (await menuButton.isVisible().catch(() => false)) {
    await menuButton.click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(outRoot, "mobile-nav", `${theme}-mobile-nav-390.png`), fullPage: false });
  } else {
    matrix.push({ theme, mobileNav: "menu button not found" });
  }
  await page.close();
}

// --- Real merchant evidence (read-only routes, active store theme unchanged) ---
const realRoutes = ["/", "/ara", "/urun/49217"];
for (const w of [390, 1440]) {
  const page = await context.newPage();
  await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
  for (const route of realRoutes) {
    try {
      await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 90000 });
      await waitForStorefront(page);
      const slug = `merchant${route === "/" ? "-home" : route.replace(/\//g, "-")}-${w}.png`;
      await page.screenshot({ path: path.join(outRoot, "real-store", slug), fullPage: route === "/" });
    } catch (err) {
      matrix.push({ realStore: route, width: w, error: String(err) });
    }
  }
  await page.close();
}

await browser.close();

const summary = {
  capturedAt: new Date().toISOString(),
  base,
  matrixDimensions: {
    themes: themes.length,
    previewViews: previewViews.length,
    viewportWidths: widths.length,
    executedCells: matrixCells,
    paletteComparisons: palettes.length,
  },
  overflowCount: matrix.filter((m) => m.horizontalOverflow).length,
  errorCells: matrix.filter((m) => m.error).length,
  headerVariantsObserved: [...new Set(matrix.map((m) => m.headerVariant).filter(Boolean))],
  entries: matrix,
};

fs.writeFileSync(path.join(runtimeRoot, "responsive-matrix-r4.json"), JSON.stringify(summary, null, 2));
console.log("R4 verification complete:", summary.matrixDimensions, "overflow:", summary.overflowCount);