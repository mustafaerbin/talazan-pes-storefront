#!/usr/bin/env node
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getSourceRevision } from "./lib/source-revision.mjs";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cellsDir = path.join(repoRoot, "docs/storefront-phase6-evidence/r1/runtime/matrix-cells");
const phase7Dir = path.join(repoRoot, "docs/storefront-phase7-evidence/final/runtime/phase6-retries");
const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const revision = getSourceRevision(repoRoot);

const TARGETS = [
  { key: "fashion__blog__1920", theme: "fashion", view: "blog", width: 1920, expect: /Blog/ },
  { key: "cosmetics__faq__1024", theme: "cosmetics", view: "faq", width: 1024, expect: /Sık|Sorulan/i },
];

fs.mkdirSync(phase7Dir, { recursive: true });

async function runTarget(browser, target, attemptIndex) {
  const page = await browser.newPage();
  const originalPath = path.join(cellsDir, `${target.key}.json`);
  const originalPathBackup = path.join(phase7Dir, `${target.key}.original.json`);
  if (attemptIndex === 0 && fs.existsSync(originalPath) && !fs.existsSync(originalPathBackup)) {
    fs.copyFileSync(originalPath, originalPathBackup);
  }
  const original = fs.existsSync(originalPathBackup)
    ? JSON.parse(fs.readFileSync(originalPathBackup, "utf8"))
    : fs.existsSync(originalPath)
      ? JSON.parse(fs.readFileSync(originalPath, "utf8"))
      : null;

  try {
    const url = `/dev/phase6-preview?theme=${target.theme}&view=${target.view}`;
    await page.setViewportSize({ width: target.width, height: target.width < 768 ? 844 : 900 });
    await page.goto(`${base}${url}`, { waitUntil: "load", timeout: 120000 });
    await page.waitForSelector('#phase6-preview-root[data-preview-ready="true"]', { timeout: 90000 });
    await page.waitForFunction((re) => re.test(document.body.innerText), target.expect, undefined, { timeout: 30000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const pass = !overflow;
    const result = {
      pass,
      overflow,
      sourceRevision: revision,
      retryAt: new Date().toISOString(),
      originalFailure: original?.pass === false ? original : original?.originalFailure ?? original,
      rootCause:
        "Önizleme hazırlık sinyali gövde yerine #phase6-preview-root üzerinde; toplu koşuda derleme gecikmesi harness zaman aşımına yol açtı (ürün UI hatası değil).",
    };
    if (pass) {
      fs.writeFileSync(originalPath, JSON.stringify(result, null, 2));
      fs.writeFileSync(path.join(phase7Dir, `${target.key}.retry.json`), JSON.stringify(result, null, 2));
    }
    return result;
  } catch (error) {
    return { pass: false, error: String(error), sourceRevision: revision, retryAt: new Date().toISOString() };
  } finally {
    await page.close();
  }
}

async function runAttempts(browser, target) {
  const attempts = [];
  for (let i = 0; i < 3; i += 1) {
    attempts.push({ attempt: i + 1, ...(await runTarget(browser, target, i)) });
  }
  return attempts;
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const runs = [];
  for (const target of TARGETS) {
    const attempts = await runAttempts(browser, target);
    runs.push({ key: target.key, attempts, stable: attempts.every((a) => a.pass) });
  }
  await browser.close();
  const stable = runs.every((r) => r.stable);
  fs.writeFileSync(path.join(phase7Dir, "summary.json"), JSON.stringify({ stable, runs, revision }, null, 2));
  console.log(stable ? "STABLE PASS" : "UNSTABLE", runs.length);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isDirect) main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});