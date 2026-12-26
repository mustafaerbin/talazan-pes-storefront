#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outRoot = path.join(repoRoot, "docs/storefront-phase6-evidence/r1");
const cellsDir = path.join(outRoot, "runtime/matrix-cells");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];
const widths = [320, 375, 390, 430, 768, 1024, 1440, 1920];
const views = [
  { id: "contact", path: (t) => `/dev/phase6-preview?theme=${t}&view=contact`, wait: '#phase6-preview-root[data-preview-ready="true"]', expect: /İletişim|ulaşın/i },
  { id: "faq", path: (t) => `/dev/phase6-preview?theme=${t}&view=faq`, wait: '#phase6-preview-root[data-preview-ready="true"]', expect: /Sık|Sorulan/i },
  { id: "blog", path: (t) => `/dev/phase6-preview?theme=${t}&view=blog`, wait: '#phase6-preview-root[data-preview-ready="true"]', expect: /Blog/i },
];

fs.mkdirSync(cellsDir, { recursive: true });

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = [];
  for (const theme of themes) {
    for (const w of widths) {
      for (const view of views) {
        const key = `${theme}__${view.id}__${w}`;
        const page = await browser.newPage();
        try {
          await page.setViewportSize({ width: w, height: w < 768 ? 844 : 900 });
          await page.goto(`${base}${view.path(theme)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
          await page.waitForSelector(view.wait, { timeout: 60000 });
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
          const text = await page.evaluate(() => document.body.innerText);
          const pass = !overflow && view.expect.test(text);
          const shotDir = path.join(outRoot, "screenshots", theme, view.id);
          fs.mkdirSync(shotDir, { recursive: true });
          await page.screenshot({ path: path.join(shotDir, `${w}.png`), fullPage: true });
          fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify({ pass, overflow }, null, 2));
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
  const summary = { expectedTotal: themes.length * widths.length * views.length, pass: results.filter((r) => r.pass).length, results, capturedAt: new Date().toISOString() };
  fs.writeFileSync(path.join(outRoot, "runtime/verification-matrix-phase6-r1.json"), JSON.stringify(summary, null, 2));
  console.log(`${summary.pass}/${summary.expectedTotal}`);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});