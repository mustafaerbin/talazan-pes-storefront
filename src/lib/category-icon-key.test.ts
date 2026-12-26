import assert from "node:assert/strict";
import test from "node:test";
import { categoryIconKey } from "./category-icon-key.ts";

test("demo kategorileri doğru ikona eşlenir", () => {
  assert.equal(categoryIconKey("Ayakkabı"), "shoe");
  assert.equal(categoryIconKey("Terlik"), "shoe");
  assert.equal(categoryIconKey("Araç İçi Yatak"), "bed");
  assert.equal(categoryIconKey("Oto Bakım"), "car-care");
  assert.equal(categoryIconKey("Bilinmeyen Kategori"), "tag");
});
