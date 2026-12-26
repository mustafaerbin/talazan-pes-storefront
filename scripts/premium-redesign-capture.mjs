#!/usr/bin/env node
/**
 * Premium redesign R2 — ekran görüntüsü + otomatik doğrulama.
 *  - fontlar, görseller decode, tüm bölümler için scroll, reduced-motion
 *  - tam sayfa: viewport yüksekliği sayfa yüksekliğine eşitlenir (sticky sidebar ve vh tabanlı yükseklikler stabil)
 *  - matris: 9 genişlik x 3 tema için assertion'lar -> matrix-assertions.json
 */
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const evidenceRoot =
  process.env.PREMIUM_EVIDENCE_DIR ||
  path.join(__dirname, "../../talazan-pes-ui/docs/storefront-premium-redesign-evidence/r3");
const base = process.env.STOREFRONT_URL || "http://localhost:23002";
const themes = (process.env.PREMIUM_THEMES || "mega-market,studio,sidebar").split(",");
const breakpoints = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const mode = process.env.PREMIUM_MODE || "shots"; // shots | matrix | matrix-full | digest | all

const url = (theme, { width, view = "home", scenario = "identical", stress = false, palette = false }) =>
  `${base}/dev/theme-preview?theme=${theme}&layout=${width <= 430 ? "mobile" : "desktop"}&content=rich&capture=1&view=${view}&scenario=${scenario}${stress ? "&stress=1" : ""}${palette ? "&palette=shared" : ""}`;

const shots = [
  { name: "home-desktop-1440", width: 1440, height: 900, full: true, scenario: "recommended", dir: "desktop" },
  { name: "home-viewport-1440", width: 1440, height: 900, full: false, scenario: "recommended", dir: "desktop" },
  { name: "home-identical-1440", width: 1440, height: 900, full: true, scenario: "identical", dir: "desktop" },
  { name: "home-identical-viewport-1440", width: 1440, height: 900, full: false, scenario: "identical", dir: "desktop" },
  { name: "home-mobile-390", width: 390, height: 844, full: true, scenario: "recommended", dir: "mobile" },
  { name: "home-identical-mobile-390", width: 390, height: 844, full: true, scenario: "identical", dir: "mobile" },
  { name: "home-tablet-768", width: 768, height: 1024, full: false, scenario: "identical", dir: "tablet" },
  { name: "home-desktop-1920", width: 1920, height: 1080, full: false, scenario: "identical", dir: "desktop" },
  { name: "listing-desktop", width: 1440, height: 900, full: false, view: "listing", dir: "desktop" },
  { name: "pdp-desktop", width: 1440, height: 900, full: false, view: "pdp", dir: "desktop" },
  { name: "footer", width: 1440, height: 900, full: false, view: "footer", dir: "desktop" },
];

