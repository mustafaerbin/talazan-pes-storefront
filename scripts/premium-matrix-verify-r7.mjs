#!/usr/bin/env node
/**
 * R6 — tema önizleme matris doğrulaması (/tema-onizleme, cerceve=1).
 * Başarısız hücreler için ekran görüntüsü; compact JSON çıktı.
 */
import { chromium } from "playwright-core";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  aggregateMatrixCellResult,
  aggregateNegativeControlResult,
} from "./lib/matrix-cell-result.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = (process.env.STOREFRONT_URL || "http://localhost:23001").replace(/\/+$/, "");
const evidenceRoot =
  process.env.R6_EVIDENCE_DIR ||
  path.join(__dirname, "../../talazan-pes-ui/docs/storefront-premium-experience-evidence/r7");

const PREMIUM_THEMES = (process.env.PREMIUM_THEMES || "mega-market,studio,sidebar").split(",").map((s) => s.trim());
const ALL_THEMES = (
  process.env.ALL_THEMES ||
  "minimal,modern,fashion,electronics,cosmetics,mega-market,studio,sidebar,tech-hub,boutique"
)
  .split(",")
  .map((s) => s.trim());
const MATRIX_A_WIDTHS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const MATRIX_B_WIDTHS = [390, 768, 1440];
const PDP_SLUG = "rich-urun-1";
const RUN = process.env.R5_MATRIX_RUN || "all"; // all | a | b | negative | targeted
const R6_FAIL_IDS = (() => {
  try {
    const root = path.join(__dirname, "../../talazan-pes-ui/docs/storefront-premium-experience-evidence/r6");
    const a = JSON.parse(fs.readFileSync(path.join(root, "matrix108.json"), "utf8"));
    const b = JSON.parse(fs.readFileSync(path.join(root, "matrix90.json"), "utf8"));
    return new Set([...a.results, ...b.results].filter((r) => !r.ok).map((r) => r.id));
  } catch {
    return null;
  }
})();

function filterTargetCells(cells) {
  if (RUN !== "targeted" || !R6_FAIL_IDS) return cells;
  return cells.filter((c) => R6_FAIL_IDS.has(c.id));
}

function qScenario(scenario) {
  return scenario === "identical" ? "senaryo=ayni" : "";
}

function buildPath(theme, { view = "home", scenario = "recommended" } = {}) {
  const enc = encodeURIComponent(theme);
  if (view === "home") {
    const qs = qScenario(scenario);
    return `/tema-onizleme/${enc}${qs ? `?${qs}` : ""}`;
  }
  if (view === "listing") {
    const basePath = `/tema-onizleme/${enc}/ara`;
    const qs = qScenario(scenario);
    return qs ? `${basePath}?${qs}` : basePath;
  }
  const basePath = `/tema-onizleme/${enc}/urun/${encodeURIComponent(PDP_SLUG)}`;
  const qs = qScenario(scenario);
  return qs ? `${basePath}?${qs}` : basePath;
}

function withCerceve(pathname) {
  const u = new URL(pathname, base);
  u.searchParams.set("cerceve", "1");
  return u.pathname + u.search;
}

const MATRIX_A_SCENARIOS = [
  { id: "home-recommended", view: "home", scenario: "recommended" },
  { id: "home-identical", view: "home", scenario: "identical" },
  { id: "listing-recommended", view: "listing", scenario: "recommended" },
  { id: "pdp-recommended", view: "pdp", scenario: "recommended" },
];

async function evaluateCell(page, expected) {
  return page.evaluate((exp) => {
    const out = { domOk: true, reasons: [] };
    const fail = (r) => {
      out.domOk = false;
      out.reasons.push(r);
    };
    if (document.querySelector('[data-storefront-page="not-found"]')) fail("not-found-marker");
    const ready = document.querySelector('[data-theme-demo-ready="true"]');
    if (!ready) fail("missing-theme-demo-ready");
    const expectedTheme = ready?.getAttribute("data-expected-theme-code");
    if (expectedTheme !== exp.theme) fail(`theme-mismatch-attr:${expectedTheme}`);
    const applied = document.querySelector("[data-theme]")?.getAttribute("data-theme");
    if (applied !== exp.theme) fail(`theme-mismatch-dom:${applied}`);
    const view = ready?.getAttribute("data-theme-demo-view");
    if (view !== exp.view) fail(`view-mismatch:${view}`);
    const scenario = ready?.getAttribute("data-theme-demo-scenario");
    if (scenario !== exp.scenario) fail(`scenario-mismatch:${scenario}`);
    if (!document.querySelector("header")) fail("missing-header");
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    out.docOverflow = overflow;
    if (overflow > 1) fail(`horizontal-overflow:${overflow}`);
    if (Math.abs(window.innerWidth - exp.width) > 2) fail(`viewport-width:${window.innerWidth}`);
    if (exp.view === "listing") {
      const cards = document.querySelectorAll(".product-card");
      out.productCardCount = cards.length;
      if (cards.length < 1) fail("listing-no-product-cards");
    }
    if (exp.view === "pdp") {
      const title = document.querySelector("h1");
      if (!title?.textContent?.trim()) fail("pdp-missing-title");
      const price =
        document.querySelector("[data-product-price], .product-price, [class*='price']") ||
        [...document.querySelectorAll("main *")].find((el) => {
          const t = el.textContent ?? "";
          return (t.includes("₺") || /\bTL\b/.test(t)) && t.replace(/\s/g, "").length <= 24;
        });
      if (!price) fail("pdp-missing-price");
      const galleryImg = document.querySelector("main img, .product-card__media img, [data-product-gallery] img");
      if (!galleryImg) fail("pdp-missing-gallery");
      const cta = document.querySelector("[data-product-purchase-cta]");
      if (!cta) fail("pdp-missing-purchase-cta");
    }
    if (exp.view === "home") {
      const sections = document.querySelectorAll("main section, main [data-section], .theme-home-stack > *");
      out.sectionLikeCount = sections.length;
      if (sections.length < 1) fail("home-missing-sections");
    }
    return out;
  }, expected);
}

