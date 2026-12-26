import assert from "node:assert/strict";
import test from "node:test";
import { balanceGridClass, hasOrphan } from "./balanced-grid.ts";

test("4 ürün 5 sütunlu mega ızgarasında 4 sütuna iner", () => {
  const cls = "grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 lg:gap-3";
  const out = balanceGridClass(cls, 4);
  assert.match(out, /xl:grid-cols-4/);
  assert.doesNotMatch(out, /xl:grid-cols-5/);
  assert.match(out, /^grid grid-cols-2/); // tabansız sütun dokunulmaz
});

test("yeterli ürün varsa ızgara değişmez", () => {
  const cls = "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5";
  assert.equal(balanceGridClass(cls, 10), cls);
});

test("hasOrphan tek ürünlü son satırı yakalar", () => {
  assert.equal(hasOrphan(4, 3), true);
  assert.equal(hasOrphan(4, 4), false);
  assert.equal(hasOrphan(5, 4), true);
});
