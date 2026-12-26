#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const out = path.join(
  repoRoot,
  "docs/storefront-phase3-evidence/r2/responsive/responsive-matrix-r2c.json",
);

const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const widths = [320, 375, 390, 768, 1024, 1440, 1920];
const routes = ["/", "/ara", "/urun/49217", "/sepet"];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext();
const entries = [];
const consoleErrors = [];
const failedReqs = [];

for (const w of widths) {
  const page = await context.newPage();
  await page.setViewportSize({ width: w, height: 844 });
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push({ w, text: m.text() });
  });
  page.on("requestfailed", (r) => {
    failedReqs.push({ w, url: r.url(), err: r.failure()?.errorText });
  });

  for (const route of routes) {
    consoleErrors.length = 0;
    failedReqs.length = 0;
    try {
      await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(1200);
      const metrics = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      }));
      const waVsCheckout = await page.evaluate(() => {
        const wa = document.querySelector('a[href*="whatsapp"], a[aria-label*="WhatsApp"]');
        const targets = [
          ...document.querySelectorAll(
            'footer a, footer button, button:has(svg), a[href*="odeme"], button, .product-card button',
          ),
        ].slice(0, 40);
        if (!wa) return { found: false };
        const r1 = wa.getBoundingClientRect();
        let collision = false;
        for (const t of targets) {
          const r2 = t.getBoundingClientRect();
          if (r2.width < 8 || r2.height < 8) continue;
          if (
            r1.left < r2.right &&
            r1.right > r2.left &&
            r1.top < r2.bottom &&
            r1.bottom > r2.top
          ) {
            collision = true;
            break;
          }
        }
        return { found: true, collision };
      });
      entries.push({
        route,
        targetWidth: w,
        ...metrics,
        waCollisionSample: waVsCheckout,
        consoleErrors: consoleErrors.slice(0, 5),
        failedRequests: failedReqs.filter((f) => !f.url.includes("_next")).slice(0, 3),
      });
    } catch (err) {
      entries.push({ route, targetWidth: w, error: String(err) });
    }
  }
  await page.close();
}

await browser.close();
const payload = {
  capturedAt: new Date().toISOString().slice(0, 10),
  method: "playwright chrome channel",
  entries,
};
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(payload, null, 2));
const overflow = entries.filter((e) => e.horizontalOverflow).length;
console.log("entries", entries.length, "overflow", overflow);
process.exit(overflow > 0 ? 1 : 0);