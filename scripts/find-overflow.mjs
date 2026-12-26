#!/usr/bin/env node
/**
 * Temporary overflow diagnostic. Requires devDependency playwright-core + system Google Chrome.
 */
import { chromium } from "playwright-core";

const base = process.env.STOREFRONT_URL || "http://localhost:23000";
const cases = [
  { route: "/", w: 320 },
  { route: "/ara", w: 320 },
  { route: "/sepet", w: 320 },
  { route: "/urun/49217", w: 320 },
  { route: "/urun/49217", w: 390 },
];

const findScript = () => {
  const vw = window.innerWidth;
  const docSW = document.documentElement.scrollWidth;
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const leafRect = el.getBoundingClientRect();
    if (leafRect.right > vw + 1.5) {
      let node = el;
      const chain = [];
      for (let i = 0; i < 4 && node; i++) {
        const nr = node.getBoundingClientRect();
        const st = getComputedStyle(node);
        chain.push({
          tag: node.tagName,
          id: node.id || undefined,
          className: (node.className && String(node.className).slice(0, 120)) || undefined,
          width: Math.round(nr.width),
          right: Math.round(nr.right),
          minWidth: st.minWidth,
          widthCss: st.width,
          maxWidth: st.maxWidth,
          position: st.position,
          overflowX: st.overflowX,
        });
        node = node.parentElement;
      }
      out.push({
        overflowPx: Math.round(el.getBoundingClientRect().right - vw),
        leaf: chain[0],
        parents: chain.slice(1),
      });
    }
  }
  out.sort((a, b) => b.overflowPx - a.overflowPx);
  return { vw, docSW, top: out.slice(0, 8) };
};

const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const { route, w } of cases) {
  const page = await browser.newPage();
  await page.setViewportSize({ width: w, height: 844 });
  await page.goto(`${base}${route}`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2000);
  const result = await page.evaluate(findScript);
  console.log("\n===", route, w, "===");
  console.log(JSON.stringify(result, null, 2));
  await page.close();
}
await browser.close();