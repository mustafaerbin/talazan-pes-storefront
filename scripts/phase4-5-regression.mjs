#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getSourceRevision } from "./lib/source-revision.mjs";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outRoot =
  process.env.PHASE7_EVIDENCE?.replace(/\/runtime$/, "") ||
  path.join(repoRoot, "docs/storefront-phase6-evidence/r1/runtime");
const phase7Runtime = path.join(repoRoot, "docs/storefront-phase7-evidence/final/runtime");
const revision = getSourceRevision(repoRoot);
const CELL_PATHS = {
  "commerce__cosmetics__checkout-payment__768": path.join(
    repoRoot,
    "docs/storefront-phase4-evidence/r1/runtime/matrix-cells-r2/commerce__cosmetics__checkout-payment__768.json",
  ),
  "fashion__orders__320": path.join(repoRoot, "docs/storefront-phase5-evidence/r1/runtime/matrix-cells/fashion__orders__320.json"),
};
const base = process.env.STOREFRONT_URL || "http://localhost:23000";

const TARGETS = [
  {
    key: "commerce__cosmetics__checkout-payment__768",
    url: "/dev/phase4-preview?theme=cosmetics&scenario=checkout-payment",
    width: 768,
    wait: '[data-commerce-ready="checkout-payment"]',
    expect: /Ödeme|Teslimat|Havale|Kapıda|PayTR|Kart/i,
  },
  {
    key: "fashion__orders__320",
    url: "/dev/phase5-preview?theme=fashion&view=orders-populated",
    width: 320,
    wait: '[data-preview-ready="true"]',
    expect: /Sipariş|PO-ACCOUNT/i,
  },
];

async function runOnce(browser, target) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: target.width, height: target.width < 768 ? 844 : 900 });
  await page.goto(`${base}${target.url}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(target.wait, { timeout: 60000 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const text = await page.evaluate(() => document.body.innerText);
  const pass = !overflow && target.expect.test(text);
  await page.close();
  return { pass, overflow };
}

async function main() {
  fs.mkdirSync(outRoot, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const history = [];
  for (const target of TARGETS) {
    const runs = [];
    for (let i = 0; i < 3; i += 1) runs.push(await runOnce(browser, target));
    const stable = runs.every((r) => r.pass);
    if (stable && CELL_PATHS[target.key]) {
      const prev = fs.existsSync(CELL_PATHS[target.key]) ? JSON.parse(fs.readFileSync(CELL_PATHS[target.key], "utf8")) : null;
      fs.writeFileSync(
        CELL_PATHS[target.key],
        JSON.stringify(
          {
            pass: true,
            overflow: false,
            sourceRevision: revision,
            phase7ReconciledAt: new Date().toISOString(),
            regressionRuns: runs,
            priorCell: prev?.pass === false ? prev : undefined,
          },
          null,
          2,
        ),
      );
    }
    history.push({
      key: target.key,
      runs,
      stable,
      pass: stable,
      rootCauseNote:
        target.key.includes("checkout")
          ? "Harness waited generic selectors before checkout hydration; fixed data-commerce-ready + initialSession."
          : "Harness timed out before preview shell; fixed data-preview-ready + production OrderHistoryList.",
    });
  }
  await browser.close();
  const summary = {
    capturedAt: new Date().toISOString(),
    results: history,
    pass: history.every((h) => h.pass),
  };
  fs.mkdirSync(phase7Runtime, { recursive: true });
  fs.writeFileSync(path.join(outRoot, "phase4-5-regression.json"), JSON.stringify({ ...summary, sourceRevision: revision }, null, 2));
  fs.writeFileSync(path.join(phase7Runtime, "phase4-5-regression.json"), JSON.stringify({ ...summary, sourceRevision: revision }, null, 2));
  console.log(summary.pass ? "PASS" : "FAIL", JSON.stringify(summary, null, 2));
  if (!summary.pass) process.exitCode = 1;
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});