async function runCell(browser, cell, screenshotDir) {
  const collect = { consoleErrors: [], failedResponses: [] };
  const page = await browser.newPage();
  await page.setViewportSize({ width: cell.width, height: cell.height ?? 900 });
  page.on("console", (msg) => {
    if (msg.type() === "error") collect.consoleErrors.push(msg.text().slice(0, 200));
  });
  page.on("response", (res) => {
    const url = res.url();
    if (res.status() >= 400 && url.startsWith(base)) {
      collect.failedResponses.push({ status: res.status(), url: url.slice(0, 180) });
    }
  });

  const pathOnly = withCerceve(buildPath(cell.theme, cell));
  const url = `${base}${pathOnly}`;
  let mainStatus = null;
  try {
    const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
    mainStatus = resp?.status() ?? null;
    await page.waitForSelector('[data-theme-demo-ready="true"]', { timeout: 60000 });
    await page.waitForSelector("header", { timeout: 30000 });
    await page.waitForTimeout(600);
    const finalUrl = page.url();
    const domEval = await evaluateCell(page, {
      theme: cell.theme,
      view: cell.view,
      scenario: cell.scenario,
      width: cell.width,
    });
    const agg = aggregateMatrixCellResult({
      documentOk: domEval.domOk,
      reasons: domEval.reasons,
      mainStatus,
      finalUrl,
      theme: cell.theme,
      failedResponses: collect.failedResponses,
      consoleErrors: collect.consoleErrors,
      metrics: {
        docOverflow: domEval.docOverflow,
        productCardCount: domEval.productCardCount,
        sectionLikeCount: domEval.sectionLikeCount,
      },
    });

    const result = {
      id: cell.id,
      theme: cell.theme,
      width: cell.width,
      view: cell.view,
      scenario: cell.scenario,
      url,
      finalUrl,
      mainStatus,
      ok: agg.accepted,
      reasons: agg.reasons,
      metrics: agg.metrics,
      consoleErrors: collect.consoleErrors.slice(0, 5),
      failedResponses: collect.failedResponses.slice(0, 8),
    };

    if (!agg.accepted) {
      fs.mkdirSync(screenshotDir, { recursive: true });
      const shot = path.join(screenshotDir, `${cell.id}.png`);
      await page.screenshot({ path: shot, fullPage: false });
      result.screenshot = shot;
    }
    return result;
  } catch (err) {
    fs.mkdirSync(screenshotDir, { recursive: true });
    const shot = path.join(screenshotDir, `${cell.id}-error.png`);
    try {
      await page.screenshot({ path: shot, fullPage: false });
    } catch {
      /* ignore */
    }
    return {
      id: cell.id,
      theme: cell.theme,
      width: cell.width,
      view: cell.view,
      scenario: cell.scenario,
      url,
      ok: false,
      reasons: [String(err).slice(0, 240)],
      screenshot: shot,
      mainStatus,
      consoleErrors: collect.consoleErrors.slice(0, 5),
    };
  } finally {
    await page.close();
  }
}

async function runNegative(browser) {
  const cases = [
    {
      id: "negative-dev-theme-preview-404",
      url: `${base}/dev/theme-preview?theme=modern`,
      expectPassWhen: true,
      probe: async (page) => {
        const nf = await page.$('[data-storefront-page="not-found"]');
        const ready = await page.$('[data-theme-demo-ready="true"]');
        return Boolean(nf) || !ready;
      },
    },
    {
      id: "negative-invalid-theme-coerces-safely",
      url: `${base}${withCerceve("/tema-onizleme/__invalid-theme-code-xyz__")}`,
      expectPassWhen: true,
      probe: async (page) => {
        await page.waitForSelector('[data-theme-demo-ready="true"]', { timeout: 60000, state: "attached" });
        return page.evaluate(() => {
          const ready = document.querySelector('[data-theme-demo-ready="true"]');
          const applied =
            document.documentElement.getAttribute("data-theme") ||
            document.querySelector("[data-theme]")?.getAttribute("data-theme");
          return Boolean(ready) && applied === "modern";
        });
      },
    },
    {
      id: "negative-wrong-theme-assertion",
      url: `${base}${withCerceve(buildPath("modern", { view: "home", scenario: "recommended" }))}`,
      expectPassWhen: true,
      probe: async (page) => {
        const domEval = await evaluateCell(page, {
          theme: "sidebar",
          view: "home",
          scenario: "recommended",
          width: 390,
        });
        return domEval.domOk === false;
      },
    },
  ];
  const out = [];
  for (const c of cases) {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 390, height: 844 });
    let probeResult = false;
    let probeError = null;
    try {
      await page.goto(c.url, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForTimeout(800);
      probeResult = await c.probe(page);
    } catch (err) {
      probeError = String(err).slice(0, 240);
    }
    out.push(aggregateNegativeControlResult(c, probeResult, probeError));
    await page.close();
  }
  return out;
}