async function settle(page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  const h0 = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < h0; y += Math.floor(vh * 0.7)) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(180);
  }
  await page.evaluate(async () => {
    const imgs = [...document.images];
    imgs.forEach((i) => (i.loading = "eager"));
    await Promise.all(
      imgs.map((img) =>
        img.decode ? img.decode().catch(() => undefined) : Promise.resolve(),
      ),
    );
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

async function open(page, theme, opts, collect = null) {
  if (collect) {
    collect.consoleErrors = collect.consoleErrors ?? [];
    collect.pageErrors = collect.pageErrors ?? [];
    page.on("console", (msg) => {
      if (msg.type() === "error") collect.consoleErrors.push(msg.text().slice(0, 240));
    });
    page.on("pageerror", (err) => collect.pageErrors.push(String(err).slice(0, 240)));
  }
  await page.setViewportSize({ width: opts.width, height: opts.height ?? 900 });
  await page.goto(url(theme, opts), { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector("header", { timeout: 60000 });
  // Yalnızca Next.js geliştirme katmanı (dev overlay) gizlenir; mağaza bileşenlerine dokunulmaz.
  await page.addStyleTag({ content: "nextjs-portal{display:none !important}" });
  await page.waitForTimeout(1800);
  await settle(page);
}

async function fullPageShot(page, file) {
  const { width, height } = page.viewportSize();
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height: Math.min(h, 12000) });
  await page.waitForTimeout(1200);
  await settle(page);
  await page.screenshot({ path: file, fullPage: false });
  await page.setViewportSize({ width, height });
}

function dirs() {
  for (const d of ["after/desktop", "after/mobile", "after/tablet", "after/matrix", "comparisons", "interactions"]) {
    fs.mkdirSync(path.join(evidenceRoot, d), { recursive: true });
  }
}

async function assertions(page, theme, width) {
  return page.evaluate(
    ({ theme }) => {
      const out = {};
      out.docOverflow = document.documentElement.scrollWidth - window.innerWidth;
      const inter = (a, b) => {
        const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        return x > 2 && y > 2;
      };
      const header = document.querySelector("header");
      const els = header
        ? [...header.querySelectorAll("a, button, input")].filter((e) => {
            const r = e.getBoundingClientRect();
            const cs = getComputedStyle(e);
            return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
          })
        : [];
      const overlaps = [];
      for (let i = 0; i < els.length; i++) {
        for (let j = i + 1; j < els.length; j++) {
          if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
          if (els[i].closest('form') && els[i].closest('form') === els[j].closest('form')) continue;
          if (inter(els[i].getBoundingClientRect(), els[j].getBoundingClientRect())) {
            overlaps.push([
              (els[i].getAttribute("aria-label") || els[i].textContent || "").trim().slice(0, 24),
              (els[j].getAttribute("aria-label") || els[j].textContent || "").trim().slice(0, 24),
            ]);
          }
        }
      }
      out.headerOverlaps = overlaps;
      const input = header?.querySelector("input");
      if (input && input.getBoundingClientRect().width > 0) {
        const form = input.closest("form");
        const icon = form?.querySelector("svg");
        const pad = parseFloat(getComputedStyle(input).paddingLeft);
        const ir = input.getBoundingClientRect();
        const sr = icon?.getBoundingClientRect();
        out.searchIconCollision = sr ? sr.right > ir.left + pad + 1 && sr.left < ir.left + ir.width / 2 : false;
        out.searchPaddingLeft = pad;
      }
      const imgs = [...document.images].filter((i) => i.getBoundingClientRect().width > 0);
      out.imagesTotal = imgs.length;
      out.imagesBroken = imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc.slice(-60));
      out.imagesSmall = imgs
        .filter((i) => i.naturalWidth > 0 && i.naturalWidth < i.clientWidth * 0.5)
        .map((i) => `${i.currentSrc.slice(-50)} ${i.naturalWidth}<${i.clientWidth}`);
      const stack = document.querySelector(".theme-home-stack");
      const empties = [];
      if (stack) {
        for (const child of stack.children) {
          const r = child.getBoundingClientRect();
          const hasMedia = child.querySelector("img, svg, video");
          if (r.height > 96 && !child.innerText.trim() && !hasMedia) empties.push(Math.round(r.height));
        }
      }
      out.emptySections = empties;
      const heroImg = document.querySelector(".theme-hero img");
      const hero = document.querySelector(".theme-hero");
      if (hero && heroImg && theme === "studio") {
        const hr = hero.getBoundingClientRect();
        const ir = heroImg.getBoundingClientRect();
        out.heroGapBottom = Math.round(hr.bottom - ir.bottom);
        out.heroGapSides = Math.round(Math.abs(hr.width - ir.width));
      }
      const quick = document.querySelector(".product-card");
      out.productCards = document.querySelectorAll(".product-card").length;
      out.productAction = quick ? !!quick.querySelector("button[aria-label]") : false;
      return out;
    },
    { theme },
  );
}

async function interactions(page, theme, width) {
  const res = {};
  await page.evaluate(() => window.scrollTo(0, 0));
  const menuBtn = page.getByRole("button", { name: "Menüyü aç" });
  if ((await menuBtn.count()) && (await menuBtn.first().isVisible())) {
    const close = page.getByRole("button", { name: "Menüyü kapat" }).first();
    for (let attempt = 0; attempt < 3; attempt++) {
      await menuBtn.first().click();
      await page.waitForTimeout(700);
      if (await close.isVisible()) break;
    }
    res.mobileMenuOpened = await close.isVisible();
    if (res.mobileMenuOpened) {
      await page.screenshot({ path: path.join(evidenceRoot, "interactions", `${theme}-${width}-menu.png`) });
      await close.click();
      await page.waitForTimeout(300);
    }
  } else res.mobileMenuOpened = null;
  const trig = page.locator(".premium-faq button[aria-expanded]");
  if ((await trig.count()) > 1) {
    const t = trig.nth(1);
    await t.scrollIntoViewIfNeeded();
    await t.click();
    await page.waitForTimeout(400);
    res.faqExpanded = (await t.getAttribute("aria-expanded")) === "true";
  } else res.faqExpanded = null;
  await page.keyboard.press("Tab");
  res.keyboardFocusVisible = await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body);
  return res;
}

dirs();
const browser = await chromium.launch({ channel: "chrome", headless: true });

if (mode === "shots" || mode === "all") {
  for (const theme of themes) {
    for (const s of shots) {
      const page = await browser.newPage();
      await open(page, theme, s);
      const file = path.join(evidenceRoot, "after", s.dir, `${theme}-${s.name}.png`);
      if (s.full) await fullPageShot(page, file);
      else await page.screenshot({ path: file });
      console.log("wrote", file);
      await page.close();
    }
  }
}

