#!/usr/bin/env node
/**
 * Phase 5 R1 — account UI responsive matrix (5 themes × 8 widths × views).
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const outRoot = path.join(repoRoot, "docs/storefront-phase5-evidence/r1");
const cellsDir = path.join(outRoot, "runtime/matrix-cells");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const views = [
  { id: "login", path: (t) => `/dev/phase5-preview?theme=${t}&view=login`, expect: /Giriş|giriş/i },
  { id: "register", path: (t) => `/dev/phase5-preview?theme=${t}&view=register`, expect: /Kayıt|kayıt/i },
  { id: "profile", path: (t) => `/dev/phase5-preview?theme=${t}&view=profile`, expect: /Hesab|Müşteri hesabı/i },
  { id: "orders", path: (t) => `/dev/phase5-preview?theme=${t}&view=orders-populated`, expect: /Sipariş/i },
  { id: "addresses", path: (t) => `/dev/phase5-preview?theme=${t}&view=addresses`, expect: /Adres/i },
];

fs.mkdirSync(cellsDir, { recursive: true });

async function gotoStable(page, url, width) {
  const h = width < 768 ? 844 : 900;
  await page.setViewportSize({ width, height: h });
  await page.goto(`${base}${url}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-preview-ready="true"]', { timeout: 60000 });
  await page.waitForTimeout(400);
}

async function main() {
  const log = (m) => console.log(m);
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = [];
  for (const theme of themes) {
    for (const w of widths) {
      for (const view of views) {
        const key = `${theme}__${view.id}__${w}`;
        const page = await browser.newPage();
        try {
          await gotoStable(page, view.path(theme), w);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          const text = await page.evaluate(() => document.body.innerText);
          const pass = !overflow && view.expect.test(text);
          const shotDir = path.join(outRoot, "screenshots", theme, view.id);
          fs.mkdirSync(shotDir, { recursive: true });
          await page.screenshot({ path: path.join(shotDir, `${w}.png`), fullPage: true });
          fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify({ pass, overflow, theme, view: view.id, width: w }, null, 2));
          results.push({ key, pass });
        } catch (err) {
          fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify({ pass: false, error: String(err) }, null, 2));
          results.push({ key, pass: false });
        }
        await page.close();
      }
    }
  }
  await browser.close();
  const summary = {
    capturedAt: new Date().toISOString(),
    expectedTotal: themes.length * widths.length * views.length,
    pass: results.filter((r) => r.pass).length,
    results,
  };
  fs.writeFileSync(path.join(outRoot, "runtime/verification-matrix-phase5-r1.json"), JSON.stringify(summary, null, 2));
  log(`phase5-r1 ${summary.pass}/${summary.expectedTotal}`);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});