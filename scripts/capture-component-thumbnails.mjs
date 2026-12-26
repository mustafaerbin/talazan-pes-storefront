#!/usr/bin/env node
import { createHash } from "crypto";
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let THUMBNAIL_CAPTURE_ENTRIES = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "../src/lib/component-preview/thumbnail-capture-manifest.json"),
    "utf8",
  ),
);
if (process.env.THUMB_ONLY) {
  const only = new Set(process.env.THUMB_ONLY.split(",").map((s) => s.trim()));
  THUMBNAIL_CAPTURE_ENTRIES = THUMBNAIL_CAPTURE_ENTRIES.filter((e) => only.has(e.file));
}

const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const theme = process.env.COMPONENT_PREVIEW_THEME || "mega-market";
const VIEW_W = Number(process.env.THUMB_VIEWPORT_WIDTH || 1280);
const VIEW_H = Number(process.env.THUMB_VIEWPORT_HEIGHT || 800);
const outUi = path.join(__dirname, "../../talazan-pes-ui/src/assets/homepage-components/thumbnails");
const outEvidence = path.join(
  __dirname,
  "../../talazan-pes-ui/docs/storefront-premium-experience-evidence/r4/thumbnails",
);
const manifestOut = path.join(
  __dirname,
  "../../talazan-pes-ui/docs/storefront-premium-experience-evidence/r4/thumbnail-manifest.json",
);

fs.mkdirSync(outUi, { recursive: true });
fs.mkdirSync(outEvidence, { recursive: true });

function previewUrl(entry) {
  const q = new URLSearchParams({
    componentId: entry.componentId,
    variant: entry.variant,
    theme,
    viewport: "desktop",
    contentMode: "sample",
    capture: "1",
  });
  return `${base}/embed/component-preview?${q.toString()}`;
}

async function settle(page) {
  await page.waitForSelector("[data-component-preview-ready='true']", { timeout: 120000 });
  await page.waitForSelector("[data-storefront-ready='true']", { timeout: 8000 }).catch(() => undefined);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    const imgs = [...document.images];
    imgs.forEach((i) => (i.loading = "eager"));
    await Promise.all(imgs.map((img) => (img.decode ? img.decode().catch(() => undefined) : undefined)));
  });
  await page.waitForTimeout(800);
}

async function contentClip(page) {
  return page.evaluate(() => {
    const target = document.querySelector("[data-thumbnail-capture-target]");
    const root = target ?? document.querySelector("[data-component-preview-root]");
    if (!root) return null;
    const nodes = root.querySelectorAll("section, [data-thumbnail-capture-target]");
    const list = nodes.length ? [...nodes] : [root];
    let top = Infinity;
    let left = Infinity;
    let right = 0;
    let bottom = 0;
    for (const node of list) {
      const r = node.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      top = Math.min(top, r.top);
      left = Math.min(left, r.left);
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    }
    if (!Number.isFinite(top)) return null;
    const pad = 8;
    return {
      x: Math.max(0, left - pad),
      y: Math.max(0, top - pad),
      width: Math.min(window.innerWidth, right - left + pad * 2),
      height: Math.min(720, bottom - top + pad * 2),
    };
  });
}

async function assertNotBlank(webpPath) {
  const meta = await sharp(webpPath).metadata();
  if (!meta.width || !meta.height || meta.width < 8 || meta.height < 8) {
    throw new Error("tiny image");
  }
  const stats = await sharp(webpPath).stats();
  const ch = stats.channels ?? [];
  if (!ch.length) throw new Error("no channels");
  const max = Math.max(...ch.map((c) => c.max ?? 0));
  const mean = ch.slice(0, 3).reduce((s, c) => s + (c.mean ?? 0), 0) / Math.min(3, ch.length);
  const stdev = Math.max(...ch.map((c) => c.stdev ?? 0));
  if (max < 12) throw new Error("blank max");
  if (mean > 252 && stdev < 1.5 && max < 32) throw new Error(`near-blank mean=${mean.toFixed(1)}`);
}

function fileHash(path) {
  return createHash("sha256").update(fs.readFileSync(path)).digest("hex");
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const results = [];
  const hashes = new Map();
  const page = await browser.newPage();
  await page.setViewportSize({ width: VIEW_W, height: VIEW_H });
  await page.addStyleTag({ content: "nextjs-portal{display:none !important}" });

  for (const entry of THUMBNAIL_CAPTURE_ENTRIES) {
    const fileName = `${entry.file}.webp`;
    const destUi = path.join(outUi, fileName);
    const destEv = path.join(outEvidence, fileName);
    const url = previewUrl(entry);
    process.stdout.write(`Capture ${fileName} … `);
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
      await settle(page);
      const clip = await contentClip(page);
      const tmpPng = path.join(outUi, `${entry.file}.png`);
      if (clip && clip.width > 0 && clip.height > 0) {
        await page.screenshot({ path: tmpPng, type: "png", clip });
      } else {
        const root = page.locator("[data-component-preview-root]");
        await root.screenshot({ path: tmpPng, type: "png" });
      }
      await sharp(tmpPng).webp({ quality: 84 }).toFile(destUi);
      fs.unlinkSync(tmpPng);
      await assertNotBlank(destUi);
      const hash = fileHash(destUi);
      const dup = [...hashes.entries()].find(([k, h]) => h === hash && k !== fileName);
      if (dup) {
        results.push({ ...entry, file: fileName, status: "duplicate", duplicateOf: dup[0], hash, url });
        process.stdout.write(`dup ${dup[0]}\n`);
      } else {
        fs.copyFileSync(destUi, destEv);
        hashes.set(fileName, hash);
        results.push({ ...entry, file: fileName, status: "ok", hash, url });
        process.stdout.write("ok\n");
      }
    } catch (err) {
      results.push({ ...entry, file: fileName, status: "error", error: String(err).slice(0, 240) });
      process.stdout.write(`fail\n`);
    }
  }

  await browser.close();
  fs.writeFileSync(
    manifestOut,
    JSON.stringify(
      { generatedAt: new Date().toISOString(), theme, base, viewport: { width: VIEW_W, height: VIEW_H }, entries: results },
      null,
      2,
    ),
  );
  const failed = results.filter((r) => r.status === "error");
  const dups = results.filter((r) => r.status === "duplicate");
  if (failed.length) process.exitCode = 1;
  console.log(JSON.stringify({ ok: results.filter((r) => r.status === "ok").length, failed: failed.length, duplicates: dups.length }));
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});