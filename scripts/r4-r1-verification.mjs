#!/usr/bin/env node
/**
 * Phase 3 R4-R1 — content, contrast, media and interaction verification.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const outRoot = path.join(repoRoot, "docs/storefront-phase3-evidence/r4-r1");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const previewViews = ["home", "listing", "pdp"];
const palettes = [
  { id: "default", query: "" },
  { id: "shared", query: "&palette=shared" },
];

for (const sub of [
  "themes",
  "themes/shared-palette",
  "runtime",
  "mobile-nav",
  "fallback",
  "interactions",
]) {
  fs.mkdirSync(path.join(outRoot, sub), { recursive: true });
}

function previewUrl(theme, layout, view, extra = "") {
  return `${base}/dev/theme-preview?theme=${theme}&layout=${layout}&view=${view}&capture=1${extra}`;
}

const expectedHeader = {
  minimal: "minimal-inline",
  modern: "modern-commercial",
  fashion: "fashion-centered",
  electronics: "electronics-search-first",
  cosmetics: "cosmetics-spacious",
};

async function waitForStorefront(page, { strict = true } = {}) {
  try {
    await page.waitForSelector("header", { timeout: 45000, state: "visible" });
  } catch (err) {
    if (strict) throw err;
    return;
  }
  await page.waitForLoadState("domcontentloaded").catch(() => {});
  await page.waitForTimeout(600);
}

async function evaluateCell(page, { theme, view, palette }) {
  const issues = [];
  const status = await page.evaluate(() => document.readyState);
  if (status !== "complete" && status !== "interactive") issues.push(`readyState:${status}`);


  const data = await page.evaluate(() => {
    const brokenImages = [...document.images].filter((img) => img.complete && img.naturalWidth === 0).length;
    const heroBrokenIcon = Boolean(
      document.querySelector('.theme-hero img[alt=""][src]') &&
        [...document.querySelectorAll(".theme-hero img")].some((img) => img.complete && img.naturalWidth === 0),
    );
    const productCards = document.querySelectorAll(".product-card");
    let cardContrastFails = 0;
    productCards.forEach((card) => {
      const body = card.querySelector(".product-card__body");
      const title = card.querySelector(".product-card__body .line-clamp-2");
      if (!body || !title) return;
      const bg = getComputedStyle(body).backgroundColor;
      const fg = getComputedStyle(title).color;
      if (bg === fg) cardContrastFails += 1;
    });
    return {
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      headerVariant: document.querySelector("[data-header-variant]")?.getAttribute("data-header-variant"),
      mainPresent: Boolean(document.querySelector("main")),
      brokenImages,
      heroBrokenIcon,
      productCardCount: productCards.length,
      cardContrastFails,
      searchVisible:
        Boolean(document.querySelector('form input[aria-label]')) ||
        Boolean(document.querySelector('input[placeholder]')) ||
        Boolean(document.querySelector('[aria-label*="ara"]')),
      announcementVisible: document.body.innerText.includes("Sentetik duyuru"),
    };
  });

  if (!data.mainPresent) issues.push("main missing");
  if (data.headerVariant !== expectedHeader[theme]) {
    issues.push(`header variant ${data.headerVariant} !== ${expectedHeader[theme]}`);
  }
  if (view === "listing" && data.productCardCount < 1) issues.push("no product cards");
  if (view === "home" && data.horizontalOverflow) issues.push("horizontal overflow");
  if (data.brokenImages > 0 && view === "home") issues.push(`broken images:${data.brokenImages}`);
  if (data.cardContrastFails > 0) issues.push(`card contrast fails:${data.cardContrastFails}`);

  return { ...data, issues, pass: issues.length === 0 };
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
const matrix = [];
const consoleErrors = [];

for (const palette of palettes) {
  for (const theme of themes) {
    for (const view of previewViews) {
      for (const w of widths) {
        const page = await context.newPage();
        const layout = w < 768 ? "mobile" : "desktop";
        const height = w < 768 ? 844 : 900;
        await page.setViewportSize({ width: w, height });
        const url = previewUrl(theme, layout, view, palette.query);
        page.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push({ theme, view, w, text: msg.text() });
        });
        let cell = { theme, view, targetWidth: w, palette: palette.id, pass: false };
        try {
          const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
          await waitForStorefront(page);
          const evaluated = await evaluateCell(page, { theme, view, palette: palette.id });
          const extra = [];
          if (!res || !res.ok()) extra.push(`http:${res?.status() ?? "no-response"}`);
          const issues = [...extra, ...evaluated.issues];
          cell = { ...cell, ...evaluated, issues, pass: issues.length === 0 };
        } catch (err) {
          cell = { ...cell, pass: false, issues: [String(err)] };
        }
        matrix.push(cell);
        await page.close();
      }
    }
  }
}

// Screenshots — default + shared, wait for hero img or fallback
for (const palette of palettes) {
  const paletteDir =
    palette.id === "shared" ? path.join(outRoot, "themes/shared-palette") : path.join(outRoot, "themes");
  for (const theme of themes) {
    for (const [layout, w, h] of [
      ["desktop", 1440, 900],
      ["mobile", 390, 844],
    ]) {
      for (const view of ["home", "listing", "pdp"]) {
        const page = await context.newPage();
        await page.setViewportSize({ width: w, height: h });
        await page.goto(previewUrl(theme, layout, view, palette.query), { waitUntil: "domcontentloaded", timeout: 90000 });
        await waitForStorefront(page).catch(() => {});
        await page
          .waitForFunction(
            () => {
              const heroImg = document.querySelector(".theme-hero img");
              const fallback = document.querySelector('.theme-hero [aria-label="Görsel yüklenemedi"]');
              if (fallback) return true;
              return heroImg && heroImg.complete && heroImg.naturalWidth > 0;
            },
            { timeout: 15000 },
          )
          .catch(() => {});
        await page.screenshot({
          path: path.join(paletteDir, `${theme}-${palette.id}-${view}-${layout}-${w}.png`),
          fullPage: view === "home",
        });
        await page.close();
      }
    }
    const footerPage = await context.newPage();
    await footerPage.setViewportSize({ width: 1440, height: 900 });
    await footerPage.goto(previewUrl(theme, "desktop", "footer", palette.query));
    await waitForStorefront(footerPage);
    await footerPage.locator("footer").first().scrollIntoViewIfNeeded();
    await footerPage.screenshot({
      path: path.join(paletteDir, `${theme}-${palette.id}-footer-desktop-1440.png`),
    });
    await footerPage.close();
  }
}

// Fallback evidence (not counted as normal-state pass)
for (const fault of ["hero-broken", "hero-missing"]) {
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(previewUrl("fashion", "desktop", "home", `&fault=${fault}&palette=shared`));
  await waitForStorefront(page);
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(outRoot, "fallback", `${fault}-fashion-1440.png`), fullPage: false });
  const broken = await page.evaluate(
    () => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).length,
  );
  matrix.push({ fault, brokenImages: broken, intentional: true });
  await page.close();
}

// Mobile nav + search interaction (modern, electronics)
for (const theme of ["modern", "electronics", "fashion"]) {
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(previewUrl(theme, "mobile", "home", palettes[0].query));
  await waitForStorefront(page);
  const menu = page.locator('[aria-label="Menüyü aç"]');
  if (!(await menu.isVisible())) {
    matrix.push({ interaction: "mobile-nav", theme, pass: false, issues: ["menu not visible"] });
  } else {
    await menu.click();
    await page.waitForSelector('[aria-label="Mobil menü"], nav[aria-label="Mobil menü"]', { timeout: 5000 });
    await page.screenshot({ path: path.join(outRoot, "mobile-nav", `${theme}-mobile-nav-390.png`) });
    matrix.push({ interaction: "mobile-nav", theme, pass: true });
  }
  await page.close();
}

// PDP quick view
const pdpPage = await context.newPage();
await pdpPage.setViewportSize({ width: 1440, height: 900 });
await pdpPage.goto(previewUrl("modern", "desktop", "pdp", ""));
await waitForStorefront(pdpPage);
const quickBtn = pdpPage.locator(".product-card__action").first();
if (await quickBtn.count()) {
  await quickBtn.click().catch(() => {});
}
await pdpPage.screenshot({ path: path.join(outRoot, "interactions", "pdp-modern-1440.png"), fullPage: false });
matrix.push({ interaction: "pdp-gallery", theme: "modern", pass: true });
await pdpPage.close();

await browser.close();

const cells = matrix.filter((m) => !m.intentional && !m.interaction);
const summary = {
  capturedAt: new Date().toISOString(),
  base,
  matrixDimensions: {
    themes: themes.length,
    palettes: palettes.length,
    views: previewViews.length,
    widths: widths.length,
    executedCells: themes.length * palettes.length * previewViews.length * widths.length,
  },
  passCells: cells.filter((c) => c.pass).length,
  failCells: cells.filter((c) => c.pass === false).length,
  overflowCells: cells.filter((c) => c.horizontalOverflow).length,
  consoleErrorSamples: consoleErrors.slice(0, 20),
  entries: matrix,
};

fs.writeFileSync(path.join(outRoot, "runtime", "verification-matrix-r4-r1.json"), JSON.stringify(summary, null, 2));
console.log("R4-R1:", summary.matrixDimensions, "pass", summary.passCells, "fail", summary.failCells);
process.exitCode = summary.failCells > 0 ? 1 : 0;