import { createServer } from "node:http";
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const API_PORT = 28191;
const SITE_PORT = 23001;
const SITE = `http://localhost:${SITE_PORT}`;
const CART_KEY = "talazan-site-cart:22";

const state = {
  trackStatus: "BEKLEMEDE",
  trackCalls: 0,
  odendi: false,
  siparisDurum: "ODEME_ONAYINDA",
};

function json(res, data) {
  res.writeHead(200, { "content-type": "application/json", "access-control-allow-origin": "*" });
  res.end(JSON.stringify({ data }));
}

const api = createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${API_PORT}`);
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "access-control-allow-origin": "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
    });
    res.end();
    return;
  }
  if (url.pathname.endsWith("/public/store/resolve")) {
    json(res, { firmaId: 22 });
    return;
  }
  if (url.pathname.endsWith("/public/store/config")) {
    json(res, { firmaId: 22, firmaIsim: "R5 Magaza", aktifTemaKodu: "modern" });
    return;
  }
  if (url.pathname.includes("/public/store/categories") || url.pathname.includes("/public/store/brands")) {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ data: [], page: 0, size: 0, totalElements: 0, totalPages: 0 }));
    return;
  }
  if (url.pathname.endsWith("/public/store/orders/track")) {
    state.trackCalls += 1;
    json(res, {
      siparisNo: "R5SIP1",
      odemeYontemi: state.method ?? "PAYTR",
      odemeDurum: state.trackStatus,
      siparisDurum: state.siparisDurum,
      odendi: state.odendi,
      toplam: 60,
      kalemler: [{ firmaUrunId: 1, urunIsim: "R5 Urun", adet: 1, tutar: 50 }],
    });
    return;
  }
  json(res, {});
});

function cartPayload(items) {
  return JSON.stringify({ state: { items }, version: 0 });
}

async function seed(page, { order, items, snapshot, idem, guest }) {
  await page.addInitScript(
    ({ order, items, snapshot, idem, guest, cartKey }) => {
      localStorage.setItem(cartKey, JSON.stringify({ state: { items }, version: 0 }));
      sessionStorage.setItem("talazan-checkout-result", JSON.stringify(order));
      if (idem) sessionStorage.setItem("talazan-checkout-idempotency", idem);
      if (guest) sessionStorage.setItem("talazan-checkout-guest", guest);
      if (snapshot) sessionStorage.setItem("talazan-checkout-cart-snapshot", JSON.stringify(snapshot));
    },
    { order, items, snapshot, idem, guest, cartKey: CART_KEY },
  );
}

async function readState(page) {
  return page.evaluate((cartKey) => {
    const cart = JSON.parse(localStorage.getItem(cartKey) || '{"state":{"items":[]}}');
    return {
      items: cart.state?.items ?? [],
      idem: sessionStorage.getItem("talazan-checkout-idempotency"),
      guest: sessionStorage.getItem("talazan-checkout-guest"),
      snapshot: sessionStorage.getItem("talazan-checkout-cart-snapshot"),
      body: document.body.innerText,
    };
  }, CART_KEY);
}

const snapshot = { siparisNo: "R5SIP1", istemAnahtari: "idem-1", items: [{ urunId: 1, adet: 1 }] };
const cartItems = [
  { urunId: 1, adet: 1, birimFiyat: 50, isim: "R5 Urun" },
  { urunId: 2, adet: 1, birimFiyat: 20, isim: "Sonra eklenen" },
];
const pendingOrder = {
  siparisNo: "R5SIP1",
  takipToken: "tok-1",
  odemeYontemi: "PAYTR",
  odemeDurum: "BEKLEMEDE",
  odendi: false,
  toplam: 60,
};

const results = [];
function record(name, ok, detail) {
  results.push({ name, ok, detail });
  if (!ok) throw new Error(`${name}: ${detail}`);
}

await new Promise((resolve) => api.listen(API_PORT, "127.0.0.1", resolve));

const next = spawn("npx", ["next", "dev", "-p", String(SITE_PORT)], {
  cwd: new URL("..", import.meta.url).pathname,
  env: { ...process.env, NEXT_PUBLIC_API_URL: `http://127.0.0.1:${API_PORT}/api`, API_INTERNAL_URL: `http://127.0.0.1:${API_PORT}/api` },
  stdio: "pipe",
});

let ready = false;
for (let i = 0; i < 60; i++) {
  try {
    const res = await fetch(`${SITE}/siparis-onay`);
    if (res.ok) {
      ready = true;
      break;
    }
  } catch {
    // wait
  }
  await delay(1000);
}
if (!ready) {
  next.kill();
  api.close();
  throw new Error("storefront did not start");
}

