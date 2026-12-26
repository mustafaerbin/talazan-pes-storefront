import assert from "node:assert/strict";
import test from "node:test";
import { classifyFooterColumn, parseFooterVisual } from "./footer-visual.ts";

test("footer visual always keeps legal and support blocks visible", () => {
  const visual = parseFooterVisual(JSON.stringify({
    yasalGoster: false,
    musteriHizmetGoster: false,
    odemeGoster: false,
  }));
  assert.equal(visual.yasalGoster, true);
  assert.equal(visual.musteriHizmetGoster, true);
  assert.equal(visual.odemeGoster, false);
});

test("footer block order fills missing required blocks", () => {
  const visual = parseFooterVisual(JSON.stringify({ blokSirasi: ["legal", "brand"] }));
  assert.deepEqual(visual.blokSirasi.slice(0, 2), ["legal", "brand"]);
  assert.ok(visual.blokSirasi.includes("support"));
});

test("classifies existing footer column titles", () => {
  assert.equal(classifyFooterColumn("Yasal"), "legal");
  assert.equal(classifyFooterColumn("Müşteri Hizmetleri"), "support");
});
