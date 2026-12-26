#!/usr/bin/env node
/**
 * Browser-level preview isolation — real storage keys, mutation audit, fixture interactions.
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getSourceRevision } from "./lib/source-revision.mjs";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outRoot = process.env.PHASE7_EVIDENCE || path.join(repoRoot, "docs/storefront-phase7-evidence/final/runtime");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const revision = getSourceRevision(repoRoot);

const AUTH_KEY = "talazan-site-auth";
const CART_BASE = "talazan-site-cart";
const ORDERS_BASE = "talazan-site-orders";
const CHECKOUT_RESULT = "talazan-checkout-result";
const CHECKOUT_GUEST = "talazan-checkout-guest";
const CHECKOUT_IDEMPOTENCY = "talazan-checkout-idempotency";

const syntheticAuth = {
  accessToken: "preview-sentinel-not-a-real-jwt",
  refreshToken: "preview-sentinel-not-a-real-refresh",
  musteriId: 999001,
  firmaId: 1,
  email: "sentinel@test.local",
  ad: "Sentinel",
  soyad: "Kullanici",
};

fs.mkdirSync(outRoot, { recursive: true });

function isMutating(method) {
  return ["POST", "PUT", "PATCH", "DELETE"].includes(method);
}

function scopedCartKey(firmaId) {
  return `${CART_BASE}:${firmaId}`;
}

function scopedOrdersKey(firmaId) {
  return `${ORDERS_BASE}:${firmaId}`;
}

function isStaticAsset(url) {
  return /\.(js|css|png|jpg|jpeg|gif|webp|svg|ico|woff2?|map)(\?|$)/i.test(url);
}

async function readSnapshot(page, firmaId) {
  return page.evaluate(
    ([authK, cartK, ordersK, cr, cg, ci]) => ({
      auth: localStorage.getItem(authK),
      cart: localStorage.getItem(cartK),
      orders: localStorage.getItem(ordersK),
      checkoutResult: sessionStorage.getItem(cr),
      checkoutGuest: sessionStorage.getItem(cg),
      checkoutIdempotency: sessionStorage.getItem(ci),
    }),
    [AUTH_KEY, scopedCartKey(firmaId), scopedOrdersKey(firmaId), CHECKOUT_RESULT, CHECKOUT_GUEST, CHECKOUT_IDEMPOTENCY],
  );
}

async function safeClick(locator, label, notes) {
  try {
    if ((await locator.count()) === 0) {
      notes.push({ action: label, skipped: "element missing" });
      return false;
    }
    await locator.first().click({ timeout: 15000, force: true });
    return true;
  } catch (error) {
    notes.push({ action: label, skipped: String(error) });
    return false;
  }
}

async function main() {
  const firmaId = Number(process.env.FIRMA_ID || "1");
  const results = [];
  const interactionNotes = [];
  const mutationLog = [];

  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage();

  page.on("request", (req) => {
    if (!isMutating(req.method())) return;
    const url = req.url();
    if (url.startsWith("data:") || isStaticAsset(url)) return;
    if (url.includes("/_next/") || url.includes("__nextjs")) return;
    mutationLog.push({ method: req.method(), url });
  });

  try {
    await page.goto(`${base}/`, { waitUntil: "load", timeout: 120000 });
    const zustandCart = JSON.stringify({
      state: { items: [{ urunId: 777, isim: "Sentinel", slug: "sentinel", birimFiyat: 10, adet: 2, stokMiktari: 5 }] },
      version: 0,
    });
    const zustandOrders = JSON.stringify({
      state: { orders: [{ siparisNo: "S-1", tarih: new Date().toISOString(), tutar: 1, urunSayisi: 1, durum: "test" }] },
      version: 0,
    });

    await page.evaluate(
      ([authK, authV, cartK, cartV, ordersK, ordersV, cr, cg]) => {
        localStorage.setItem(authK, authV);
        localStorage.setItem(cartK, cartV);
        localStorage.setItem(ordersK, ordersV);
        sessionStorage.setItem(cr, '{"siparisNo":"SENTINEL"}');
        sessionStorage.setItem(cg, "1");
      },
      [
        AUTH_KEY,
        JSON.stringify(syntheticAuth),
        scopedCartKey(firmaId),
        zustandCart,
        scopedOrdersKey(firmaId),
        zustandOrders,
        CHECKOUT_RESULT,
        CHECKOUT_GUEST,
      ],
    );

    const before = await readSnapshot(page, firmaId);

    await page.goto(`${base}/dev/phase4-preview?theme=modern&scenario=cart-populated`, {
      waitUntil: "load",
      timeout: 120000,
    });
    await page.waitForSelector('[data-commerce-ready="cart"]', { timeout: 90000 });
    await safeClick(page.locator('[aria-label="Artır"]'), "cart-increment", interactionNotes);
    await safeClick(page.locator('[aria-label="Kaldır"]'), "cart-remove", interactionNotes);

    const mutBeforeCheckout = mutationLog.length;
    await page.goto(`${base}/dev/phase4-preview?theme=modern&scenario=checkout-payment`, {
      waitUntil: "load",
      timeout: 120000,
    });
    await page.waitForSelector('[data-commerce-ready="checkout-payment"]', { timeout: 90000 });
    await safeClick(page.locator('button[type="submit"]').last(), "checkout-submit", interactionNotes);
    await safeClick(page.getByRole("button", { name: /Ödemeyi Başlat|PayTR|Havale/i }).first(), "payment-initiate", interactionNotes);
    await page.waitForTimeout(800);
    const checkoutMutations = mutationLog.slice(mutBeforeCheckout);

    await page.goto(`${base}/dev/phase5-preview?theme=fashion&view=login`, { waitUntil: "load", timeout: 120000 });
    await page.waitForSelector('[data-preview-ready="true"]', { timeout: 90000 });
    const mutBeforeAuth = mutationLog.length;
    await page.fill('input[type="email"]', "preview@ornek.test");
    await page.fill('input[type="password"]', "dummy-secret");
    await safeClick(page.locator('button[type="submit"]').first(), "login-submit", interactionNotes);
    await page.waitForTimeout(600);
    const loginMutations = mutationLog.slice(mutBeforeAuth);

    await page.goto(`${base}/dev/phase5-preview?theme=fashion&view=register`, { waitUntil: "load", timeout: 120000 });
    await page.waitForSelector('[data-preview-ready="true"]', { timeout: 90000 });
    const mutBeforeRegister = mutationLog.length;
    const regInputs = page.locator("input");
    if ((await regInputs.count()) >= 3) {
      await regInputs.nth(0).fill("Önizleme");
      await regInputs.nth(1).fill("Müşteri");
      await page.fill('input[type="email"]', "onizleme-kayit@ornek.test");
      await page.fill('input[type="password"]', "dummy-secret-12");
    }
    await safeClick(page.locator('button[type="submit"]').first(), "register-submit", interactionNotes);
    await page.waitForTimeout(600);
    const registerMutations = mutationLog.slice(mutBeforeRegister);

    await page.goto(`${base}/dev/phase5-preview?theme=fashion&view=addresses-populated`, { waitUntil: "load" });
    await page.waitForSelector('[data-preview-ready="true"]', { timeout: 90000 });
    await page.getByRole("link", { name: /Siparişlerim|Sipariş/i }).first().click({ timeout: 10000 }).catch(() => {});

    await page.goto(`${base}/dev/phase5-preview?theme=fashion&view=orders-populated`, { waitUntil: "load" });
    await page.waitForSelector('[data-preview-ready="true"]', { timeout: 90000 });
    await safeClick(page.getByRole("button", { name: /Çıkış/i }), "preview-logout", interactionNotes);
    await page.waitForTimeout(400);

    const after = await readSnapshot(page, firmaId);
    const fixtureIdentity = await page.evaluate(() => document.body.innerText.includes("onizleme@ornek.test"));
    const sentinelLeaked = await page.evaluate(() => document.body.innerText.includes("sentinel@test.local"));

    const apiMutations = mutationLog.filter((m) => m.url.includes("/api") || m.url.includes("/public/"));
    const appLevelBlock =
      checkoutMutations.length === 0 && loginMutations.length === 0 && registerMutations.length === 0;

    results.push({ id: "auth-storage-unchanged", pass: before.auth === after.auth });
    results.push({ id: "tenant-cart-storage-unchanged", pass: before.cart === after.cart });
    results.push({ id: "tenant-orders-storage-unchanged", pass: before.orders === after.orders });
    results.push({
      id: "checkout-session-unchanged",
      pass: before.checkoutResult === after.checkoutResult && before.checkoutGuest === after.checkoutGuest,
    });
    results.push({
      id: "checkout-payment-no-mutating-api",
      pass: checkoutMutations.filter((m) => m.url.includes("/api") || m.url.includes("/public/")).length === 0,
      observed: checkoutMutations,
    });
    results.push({
      id: "login-no-mutating-api",
      pass: loginMutations.filter((m) => m.url.includes("/api") || m.url.includes("/public/")).length === 0,
      observed: loginMutations,
    });
    results.push({
      id: "register-no-mutating-api",
      pass: registerMutations.filter((m) => m.url.includes("/api") || m.url.includes("/public/")).length === 0,
      observed: registerMutations,
    });
    results.push({ id: "fixture-identity-shown", pass: fixtureIdentity });
    results.push({ id: "sentinel-not-in-preview-ui", pass: !sentinelLeaked });
    results.push({
      id: "preview-interactions-application-blocked",
      pass: appLevelBlock,
      note: "No mutating store API observed during checkout/login/register preview submissions.",
    });
    results.push({
      id: "all-recorded-mutations",
      pass: apiMutations.length === 0,
      mutationLog,
      note: "Includes every non-static POST/PUT/PATCH/DELETE during the run.",
    });
  } finally {
    await browser.close();
  }

  const summary = {
    capturedAt: new Date().toISOString(),
    sourceRevision: revision,
    firmaId,
    storageKeys: { auth: AUTH_KEY, cart: scopedCartKey(firmaId), orders: scopedOrdersKey(firmaId) },
    interactionNotes,
    pass: results.every((r) => r.pass),
    results,
  };
  fs.writeFileSync(path.join(outRoot, "preview-browser-isolation.json"), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.pass) process.exitCode = 1;
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) {
  main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
}