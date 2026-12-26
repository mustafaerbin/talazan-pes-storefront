#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const cellsDir = path.join(repoRoot, "docs/storefront-phase4-evidence/r1/runtime/matrix-cells-r2");
const missing = [
  "commerce__electronics__cart-populated__1440",
  "commerce__electronics__checkout-payment__1440",
  "commerce__electronics__order-bank-pending__1440",
  "commerce__cosmetics__cart-populated__320",
  "commerce__cosmetics__checkout-payment__320",
  "commerce__cosmetics__order-bank-pending__320",
  "commerce__cosmetics__cart-populated__390",
  "commerce__cosmetics__checkout-payment__390",
  "commerce__cosmetics__order-bank-pending__390",
  "commerce__cosmetics__cart-populated__768",
  "commerce__cosmetics__checkout-payment__768",
  "commerce__cosmetics__order-bank-pending__768",
  "commerce__cosmetics__cart-populated__1440",
  "commerce__cosmetics__checkout-payment__1440",
  "commerce__cosmetics__order-bank-pending__1440",
];

const expects = {
  "cart-populated": /Sepet|sepet/i,
  "checkout-payment": /Ödeme|odeme|PayTR|Havale/i,
  "order-bank-pending": /Havale|Sipariş/i,
};

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  for (const key of missing) {
    const [, theme, scenario, w] = key.match(/^commerce__(\w+)__(.+)__(\d+)$/) ?? [];
    const width = Number(w);
    const page = await browser.newPage();
    const url = `${base}/dev/phase4-preview?theme=${theme}&scenario=${scenario}`;
    try {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForSelector(".container, h1", { timeout: 30000 });
      await page.waitForTimeout(500);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      const text = await page.evaluate(() => document.body.innerText);
      const pass = !overflow && expects[scenario].test(text);
      fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify({ pass, overflow, scenario, theme }, null, 2));
      console.log(key, pass);
    } catch (err) {
      fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify({ pass: false, error: String(err) }, null, 2));
      console.log(key, "FAIL", err.message);
    }
    await page.close();
  }
  await browser.close();
}

main();