async function matrixA(browser) {
  const cells = [];
  for (const theme of PREMIUM_THEMES) {
    for (const width of MATRIX_A_WIDTHS) {
      for (const sc of MATRIX_A_SCENARIOS) {
        cells.push({
          id: `a-${theme}-${width}-${sc.id}`,
          theme,
          width,
          view: sc.view,
          scenario: sc.scenario,
          height: width <= 430 ? 844 : 900,
        });
      }
    }
  }
  const target = filterTargetCells(cells);
  const results = [];
  for (const cell of target) {
    results.push(await runCell(browser, cell, path.join(evidenceRoot, "failures-matrix-a")));
  }
  return results;
}

async function matrixB(browser) {
  const views = [
    { view: "home", scenario: "recommended" },
    { view: "listing", scenario: "recommended" },
    { view: "pdp", scenario: "recommended" },
  ];
  const cells = [];
  for (const theme of ALL_THEMES) {
    for (const width of MATRIX_B_WIDTHS) {
      for (const v of views) {
        cells.push({
          id: `b-${theme}-${width}-${v.view}`,
          theme,
          width,
          view: v.view,
          scenario: v.scenario,
          height: width <= 430 ? 844 : 900,
        });
      }
    }
  }
  const target = filterTargetCells(cells);
  const results = [];
  for (const cell of target) {
    results.push(await runCell(browser, cell, path.join(evidenceRoot, "failures-matrix-b")));
  }
  return results;
}

function summarize(results) {
  const failed = results.filter((r) => !r.ok);
  return {
    total: results.length,
    passed: results.length - failed.length,
    failed: failed.length,
    failIds: failed.map((r) => r.id),
  };
}

async function main() {
  fs.mkdirSync(evidenceRoot, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const meta = {
    generatedAt: new Date().toISOString(),
    storefrontUrl: base,
    run: RUN,
    r4Invalidated: true,
    r4RootCause: "/dev/theme-preview returns notFound() under next start production",
    r5MatrixUnreliable: true,
    r5MatrixRootCause: "evalResult.ok overwrote transport checks; demo 404 prefetch/config",
  };

  let exitCode = 0;
  try {
    if (RUN === "all" || RUN === "negative") {
      const negative = await runNegative(browser);
      meta.negativeControls = {
        ...summarize(negative),
        results: negative,
      };
      fs.writeFileSync(path.join(evidenceRoot, "negative-controls.json"), JSON.stringify(meta.negativeControls, null, 2));
    }
    if (RUN === "all" || RUN === "a" || RUN === "targeted") {
      const resultsA = await matrixA(browser);
      const summaryA = summarize(resultsA);
      const digestA = crypto.createHash("sha256").update(JSON.stringify(resultsA.map((r) => r.ok))).digest("hex");
      fs.writeFileSync(
        path.join(evidenceRoot, "matrix108.json"),
        JSON.stringify({ meta, summary: summaryA, digest: digestA, results: resultsA }, null, 0),
      );
      console.log("matrix108", summaryA);
      if (summaryA.failed > 0) exitCode = 1;
    }
    if (RUN === "all" || RUN === "b" || RUN === "targeted") {
      const resultsB = await matrixB(browser);
      const summaryB = summarize(resultsB);
      const themeWidthHashes = {};
      for (const r of resultsB) {
        if (r.view !== "home") continue;
        const key = `${r.width}`;
        const themeEl = r.theme;
        themeWidthHashes[themeEl] = themeWidthHashes[themeEl] || {};
        themeWidthHashes[themeEl][key] = r.productCardCount ?? r.sectionLikeCount ?? r.ok;
      }
      fs.writeFileSync(
        path.join(evidenceRoot, "matrix90.json"),
        JSON.stringify({ meta, summary: summaryB, themeWidthHashes, results: resultsB }, null, 0),
      );
      console.log("matrix90", summaryB);
      if (summaryB.failed > 0) exitCode = 1;
    }
    if (meta.negativeControls && meta.negativeControls.failed > 0) exitCode = 1;
  } finally {
    await browser.close();
  }
  process.exitCode = exitCode;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});