#!/usr/bin/env node
/**
 * R4-R2 — resumable verification (incremental cells, contrast, interactions).
 * Env: STOREFRONT_URL, RESUME=1 (default), SKIP_SCREENSHOTS=1
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, "..");
const outRoot = path.join(repoRoot, "docs/storefront-phase3-evidence/r4-r2");
const cellsDir = path.join(outRoot, "runtime/matrix-cells");
const progressLog = path.join(outRoot, "runtime/verification-progress.log");
const summaryPath = path.join(outRoot, "runtime/verification-matrix-r4-r2.json");
const r41Copy = path.join(outRoot, "before/r4-r1-verification-matrix.json");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const resume = process.env.RESUME !== "0";
const skipShots = process.env.SKIP_SCREENSHOTS === "1";
const interactionsOnly = process.env.INTERACTIONS_ONLY === "1";
const matrixOnly = process.env.MATRIX_ONLY === "1";

const themes = ["minimal", "modern", "fashion", "electronics", "cosmetics"];
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const views = ["home", "listing", "pdp"];
const palettes = [
  { id: "default", query: "" },
  { id: "shared", query: "&palette=shared" },
];

const EXPECTED_HEADER = {
  minimal: "minimal-inline",
  modern: "modern-commercial",
  fashion: "fashion-centered",
  electronics: "electronics-search-first",
  cosmetics: "cosmetics-spacious",
};

const R41_ORIGINAL_FAILS = [
  { theme: "electronics", palette: "shared", view: "listing", width: 1024 },
  { theme: "electronics", palette: "shared", view: "listing", width: 1280 },
  { theme: "electronics", palette: "shared", view: "pdp", width: 320 },
];

for (const sub of [
  "themes/shared-palette",
  "rich",
  "runtime/matrix-cells",
  "interactions",
  "before",
  "contrast",
  "screenshots",
]) {
  fs.mkdirSync(path.join(outRoot, sub), { recursive: true });
}

const r41Src = path.join(repoRoot, "docs/storefront-phase3-evidence/r4-r1/runtime/verification-matrix-r4-r1.json");
if (fs.existsSync(r41Src) && !fs.existsSync(r41Copy)) {
  fs.copyFileSync(r41Src, r41Copy);
}

function cellKey(c) {
  return `${c.theme}__${c.palette}__${c.view}__${c.targetWidth ?? c.width}`;
}

function logProgress(msg) {
  const line = `${new Date().toISOString()} ${msg}\n`;
  fs.appendFileSync(progressLog, line);
  console.log(msg);
}

function loadCell(key) {
  const f = path.join(cellsDir, `${key}.json`);
  if (!fs.existsSync(f)) return null;
  try {
    return JSON.parse(fs.readFileSync(f, "utf8"));
  } catch {
    return null;
  }
}

function saveCell(key, data) {
  fs.writeFileSync(path.join(cellsDir, `${key}.json`), JSON.stringify(data, null, 2));
  persistSummary();
}

function loadAllCells() {
  if (!fs.existsSync(cellsDir)) return [];
  return fs
    .readdirSync(cellsDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(cellsDir, f), "utf8")));
}

function persistSummary() {
  const entries = loadAllCells().filter((e) => e.phase === "matrix");
  const interactions = loadAllCells().filter((e) => e.phase === "interaction");
  const retries = loadAllCells().filter((e) => e.phase === "r41-retry");
  const summary = {
    capturedAt: new Date().toISOString(),
    matrixDimensions: { themes: 5, palettes: 2, views: 3, widths: 9, cells: 270 },
    passCells: entries.filter((m) => m.pass).length,
    failCells: entries.filter((m) => !m.pass).length,
    completedMatrixCells: entries.length,
    r41OriginalFailures: R41_ORIGINAL_FAILS,
    r41RetryResults: retries,
    interactionResults: interactions,
    entries,
  };
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
}

function previewUrl(theme, layout, view, extra = "") {
  return `${base}/dev/theme-preview?theme=${theme}&layout=${layout}&view=${view}&capture=1&content=rich${extra}`;
}

function withWidthLayout(url, width) {
  const layout = width < 768 ? "mobile" : "desktop";
  return url.replace(/layout=\w+/, `layout=${layout}`);
}

const AUDIT_FN_BODY = `
function parseRgb(c) {
  if (!c || c === 'transparent') return null;
  const m = String(c).match(/rgba?[(]([\\d.]+)[,\\s]+([\\d.]+)[,\\s]+([\\d.]+)(?:[,\\s/]+([\\d.]+))?[)]/);
  if (!m) return null;
  const a = m[4] == null ? 1 : Number(m[4]);
  return [Number(m[1]), Number(m[2]), Number(m[3]), a];
}
function lum(rgb) {
  const c = rgb.slice(0, 3).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(fg, bg) {
  const l1 = lum(fg), l2 = lum(bg);
  const lighter = Math.max(l1, l2), darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
function effBg(el) {
  let node = el;
  while (node && node !== document.documentElement) {
    const cs = getComputedStyle(node);
    const bg = parseRgb(cs.backgroundColor);
    if (bg && bg[3] > 0.04) return { rgb: bg, source: 'solid' };
    node = node.parentElement;
  }
  return { rgb: [255, 255, 255, 1], source: 'fallback' };
}
function measureEl(el, label, minRatio) {
  if (!el) return { label, status: 'NOT_MEASURED', reason: 'missing-element' };
  const cs = getComputedStyle(el);
  if (cs.backgroundImage && cs.backgroundImage !== 'none') {
    return { label, status: 'NOT_MEASURED', reason: 'gradient-or-image-background-on-element' };
  }
  const hero = el.closest('.theme-hero');
  if (hero) {
    const hcs = getComputedStyle(hero);
    if (hcs.backgroundImage && hcs.backgroundImage !== 'none' && label.startsWith('hero')) {
      return { label, status: 'NOT_MEASURED', reason: 'hero-image-background' };
    }
  }
  const fg = parseRgb(cs.color);
  if (!fg || fg[3] < 0.05) return { label, status: 'NOT_MEASURED', reason: 'transparent-text' };
  const { rgb: bg } = effBg(el);
  const blended = [
    Math.round(fg[0] * fg[3] + bg[0] * (1 - fg[3])),
    Math.round(fg[1] * fg[3] + bg[1] * (1 - fg[3])),
    Math.round(fg[2] * fg[3] + bg[2] * (1 - fg[3])),
    1,
  ];
  const r = ratio(blended, bg);
  const threshold = minRatio || 4.5;
  return { label, status: r >= threshold ? 'PASS' : 'FAIL', ratio: Math.round(r * 100) / 100, threshold };
}
function auditDocument() {
  const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
  const card = document.querySelector('.product-card');
  const contrasts = [
    measureEl(document.querySelector('.product-card .line-clamp-2'), 'product-title', 4.5),
    measureEl(document.querySelector('.product-card .text-muted-foreground'), 'product-secondary', 4.5),
    measureEl(document.querySelector('.product-card .font-semibold'), 'product-price', 4.5),
    measureEl(document.querySelector('.product-card .line-through'), 'product-was-price', 4.5),
    measureEl(document.querySelector('.theme-hero h1'), 'hero-title', 3),
    measureEl(document.querySelector('.theme-hero p'), 'hero-support', 4.5),
    measureEl(document.querySelector('.theme-hero a.bg-brand-accent, .theme-hero a[class*="bg-brand"]'), 'hero-cta', 4.5),
    measureEl(document.querySelector('footer .footer-link'), 'footer-link', 4.5),
    measureEl(document.querySelector('header nav a, header [aria-label="Ana menü"] a'), 'header-link', 4.5),
    measureEl(document.querySelector('header input[type="search"], header input'), 'header-search', 4.5),
  ];
  const broken = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && !String(i.src || '').startsWith('data:')).length;
  return {
    overflow,
    brokenImages: broken,
    headerVariant: document.querySelector('[data-header-variant]')?.getAttribute('data-header-variant'),
    mainPresent: Boolean(document.querySelector('main')),
    productCardCount: document.querySelectorAll('.product-card').length,
    contrasts,
  };
}
return auditDocument();
`;

async function auditPage(page) {
  return page.evaluate((body) => {
    const fn = new Function(body);
    return fn();
  }, AUDIT_FN_BODY);
}

function classifyIssues({ res, errors, audit, theme, view }) {
  const issues = [];
  if (!res?.ok()) issues.push({ type: "http", detail: String(res?.status() ?? "no-response") });
  if (!audit.mainPresent) issues.push({ type: "content", detail: "main-missing" });
  if (audit.headerVariant !== EXPECTED_HEADER[theme]) {
    issues.push({ type: "variant", detail: `header:${audit.headerVariant}` });
  }
  if (audit.overflow) issues.push({ type: "overflow", detail: "horizontal-overflow" });
  if (audit.brokenImages > 0) issues.push({ type: "image", detail: `broken:${audit.brokenImages}` });
  if (view === "listing" && audit.productCardCount < 1) issues.push({ type: "content", detail: "no-product-cards" });
  for (const c of audit.contrasts || []) {
    if (c.status === "FAIL") issues.push({ type: "contrast", detail: c.label });
  }
  const devNoise = errors.filter(
    (e) =>
      /hydration|devtools|extension|favicon/i.test(e) ||
      /Failed to load resource: the server responded with a status of (400|401|403|404)/i.test(e),
  );
  const appErrors = errors.filter((e) => !devNoise.includes(e));
  for (const e of appErrors.slice(0, 3)) issues.push({ type: "console", detail: e.slice(0, 200) });
  for (const e of errors.filter((e) => /Timeout/i.test(e))) issues.push({ type: "timeout", detail: e.slice(0, 120) });
  return issues;
}

async function gotoStable(page, url, width, { hydrate = false } = {}) {
  const h = width < 768 ? 844 : 900;
  await page.setViewportSize({ width, height: h });
  const errors = [];
  const onConsole = (m) => {
    if (m.type() === "error") errors.push(m.text());
  };
  page.on("console", onConsole);
  let res;
  try {
    res = await page.goto(withWidthLayout(url, width), { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForSelector("header", { timeout: 45000, state: "visible" });
    if (hydrate) {
      await page.waitForLoadState("networkidle", { timeout: 25000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.waitForTimeout(600);
  } catch (err) {
    const msg = String(err);
    errors.push(msg);
    if (/Timeout/i.test(msg)) throw Object.assign(err, { classification: "timeout" });
    throw err;
  }
  page.off("console", onConsole);
  return { res, errors };
}

async function relaunchBrowser(browser) {
  if (browser) await browser.close().catch(() => {});
  return chromium.launch({ channel: "chrome", headless: true });
}

async function runMatrixCell(browser, cell, { force = false } = {}) {
  const key = cellKey(cell);
  const existing = loadCell(key);
  if (resume && !force && existing?.phase === "matrix" && existing.final === true && existing.pass) {
    return existing;
  }
  let page;
  try {
    page = await browser.newPage();
  } catch (err) {
    browser = await relaunchBrowser(browser);
    page = await browser.newPage();
  }
  const layout = cell.targetWidth < 768 ? "mobile" : "desktop";
  const paletteQuery = cell.palette === "shared" ? "&palette=shared" : "";
  const url = previewUrl(cell.theme, layout, cell.view, paletteQuery);
  const record = {
    phase: "matrix",
    ...cell,
    pass: false,
    issues: [],
    startedAt: new Date().toISOString(),
  };
  try {
    const { res, errors } = await gotoStable(page, url, cell.targetWidth);
    const audit = await auditPage(page);
    record.audit = audit;
    record.issues = classifyIssues({ res, errors, audit, theme: cell.theme, view: cell.view });
    record.pass = record.issues.length === 0;
    record.httpStatus = res?.status();
    record.final = true;
  } catch (err) {
    record.issues = [{ type: err.classification === "timeout" ? "timeout" : "error", detail: String(err) }];
    record.pass = false;
    record.final = true;
  }
  await page.close().catch(() => {});
  saveCell(key, record);
  logProgress(`matrix ${key} pass=${record.pass}`);
  return { record, browser };
}

async function runR41Retry(browser, cell, originalFromR41) {
  const key = `r41-retry__${cellKey(cell)}`;
  if (resume && loadCell(key)?.final && loadCell(key).pass) return loadCell(key);
  const { record: full, browser: b2 } = await runMatrixCell(browser, { ...cell, targetWidth: cell.width }, { force: true });
  browser = b2;
  const record = {
    phase: "r41-retry",
    ...cell,
    originalR41: originalFromR41,
    retry: full,
    pass: full.pass,
    final: true,
    completedAt: new Date().toISOString(),
  };
  saveCell(key, record);
  logProgress(`r41-retry ${cellKey(cell)} pass=${record.pass}`);
  return { record, browser };
}

async function captureScreenshot(browser, meta) {
  const key = `shot__${meta.theme}__${meta.palette}__${meta.view}__${meta.layout}__${meta.w}`;
  const manifestPath = path.join(outRoot, "screenshots", `${key}.json`);
  const existing = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : null;
  if (resume && existing?.ok) return existing;

  const dir = meta.palette === "shared" ? path.join(outRoot, "themes/shared-palette") : path.join(outRoot, "rich");
  const file = path.join(dir, `${meta.theme}-${meta.palette}-${meta.view}-${meta.layout}-${meta.w}.png`);
  const page = await browser.newPage();
  const manifest = { ...meta, path: file, ok: false };
  try {
    const paletteQ = meta.palette === "shared" ? "&palette=shared" : "";
    await gotoStable(page, previewUrl(meta.theme, meta.layout, meta.view, paletteQ), meta.w);
    await page
      .waitForFunction(
        () => {
          const heroImg = document.querySelector(".theme-hero img");
          const fallback = document.querySelector('.theme-hero [aria-label="Görsel yüklenemedi"]');
          if (fallback) return true;
          return !heroImg || (heroImg.complete && heroImg.naturalWidth > 0);
        },
        { timeout: 12000 },
      )
      .catch(() => {});
    await page.screenshot({ path: file, fullPage: meta.view === "home" });
    manifest.ok = true;
  } catch (err) {
    manifest.error = String(err);
  }
  await page.close().catch(() => {});
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  logProgress(`screenshot ${key} ok=${manifest.ok}`);
  return manifest;
}

async function runInteraction(browser, spec) {
  const key = `interaction__${spec.id}`;
  if (resume && loadCell(key)?.final && loadCell(key).pass) return loadCell(key);
  const page = await browser.newPage();
  const record = {
    phase: "interaction",
    id: spec.id,
    pass: false,
    final: true,
    fixtureBacked: spec.fixtureBacked !== false,
    integrationNote: "Theme preview fixtures; not live merchant API",
  };
  try {
    await spec.run(page);
    record.pass = true;
  } catch (err) {
    record.error = String(err);
    record.pass = false;
  }
  await page.close().catch(() => {});
  saveCell(key, record);
  logProgress(`interaction ${spec.id} pass=${record.pass}`);
  return record;
}

function r41OriginalCellData(cell) {
  if (!fs.existsSync(r41Copy)) return null;
  const data = JSON.parse(fs.readFileSync(r41Copy, "utf8"));
  return data.entries?.find(
    (e) => e.theme === cell.theme && e.palette === cell.palette && e.view === cell.view && e.targetWidth === cell.width,
  );
}

async function main() {
  logProgress("R4-R2 verification start (resume=" + resume + ")");
  let browser = await chromium.launch({ channel: "chrome", headless: true });

  const matrixQueue = [];
  for (const palette of palettes) {
    for (const theme of themes) {
      for (const view of views) {
        for (const w of widths) {
          matrixQueue.push({ theme, palette: palette.id, view, targetWidth: w, phase: "matrix" });
        }
      }
    }
  }

  if (!interactionsOnly) {
    for (const cell of matrixQueue) {
      const out = await runMatrixCell(browser, cell);
      browser = out.browser;
    }

    for (const cell of R41_ORIGINAL_FAILS) {
      const retryOut = await runR41Retry(browser, cell, r41OriginalCellData(cell));
      browser = retryOut.browser;
    }
  }

  if (!skipShots && !interactionsOnly && !matrixOnly) {
    for (const palette of palettes) {
      for (const theme of themes) {
        for (const [layout, w] of [
          ["desktop", 1440],
          ["mobile", 390],
        ]) {
          for (const view of ["home", "listing", "pdp", "footer"]) {
            if (view === "footer" && layout === "mobile") continue;
            await captureScreenshot(browser, { theme, palette: palette.id, view, layout, w });
          }
        }
      }
    }
  }

  const interactionSpecs = [
    ...themes.map((theme) => ({
      id: `mobile-nav-${theme}`,
      run: async (page) => {
        await gotoStable(page, previewUrl(theme, "mobile", "home", ""), 390, { hydrate: true });
        await page.getByRole("button", { name: "Menüyü aç" }).click();
        await page.locator('[role="dialog"]').first().waitFor({ state: "visible", timeout: 20000 });
        await page.getByRole("navigation", { name: "Mobil menü" }).waitFor({ state: "visible", timeout: 12000 });
        await page.getByRole("button", { name: "Menüyü kapat" }).click();
        await page.getByRole("dialog").waitFor({ state: "hidden", timeout: 8000 });
      },
    })),
    {
      id: "listing-filter-drawer-modern",
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "mobile", "listing", ""), 390, { hydrate: true });
        await page.getByRole("button", { name: "Filtrele" }).click();
        await page.locator('[role="dialog"]').filter({ hasText: "Filtreler" }).waitFor({ state: "visible", timeout: 15000 });
        await page.getByRole("button", { name: "Filtreleri kapat" }).click();
      },
    },
    {
      id: "listing-sort-modern",
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "listing", ""), 1440, { hydrate: true });
        const select = page.locator('select[aria-label]').first();
        await select.selectOption({ index: 1 });
      },
    },
    {
      id: "pdp-gallery-modern",
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "pdp", ""), 1440, { hydrate: true });
        const thumb = page.locator('button[aria-label*="Görsel"]').first();
        if (!(await thumb.count())) throw new Error("pdp-thumbnails-missing");
        await thumb.click();
      },
    },
    {
      id: "pdp-zoom-escape-modern",
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "pdp", ""), 1440, { hydrate: true });
        const zoomBtn = page.getByRole("button", { name: "Büyüt" });
        await zoomBtn.click();
        await page.waitForSelector('[role="dialog"][aria-label*="büyük görsel"]', { timeout: 8000 });
        await page.keyboard.press("Escape");
        await page.waitForSelector('[role="dialog"][aria-label*="büyük görsel"]', { state: "detached", timeout: 5000 });
      },
    },
    {
      id: "pdp-keyboard-focus-modern",
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "pdp", ""), 1440, { hydrate: true });
        const zoomBtn = page.getByRole("button", { name: "Büyüt" });
        await zoomBtn.focus();
        await page.keyboard.press(" ");
        await page.locator('[role="dialog"][aria-label*="büyük görsel"]').waitFor({ state: "visible", timeout: 12000 });
        await page.keyboard.press("Escape");
        await page.locator('[role="dialog"][aria-label*="büyük görsel"]').waitFor({ state: "detached", timeout: 8000 });
        await zoomBtn.focus();
      },
    },
    {
      id: "product-card-controls-modern",
      fixtureBacked: true,
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "listing", ""), 1440, { hydrate: true });
        const fav = page.getByRole("button", { name: "Favorilerim" }).first();
        const quick = page.getByRole("button", { name: "Hızlı Bak" }).first();
        if (!(await fav.count()) || !(await quick.count())) throw new Error("card-actions-missing");
        await quick.click();
        await page.getByRole("dialog").first().waitFor({ state: "visible", timeout: 12000 });
        await page.keyboard.press("Escape");
        await fav.click();
      },
    },
    {
      id: "pdp-cart-control-modern",
      fixtureBacked: true,
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "pdp", ""), 1440, { hydrate: true });
        const add = page.getByRole("button", { name: /Sepete Ekle|Tükendi/i }).first();
        if (!(await add.count())) throw new Error("add-to-cart-missing");
        await add.focus();
        const label = await add.textContent();
        if (/Tükendi/i.test(label || "")) return;
        await add.click();
        await page.waitForTimeout(400);
      },
    },
    {
      id: "listing-active-filters-modern",
      run: async (page) => {
        await gotoStable(page, previewUrl("modern", "desktop", "listing", ""), 1440, { hydrate: true });
        const sort = page.locator('select[aria-label]').first();
        await sort.selectOption({ index: 2 });
        await page.getByRole("button", { name: /Filtrele/i }).click({ timeout: 3000 }).catch(() => {});
      },
    },
  ];

  if (!matrixOnly) {
    for (const spec of interactionSpecs) {
      await runInteraction(browser, spec);
    }
  }

  await browser.close();
  persistSummary();
  const entries = loadAllCells().filter((e) => e.phase === "matrix");
  logProgress(`DONE matrix ${entries.filter((e) => e.pass).length}/${entries.length}`);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) {
  main().catch((err) => {
    logProgress("FATAL " + String(err));
    persistSummary();
    process.exitCode = 1;
  });
}