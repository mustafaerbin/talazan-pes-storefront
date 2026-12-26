#!/usr/bin/env node
/**
 * R2-D evidence collector. Requires devDependency playwright-core + system Google Chrome.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "../docs/storefront-phase3-evidence/r2/runtime");
const shotDir = path.join(__dirname, "../docs/storefront-phase3-evidence/r2/real-store");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

function boxJson(bb) {
  if (!bb) return null;
  return {
    x: Math.round(bb.x * 10) / 10,
    y: Math.round(bb.y * 10) / 10,
    width: Math.round(bb.width * 10) / 10,
    height: Math.round(bb.height * 10) / 10,
    right: Math.round((bb.x + bb.width) * 10) / 10,
    bottom: Math.round((bb.y + bb.height) * 10) / 10,
  };
}

function intersect(a, b) {
  if (!a || !b) return { overlaps: false, area: 0 };
  const overlaps = a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  const area = overlaps
    ? Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
      Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
    : 0;
  return { overlaps, area: Math.round(area) };
}

const report = { capturedAt: new Date().toISOString().slice(0, 10) };

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();

// 1. Header touch targets @ 320
{
  const page = await context.newPage();
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(`${base}/`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  const targets = [
    { name: "menu", locator: page.getByRole("button", { name: "Menüyü aç" }) },
    { name: "favorites", locator: page.getByRole("button", { name: /Favoriler/i }).first() },
    { name: "account", locator: page.getByRole("button", { name: /Giriş|Hesap/i }).first() },
    { name: "cart", locator: page.getByRole("button", { name: /Sepet/i }).first() },
  ];
  const rects = [];
  for (const t of targets) {
    const bb = await t.locator.boundingBox().catch(() => null);
    const r = boxJson(bb);
    rects.push({
      control: t.name,
      box: r,
      meets44: r ? r.width >= 44 && r.height >= 44 : false,
    });
  }
  const pairs = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i].box;
      const b = rects[j].box;
      if (a && b) {
        const { overlaps, area } = intersect(
          { x: a.x, y: a.y, width: a.width, height: a.height },
          { x: b.x, y: b.y, width: b.width, height: b.height },
        );
        if (overlaps) pairs.push({ a: rects[i].control, b: rects[j].control, overlapArea: area });
      }
    }
  }
  const metrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  report.mobileHeaderTouch320 = { viewport: 320, metrics, controls: rects, controlOverlaps: pairs };
  await page.close();
}

// 2. PDP tabs
report.pdpTabs = [];
for (const w of [320, 375, 390]) {
  const page = await context.newPage();
  await page.setViewportSize({ width: w, height: 844 });
  await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.locator("#urun-detay-sekmeler").scrollIntoViewIfNeeded();
  const tablist = page.locator("#urun-detay-sekmeler [role='tablist']");
  const tabs = page.locator("#urun-detay-sekmeler [role='tab']");
  const count = await tabs.count();
  const labels = [];
  for (let i = 0; i < count; i++) {
    const bb = await tabs.nth(i).boundingBox();
    labels.push({ index: i, label: await tabs.nth(i).innerText(), box: boxJson(bb) });
  }
  const scroller = tablist;
  const scrollMetrics = await scroller.evaluate((el) => ({
    clientWidth: el.clientWidth,
    scrollWidth: el.scrollWidth,
    canScroll: el.scrollWidth > el.clientWidth + 1,
  }));
  const first = tabs.first();
  await first.click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shotDir, `pdp-tab-first-r2d-${w}.png`) });
  const last = tabs.last();
  await last.click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shotDir, `pdp-tab-last-r2d-${w}.png`) });
  const lastVisible = await last.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const p = el.parentElement;
    if (!p) return { fullyVisible: true };
    const pr = p.getBoundingClientRect();
    return {
      fullyVisible: r.left >= pr.left - 1 && r.right <= pr.right + 1,
      scrollLeft: p.scrollLeft,
    };
  });
  await tabs.nth(1).focus();
  const focusScroll = await tablist.evaluate((el) => el.scrollLeft);
  const doc = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  report.pdpTabs.push({ viewport: w, tabCount: count, tabs: labels, scroller: scrollMetrics, lastTabAfterClick: lastVisible, scrollLeftAfterFocusTab2: focusScroll, document: doc });
  await page.close();
}

// 3. Layout state navigation
{
  const page = await context.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  const steps = [];
  const readClasses = () =>
    page.evaluate(() => ({
      sticky: document.documentElement.classList.contains("layout-has-mobile-sticky-purchase"),
      cartCta: document.documentElement.classList.contains("layout-has-mobile-bottom-cta"),
      fabBottom: getComputedStyle(document.querySelector(".whatsapp-fab") || document.body).bottom,
      footerPad: document.querySelector("footer")
        ? getComputedStyle(document.querySelector("footer")).paddingBottom
        : null,
    }));

  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  steps.push({ step: "home", url: "/", classes: await readClasses() });
  await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  steps.push({ step: "pdp", url: "/urun/49217", classes: await readClasses() });
  await page.goto(`${base}/ara`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  steps.push({ step: "catalog", url: "/ara", classes: await readClasses() });
  await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Sepete Ekle" }).click();
  await page.waitForTimeout(800);
  await page.goto(`${base}/sepet`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  steps.push({ step: "cart-filled", url: "/sepet", classes: await readClasses() });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  steps.push({ step: "home-after-cart", url: "/", classes: await readClasses() });
  await page.goBack();
  await page.waitForTimeout(800);
  steps.push({ step: "back-to-cart", url: page.url(), classes: await readClasses() });
  await page.goForward();
  await page.waitForTimeout(800);
  steps.push({ step: "forward-to-home", url: page.url(), classes: await readClasses() });
  report.layoutStateNavigation = steps;
  await page.close();
}

// 4. FAB geometry @ 320 and 390
report.fabGeometry = [];
for (const w of [320, 390]) {
  for (const spec of [
    {
      route: "/urun/49217",
      name: "pdp",
      async getCta(page) {
        return page.locator(".fixed.inset-x-0.bottom-0").filter({
          has: page.getByRole("button", { name: /Sepete|Tükendi/i }),
        });
      },
    },
    {
      route: "/sepet",
      name: "cart",
      async prep(page) {
        await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle" });
        await page.getByRole("button", { name: "Sepete Ekle" }).click();
        await page.waitForTimeout(600);
      },
      async getCta(page) {
        return page.getByRole("link", { name: /Ödemeye Geç/i });
      },
    },
  ]) {
    const page = await context.newPage();
    await page.setViewportSize({ width: w, height: 844 });
    if (spec.prep) await spec.prep(page);
    await page.goto(`${base}${spec.route}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const wa = await page.locator(".whatsapp-fab, a[aria-label*='WhatsApp']").first().boundingBox();
    const ctaLoc = await spec.getCta(page);
    const cta = await ctaLoc.first().boundingBox().catch(() => null);
    const footerLink = await page.locator("footer a").first().boundingBox();
    const waB = wa ? { x: wa.x, y: wa.y, width: wa.width, height: wa.height } : null;
    report.fabGeometry.push({
      viewport: w,
      route: spec.route,
      scene: spec.name,
      whatsapp: boxJson(wa),
      target: boxJson(cta),
      footerLink: boxJson(footerLink),
      overlapWaCta: intersect(waB, cta),
      overlapWaFooter: intersect(waB, footerLink ? { x: footerLink.x, y: footerLink.y, width: footerLink.width, height: footerLink.height } : null),
    });
    await page.close();
  }
}

// 5. Regression matrix subset
report.regressionMatrix = [];
const widths = [320, 375, 390];
const routes = ["/", "/urun/49217", "/sepet"];
for (const w of widths) {
  const page = await context.newPage();
  await page.setViewportSize({ width: w, height: 844 });
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  for (const route of routes) {
    if (route === "/sepet") {
      await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Sepete Ekle" }).click().catch(() => {});
      await page.waitForTimeout(500);
    }
    await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(1000);
    const m = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      sticky: document.documentElement.classList.contains("layout-has-mobile-sticky-purchase"),
      cartCta: document.documentElement.classList.contains("layout-has-mobile-bottom-cta"),
    }));
    const headerOk = await page.evaluate(() => {
      const vw = window.innerWidth;
      const buttons = Array.from(document.querySelectorAll("header button"));
      return buttons.every((b) => b.getBoundingClientRect().right <= vw + 0.5);
    });
    report.regressionMatrix.push({
      route,
      width: w,
      ...m,
      horizontalOverflow: m.scrollWidth > m.innerWidth + 1,
      headerButtonsInViewport: headerOk,
      consoleErrors: errors.slice(0, 3),
    });
    errors.length = 0;
  }
  await page.close();
}

await context.close();
await browser.close();

fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "r2d-verification.json");
fs.writeFileSync(outFile, JSON.stringify(report, null, 2));
console.log("wrote", outFile);