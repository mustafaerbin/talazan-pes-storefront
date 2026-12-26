#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const outDir = path.join(__dirname, "../docs/storefront-phase3-evidence/r2/real-store");

const shots = [
  { file: "pdp-r2c-320x844.png", route: "/urun/49217", w: 320, h: 844 },
  { file: "pdp-r2c-390x844.png", route: "/urun/49217", w: 390, h: 844 },
  { file: "cart-r2c-320x844.png", route: "/sepet", w: 320, h: 844 },
  { file: "ara-r2c-390x844.png", route: "/ara", w: 390, h: 844 },
  { file: "footer-whatsapp-r2c-390x844.png", route: "/", w: 390, h: 844, scroll: "footer" },
  { file: "pdp-sticky-whatsapp-r2c-390x844.png", route: "/urun/49217", w: 390, h: 844, scroll: "bottom" },
  { file: "cart-checkout-whatsapp-r2c-390x844.png", route: "/sepet", w: 390, h: 844, prep: "cart", scroll: "bottom" },
  { file: "footer-whatsapp-r2c-1440x900.png", route: "/", w: 1440, h: 900, scroll: "footer" },
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
for (const shot of shots) {
  const page = await context.newPage();
  await page.setViewportSize({ width: shot.w, height: shot.h });
  if (shot.prep === "cart") {
    await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle", timeout: 60000 });
    await page.getByRole("button", { name: "Sepete Ekle" }).click();
    await page.waitForTimeout(1500);
  }
  await page.goto(`${base}${shot.route}`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2000);
  if (shot.scroll === "footer") {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
  }
  if (shot.scroll === "bottom") {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight - 200));
    await page.waitForTimeout(500);
  }
  await page.screenshot({ path: path.join(outDir, shot.file), fullPage: false });
  await page.close();
  console.log("wrote", shot.file);
}
await context.close();
await browser.close();