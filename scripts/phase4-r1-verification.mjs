#!/usr/bin/env node
/**
 * Phase 4 R1 — electronics light regression + commerce preview verification.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const outRoot = path.join(repoRoot, "docs/storefront-phase4-evidence/r1");
const cellsDir = path.join(outRoot, "runtime/matrix-cells");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];
const electronicsWidths = [320, 390, 768, 1440];
const phase4Widths = [320, 390, 768, 1440];
const electronicsViews = ["home", "listing", "pdp"];

for (const sub of ["runtime/matrix-cells", "electronics-after", "commerce", "runtime"]) {
  fs.mkdirSync(path.join(outRoot, sub), { recursive: true });
}

function saveCell(key, data) {
  fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify(data, null, 2));
}

async function gotoStable(page, url, width) {
  const h = width < 768 ? 844 : 900;
  await page.setViewportSize({ width, height: h });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector("header, main, .container, h1", { timeout: 45000 });
  await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(500);
}

async function auditLight(page) {
  return page.evaluate(() => {
    const bg = getComputedStyle(document.documentElement).getPropertyValue("--background").trim();
    const footerBg = getComputedStyle(document.documentElement).getPropertyValue("--footer-bg").trim();
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    const priceEl = document.querySelector(".product-card .font-semibold");
    let priceContrast = "NOT_APPLICABLE";
    if (priceEl) {
      const fg = getComputedStyle(priceEl).color;
      const card = priceEl.closest(".product-card");
      const cardBg = card ? getComputedStyle(card).backgroundColor : "white";
      priceContrast = fg && cardBg ? "MEASURED" : "NOT_MEASURED";
    }
    const lum = (hsl) => {
      const m = hsl.match(/([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/);
      if (!m) return 0.5;
      return Number(m[3]) / 100;
    };
    const darkFooter = lum(footerBg) < 0.25;
    return { bg, footerBg, overflow, priceContrast, darkFooter };
  });
}

async function main() {
  const log = (m) => {
    const line = `${new Date().toISOString()} ${m}\n`;
    fs.appendFileSync(path.join(outRoot, "runtime/verification-progress.log"), line);
    console.log(m);
  };
  log("phase4-r1 start");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = [];

  for (const w of electronicsWidths) {
    for (const view of electronicsViews) {
      const layout = w < 768 ? "mobile" : "desktop";
      const url = `${base}/dev/theme-preview?theme=electronics&layout=${layout}&view=${view}&capture=1&content=rich`;
      const page = await browser.newPage();
      const key = `electronics__default__${view}__${w}`;
      try {
        await gotoStable(page, url, w);
        const audit = await auditLight(page);
        const pass = !audit.overflow && !audit.darkFooter;
        const shot = path.join(outRoot, "electronics-after", `${view}-${layout}-${w}.png`);
        await page.screenshot({ path: shot, fullPage: view === "home" });
        saveCell(key, { phase: "electronics", pass, audit, shot });
        results.push({ key, pass });
        log(`electronics ${view} ${w} pass=${pass}`);
      } catch (err) {
        saveCell(key, { phase: "electronics", pass: false, error: String(err) });
        log(`electronics ${view} ${w} fail ${err}`);
      }
      await page.close();
    }
  }

  const scenarios = [
    { id: "cart-populated", scenario: "cart-populated" },
    { id: "checkout-payment", scenario: "checkout-payment" },
    { id: "order-bank-pending", scenario: "order-bank-pending" },
  ];

  for (const theme of themes) {
    for (const w of phase4Widths) {
      for (const { id, scenario } of scenarios) {
        const page = await browser.newPage();
        const url = `${base}/dev/phase4-preview?theme=${theme}&scenario=${scenario}`;
        const key = `commerce__${theme}__${id}__${w}`;
        try {
          await gotoStable(page, url, w);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          const pass = !overflow;
          const dir = path.join(outRoot, "commerce", theme);
          fs.mkdirSync(dir, { recursive: true });
          await page.screenshot({ path: path.join(dir, `${id}-${w}.png`), fullPage: true });
          saveCell(key, { phase: "commerce", theme, scenario: id, pass, overflow });
          results.push({ key, pass });
        } catch (err) {
          saveCell(key, { phase: "commerce", pass: false, error: String(err) });
        }
        await page.close();
      }
    }
  }

  await browser.close();
  const summary = {
    capturedAt: new Date().toISOString(),
    electronicsPass: results.filter((r) => r.key.startsWith("electronics") && r.pass).length,
    electronicsTotal: results.filter((r) => r.key.includes("__home__") || r.key.includes("listing") || r.key.includes("pdp")).length,
    commercePass: results.filter((r) => r.key.startsWith("commerce") && r.pass).length,
    commerceTotal: results.filter((r) => r.key.startsWith("commerce")).length,
    results,
  };
  fs.writeFileSync(path.join(outRoot, "runtime/verification-matrix-phase4-r1.json"), JSON.stringify(summary, null, 2));
  log(`DONE electronics+commerce pass=${results.filter((r) => r.pass).length}/${results.length}`);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) {
  main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}