if (mode === "matrix" || mode === "all") {
  const report = {};
  for (const width of breakpoints) {
    for (const theme of themes) {
      const page = await browser.newPage();
      await open(page, theme, { width, height: width <= 430 ? 844 : 900 });
      const a = await assertions(page, theme, width);
      await page.screenshot({ path: path.join(evidenceRoot, "after/matrix", `${theme}-${width}.png`) });
      a.interactions = await interactions(page, theme, width);
      report[`${theme}@${width}`] = a;
      console.log("matrix", theme, width, JSON.stringify({ o: a.docOverflow, h: a.headerOverlaps.length, e: a.emptySections.length, b: a.imagesBroken.length }));
      await page.close();
    }
  }
  fs.writeFileSync(path.join(evidenceRoot, "matrix-assertions.json"), JSON.stringify(report, null, 2));
}

if (mode === "matrix-full" || mode === "all") {
  const views = ["home", "listing", "pdp"];
  const scenarios = ["identical", "recommended"];
  const report = { cells: [], summary: { total: 0, issues: 0 } };
  for (const theme of themes) {
    for (const width of breakpoints) {
      for (const view of views) {
        const scenarioList = view === "home" ? scenarios : ["recommended"];
        for (const scenario of scenarioList) {
          const page = await browser.newPage();
          const cellId = `${theme}@${width}@${view}@${scenario}`;
          const collect = { consoleErrors: [], pageErrors: [] };
          await open(page, theme, { width, height: width <= 430 ? 844 : 900, view, scenario }, collect);
          const a = await assertions(page, theme, width);
          const issues =
            a.docOverflow > 2 ||
            a.headerOverlaps.length > 0 ||
            a.imagesBroken.length > 0 ||
            a.emptySections.length > 0;
          const entry = { id: cellId, theme, width, view, scenario, ...a, consoleErrors: collect.consoleErrors, pageErrors: collect.pageErrors };
          report.cells.push(entry);
          report.summary.total += 1;
          if (issues) report.summary.issues += 1;
          if (width === 1440 && view === "home" && scenario === "recommended") {
            await page.screenshot({ path: path.join(evidenceRoot, "after/matrix", `${cellId}.png`) });
          }
          await page.close();
        }
      }
    }
  }
  fs.writeFileSync(path.join(evidenceRoot, "matrix-full-assertions.json"), JSON.stringify(report, null, 2));
}

if (mode === "digest" || mode === "all") {
  const page = await browser.newPage();
  const digests = {};
  for (const theme of themes) {
    await open(page, theme, { width: 1440, height: 900, scenario: "identical" });
    digests[theme] = await page.locator("[data-identical-payload-digest]").first().getAttribute("data-identical-payload-digest");
  }
  fs.writeFileSync(path.join(evidenceRoot, "identical-payload-digests.json"), JSON.stringify(digests, null, 2));
  await page.close();
}


if (mode === "extras" || mode === "all") {
  fs.mkdirSync(path.join(evidenceRoot, "after/sections"), { recursive: true });
  fs.mkdirSync(path.join(evidenceRoot, "after/regression"), { recursive: true });
  for (const theme of themes) {
    const page = await browser.newPage();
    await open(page, theme, { width: 1440, height: 900, scenario: "identical", palette: true });
    await page.screenshot({ path: path.join(evidenceRoot, "after/desktop", `${theme}-shared-palette-viewport.png`) });
    await page.close();
    const p2 = await browser.newPage();
    await open(p2, theme, { width: 1440, height: 900, scenario: "identical" });
    for (const [name, sel] of [["faq", ".premium-faq"], ["steps", ".premium-process-steps"], ["footer", "footer"], ["cards", ".product-card >> nth=0"]]) {
      const loc = p2.locator(sel).first();
      if (await loc.count()) {
        await loc.scrollIntoViewIfNeeded();
        await p2.waitForTimeout(300);
        const target = name === "cards" ? p2.locator(".product-card").first().locator("xpath=ancestor::div[contains(@class,'grid')][1]") : loc;
        await target.first().screenshot({ path: path.join(evidenceRoot, "after/sections", `${theme}-${name}.png`) });
      }
    }
    await p2.close();
  }
  for (const theme of ["modern", "minimal", "fashion", "electronics", "cosmetics", "mega-market", "studio", "sidebar", "tech-hub", "boutique"]) {
    const page = await browser.newPage();
    await open(page, theme, { width: 1440, height: 900, scenario: "recommended" });
    await page.screenshot({ path: path.join(evidenceRoot, "after/regression", `${theme}-viewport.png`) });
    await page.close();
    console.log("regression", theme);
  }
}

await browser.close();
console.log("capture done", evidenceRoot);
