#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const out = path.join(
  __dirname,
  "../docs/storefront-phase3-evidence/r2/runtime/runtime-checks-r2c.json",
);

function rectsOverlap(r1, r2) {
  if (!r1 || !r2) return { found: false, overlaps: false, overlapArea: 0 };
  const overlaps =
    r1.x < r2.x + r2.width &&
    r1.x + r1.width > r2.x &&
    r1.y < r2.y + r2.height &&
    r1.y + r1.height > r2.y;
  const overlapArea = overlaps
    ? Math.max(0, Math.min(r1.x + r1.width, r2.x + r2.width) - Math.max(r1.x, r2.x)) *
      Math.max(0, Math.min(r1.y + r1.height, r2.y + r2.height) - Math.max(r1.y, r2.y))
    : 0;
  return { found: true, overlaps, overlapArea };
}

async function overlapLocators(page, a, b) {
  const r1 = await a.first().boundingBox().catch(() => null);
  const r2 = await b.first().boundingBox().catch(() => null);
  return rectsOverlap(r1, r2);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const wa = (page) => page.locator('a[href*="whatsapp"], a[aria-label*="WhatsApp"]');
const results = { capturedAt: new Date().toISOString().slice(0, 10) };

// Prod hydration (optional if 23001 up)
results.prodHydration = { skipped: true };
try {
  const p = await browser.newPage();
  const msgs = [];
  p.on("console", (m) => {
    if (/hydrat|did not match/i.test(m.text())) msgs.push(m.text());
  });
  await p.goto("http://localhost:23001/sepet", { waitUntil: "networkidle", timeout: 8000 });
  results.prodHydration = { route: "/sepet", messages: msgs };
  await p.close();
} catch {
  results.prodHydration = { route: "/sepet", note: "23001 not running — dev-only classification" };
}

const checks = [
  { route: "/ara", name: "filter-apply", run: (p) => overlapLocators(p, wa(p), p.getByRole("button", { name: "Ara" })) },
  {
    route: "/ara",
    name: "product-card-action",
    run: (p) => overlapLocators(p, wa(p), p.locator(".product-card").first().getByRole("button")),
  },
  {
    route: "/urun/49217",
    name: "pdp-sticky-cart",
    run: async (p) => {
      const sticky = p.locator(".fixed.inset-x-0.bottom-0").filter({ has: p.getByRole("button", { name: /Sepete Ekle|Tükendi|Yükleniyor/ }) });
      return overlapLocators(p, wa(p), sticky);
    },
  },
  {
    route: "/sepet",
    name: "cart-checkout",
    run: (p) =>
      overlapLocators(
        p,
        wa(p),
        p.getByRole("link", { name: /Ödemeye Geç/i }).or(p.getByRole("button", { name: /Ödemeye Geç/i })),
      ),
  },
];

results.whatsappCollisions = [];
for (const spec of checks) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}${spec.route}`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2000);
  if (spec.route === "/sepet") {
    const add = await page.goto(`${base}/urun/49217`, { waitUntil: "networkidle" });
    void add;
    await page.getByRole("button", { name: "Sepete Ekle" }).click();
    await page.waitForTimeout(1000);
    await page.goto(`${base}/sepet`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
  }
  results.whatsappCollisions.push({ route: spec.route, name: spec.name, overlap: await spec.run(page) });
  await page.close();
}

{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`${base}/`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  const footerLink = page.locator("footer a").first();
  results.whatsappFooter = {
    route: "/",
    overlap: await overlapLocators(page, wa(page), footerLink),
    footerPaddingBottom: await page.evaluate(() => getComputedStyle(document.querySelector("footer")).paddingBottom),
  };
  await page.close();
}

await browser.close();
fs.writeFileSync(out, JSON.stringify(results, null, 2));
console.log("wrote", out);