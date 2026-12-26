#!/usr/bin/env node
// SVG kaynaklarını PNG'ye çevirir ve MANIFEST.json için boyutları yazar.
import { chromium } from "playwright-core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "../public/dev-preview/premium-demo");
const srcDir = path.join(root, "source");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
const dims = {};
for (const f of fs.readdirSync(srcDir).filter((n) => n.endsWith(".svg"))) {
  const svg = fs.readFileSync(path.join(srcDir, f), "utf8");
  const m = svg.match(/width="(\d+)" height="(\d+)"/);
  const w = Number(m[1]);
  const h = Number(m[2]);
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  const name = f.replace(/\.svg$/, "");
  const isFaq = name.startsWith("faq-");
  const out = isFaq ? path.join(root, "illustrations", `${name}.svg`) : path.join(root, `${name}.png`);
  if (isFaq) {
    fs.copyFileSync(path.join(srcDir, f), out);
  } else {
    await page.screenshot({ path: out, type: "png", omitBackground: false });
  }
  dims[name] = { width: w, height: h };
  console.log("rendered", name, `${w}x${h}`);
}
fs.writeFileSync(path.join(root, "dimensions.json"), JSON.stringify(dims, null, 2));
await browser.close();
