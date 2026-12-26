import assert from "node:assert/strict";
import test from "node:test";
import {
  IDENTICAL_PREVIEW_HOME_SECTIONS,
  identicalPreviewPayloadJson,
  identicalPreviewCategories,
  identicalPreviewProducts,
} from "./shared-identical-preview-payload.ts";

test("Senaryo A yükü tema alanı içermez (tema yalnızca seçimle değişir)", () => {
  const json = identicalPreviewPayloadJson();
  for (const code of ["mega-market", "studio", "sidebar"]) {
    assert.equal(json.includes(code), false, `yük "${code}" içermemeli`);
  }
});

test("Senaryo A: sabit bölüm kimlikleri, sıra ve görünürlük", () => {
  const ids = IDENTICAL_PREVIEW_HOME_SECTIONS.map((s) => s.id);
  assert.deepEqual(ids, ["shared-hero", "shared-categories", "shared-new", "shared-banner", "shared-steps", "shared-faq"]);
  assert.ok(IDENTICAL_PREVIEW_HOME_SECTIONS.every((s) => s.aktif));
  const orders = IDENTICAL_PREVIEW_HOME_SECTIONS.map((s) => s.siraNo);
  assert.deepEqual(orders, [...orders].sort((a, b) => a - b));
});

test("Senaryo A: yük deterministik", () => {
  assert.equal(identicalPreviewPayloadJson(), identicalPreviewPayloadJson());
});

test("demo katalog gerekli kategori ve ürünleri içerir, rastgele uç nokta kullanmaz", () => {
  assert.deepEqual(identicalPreviewCategories().map((c) => c.isim), ["Ayakkabı", "Terlik", "Araç İçi Yatak", "Oto Bakım"]);
  assert.deepEqual(identicalPreviewProducts().map((p) => p.isim), [
    "Günlük Spor Ayakkabı",
    "Konfor Terlik",
    "Araç İçi Kamp Yatağı",
    "Oto Bakım ve Temizlik Seti",
  ]);
  const json = identicalPreviewPayloadJson();
  assert.equal(/picsum|unsplash|random/i.test(json), false);
  assert.ok(json.includes("/dev-preview/premium-demo/"));
});