const browser = await chromium.launch({
  headless: true,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});
try {
  {
    state.method = "PAYTR";
    state.trackStatus = "ODENDI";
    state.odendi = true;
    state.siparisDurum = "OLUSTURULDU";
    const page = await browser.newPage();
    await seed(page, { order: pendingOrder, items: cartItems, snapshot, idem: "idem-1", guest: "1" });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("success-cart", s.items.length === 1 && s.items[0].urunId === 2 && !s.idem, JSON.stringify(s.items));
    await page.close();
  }
  {
    state.trackStatus = "BASARISIZ";
    state.odendi = false;
    state.siparisDurum = "IPTAL_EDILDI";
    const page = await browser.newPage();
    await seed(page, { order: pendingOrder, items: cartItems, snapshot, idem: "idem-1", guest: "1" });
    await page.goto(`${SITE}/siparis-onay?paytr=fail`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("fail-cart", s.items.length === 2 && !s.idem, `items=${s.items.length} idem=${s.idem}`);
    record("fail-copy", s.body.includes("Ödeme alınamadı") || s.body.includes("Ödeme tamamlanamadı"), s.body.slice(0, 200));
    await page.close();
  }
  {
    state.trackStatus = "SURESI_DOLDU";
    state.siparisDurum = "IPTAL_EDILDI";
    const page = await browser.newPage();
    await seed(page, { order: pendingOrder, items: cartItems, snapshot, idem: "idem-1", guest: "1" });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("expired-retry", s.items.length === 2 && !s.idem && s.body.includes("Ödeme süresi doldu"), s.body.slice(0, 240));
    await page.close();
  }
  {
    state.trackStatus = "BEKLEMEDE";
    state.siparisDurum = "ODEME_ONAYINDA";
    const page = await browser.newPage();
    await seed(page, { order: pendingOrder, items: cartItems, snapshot, idem: "idem-1", guest: "1" });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("pending-keep", s.items.length === 2 && s.idem === "idem-1", `items=${s.items.length} idem=${s.idem}`);
    await page.reload({ waitUntil: "networkidle" });
    await delay(1000);
    const again = await readState(page);
    record("refresh-pending", again.items.length === 2 && again.idem === "idem-1", `items=${again.items.length}`);
    await page.close();
  }
  {
    state.trackStatus = "INCELEME";
    const page = await browser.newPage();
    await seed(page, { order: pendingOrder, items: cartItems, snapshot, idem: "idem-1", guest: "1" });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("review-keep", s.items.length === 2 && s.idem === "idem-1" && s.body.includes("inceleniyor"), s.body.slice(0, 240));
    await page.close();
  }
  {
    state.trackStatus = "ODENDI";
    state.odendi = true;
    const page = await browser.newPage();
    await seed(page, {
      order: { ...pendingOrder, siparisNo: "R5OLD" },
      items: [{ urunId: 9, adet: 1, birimFiyat: 10, isim: "Yeni sepet" }],
      snapshot: { siparisNo: "R5NEW", istemAnahtari: "idem-new", items: [{ urunId: 9, adet: 1 }] },
      idem: "idem-new",
      guest: "1",
    });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("old-confirm-keeps-new-cart", s.items.length === 1 && s.items[0].urunId === 9 && s.idem === "idem-new", JSON.stringify(s));
    await page.close();
  }
  {
    state.trackStatus = "BEKLEMEDE";
    state.odendi = false;
    state.trackCalls = 0;
    const page = await browser.newPage();
    await seed(page, { order: pendingOrder, items: cartItems, snapshot, idem: "idem-1", guest: "1" });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(45000);
    const s = await readState(page);
    record("polling-limit", state.trackCalls <= 22 && s.body.includes("Backend sonucu bekleniyor") && s.items.length === 2, `calls=${state.trackCalls}`);
    await page.close();
  }
  {
    state.method = "HAVALE_EFT";
    state.trackStatus = "BEKLEMEDE";
    const page = await browser.newPage();
    await seed(page, {
      order: { ...pendingOrder, odemeYontemi: "HAVALE_EFT" },
      items: cartItems,
      snapshot,
      idem: "idem-1",
      guest: "1",
    });
    await page.goto(`${SITE}/siparis-onay`, { waitUntil: "networkidle" });
    await delay(1500);
    const s = await readState(page);
    record("havale-clear", s.items.length === 1 && s.items[0].urunId === 2, JSON.stringify(s.items));
    await page.close();
  }
  console.log(JSON.stringify({ mode: "mock-api", results }, null, 2));
} finally {
  await browser.close();
  next.kill();
  api.close();
}
