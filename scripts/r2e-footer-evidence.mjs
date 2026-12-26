#!/usr/bin/env node
/**
 * R2-E footer contrast evidence. Requires devDependency playwright-core + system Google Chrome.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const realDir = path.join(__dirname, "../docs/storefront-phase3-evidence/r2/real-store");
const themeDir = path.join(__dirname, "../docs/storefront-phase3-evidence/r2/themes");
const runtimeDir = path.join(__dirname, "../docs/storefront-phase3-evidence/r2/runtime");
for (const d of [realDir, themeDir, runtimeDir]) fs.mkdirSync(d, { recursive: true });

function parseRgb(rgb) {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function luminance([r, g, b]) {
  const ch = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

async function footerLinkMetrics(page) {
  const footer = page.locator("footer.site-footer-with-fab");
  await footer.scrollIntoViewIfNeeded();
  const link = footer.locator("a.footer-link").first();
  await link.waitFor({ state: "visible", timeout: 15000 });
  return page.evaluate(() => {
    const footer = document.querySelector("footer.site-footer-with-fab");
    const link = footer?.querySelector("a.footer-link");
    if (!footer || !link) return null;
    const cs = getComputedStyle(link);
    const fcs = getComputedStyle(footer);
    const ring = getComputedStyle(link, ":focus-visible").outlineColor || cs.color;
    return {
      footerBackground: fcs.backgroundColor,
      defaultColor: cs.color,
      hoverColor: null,
      focusOutline: ring,
      cssVars: {
        footerBg: getComputedStyle(document.documentElement).getPropertyValue("--footer-bg").trim(),
        footerLink: getComputedStyle(document.documentElement).getPropertyValue("--footer-link").trim(),
        footerLinkHover: getComputedStyle(document.documentElement)
          .getPropertyValue("--footer-link-hover")
          .trim(),
        footerFocusRing: getComputedStyle(document.documentElement)
          .getPropertyValue("--footer-focus-ring")
          .trim(),
      },
    };
  });
}

async function captureFooterState(page, fileBase, hover = false, focus = false) {
  const footer = page.locator("footer.site-footer-with-fab");
  await footer.scrollIntoViewIfNeeded();
  const link = footer.locator("a.footer-link").first();
  await link.waitFor({ state: "visible", timeout: 15000 });
  if (hover) {
    await link.hover();
    await page.waitForTimeout(200);
  }
  if (focus) {
    await link.focus();
    await page.waitForTimeout(150);
  }
  const metrics = await footerLinkMetrics(page);
  if (metrics && hover) {
    const hoverColor = await link.evaluate((el) => getComputedStyle(el).color);
    metrics.hoverColor = hoverColor;
    const bg = parseRgb(metrics.footerBackground);
    const def = parseRgb(metrics.defaultColor);
    const hov = parseRgb(hoverColor);
    if (bg && def && hov) {
      metrics.contrast = {
        default: Math.round(contrast(bg, def) * 100) / 100,
        hover: Math.round(contrast(bg, hov) * 100) / 100,
      };
    }
  }
  if (metrics && !hover && !focus) {
    const bg = parseRgb(metrics.footerBackground);
    const def = parseRgb(metrics.defaultColor);
    if (bg && def) metrics.contrast = { default: Math.round(contrast(bg, def) * 100) / 100 };
  }
  const suffix = hover ? "hover" : focus ? "focus" : "default";
  await footer.screenshot({ path: path.join(fileBase.dir, `${fileBase.name}-footer-${suffix}-r2e.png`) });
  return metrics;
}

const report = { capturedAt: new Date().toISOString(), realStore: {}, themes: {}, regression: {} };

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();

// Real store desktop
{
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1500);
  report.realStore.desktopDefault = await captureFooterState(page, { dir: realDir, name: "desktop" });
  report.realStore.desktopHover = await captureFooterState(page, { dir: realDir, name: "desktop" }, true);
  report.realStore.desktopFocus = await captureFooterState(page, { dir: realDir, name: "desktop" }, false, true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  report.realStore.mobileDefault = await captureFooterState(page, { dir: realDir, name: "mobile-390" });
  await page.screenshot({ path: path.join(realDir, "mobile-390-footer-r2e.png"), fullPage: false });
  const overflow = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  report.regression.overflow390 = overflow;
  await page.close();
}

const themeMatrix = [
  { code: "minimal", primary: "" },
  { code: "modern", primary: "" },
  { code: "fashion", primary: "" },
  { code: "electronics", primary: "" },
  { code: "cosmetics", primary: "" },
  { code: "modern", primary: "7c3aed", label: "modern-custom" },
  { code: "cosmetics", primary: "fafafa", label: "cosmetics-light-primary" },
];

report.themes.entries = [];
for (const t of themeMatrix) {
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  const qs = new URLSearchParams({ theme: t.code });
  if (t.primary) qs.set("primary", `#${t.primary}`);
  await page.goto(`${base}/dev/theme-preview?${qs}`, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(1200);
  const label = t.label ?? t.code;
  const def = await captureFooterState(page, { dir: themeDir, name: label }, false);
  const hov = await captureFooterState(page, { dir: themeDir, name: label }, true);
  report.themes.entries.push({ theme: label, default: def, hover: hov });
  await page.close();
}

// Overflow regression widths on home
for (const w of [320, 1440]) {
  const page = await context.newPage();
  await page.setViewportSize({ width: w, height: 844 });
  await page.goto(`${base}/`, { waitUntil: "networkidle", timeout: 90000 });
  report.regression[`overflow${w}`] = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(runtimeDir, "footer-contrast-r2e.json"), JSON.stringify(report, null, 2));
console.log("Wrote footer-contrast-r2e.json");