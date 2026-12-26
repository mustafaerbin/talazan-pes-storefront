import assert from "node:assert/strict";
import test from "node:test";
import { promotionGridClass } from "./promotion-layout.ts";

const singleCol = "grid w-full min-w-0 max-w-full grid-cols-1 gap-5";

test("tek kart iki kolon ızgarada boş sütun bırakmaz", () => {
  assert.equal(promotionGridClass("two_column", 1), singleCol);
  assert.equal(promotionGridClass("image_text", 1), singleCol);
  assert.equal(promotionGridClass("three_column", 1), singleCol);
});

test("iki ve üç kolon varyantları kart sayısına göre yerleşir", () => {
  assert.equal(promotionGridClass("two_column", 2), `${singleCol} md:grid-cols-2`);
  assert.equal(promotionGridClass("three_column", 3), `${singleCol} md:grid-cols-3`);
  assert.equal(promotionGridClass("three_column", 2), `${singleCol} md:grid-cols-2`);
});
