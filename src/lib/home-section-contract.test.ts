import assert from "node:assert/strict";
import test from "node:test";
import {
  boundedLimit,
  isSafeHref,
  isSupportedProductSource,
  settingBoolean,
} from "./home-section-contract.ts";
import type { HomeSection } from "../types/api.ts";

test("ürün limiti 1-24 arasında sınırlanır", () => {
  const section = { ayarlar: { limit: 99 } } as HomeSection;
  assert.equal(boundedLimit(section, 8), 24);
});

test("güvenli bağlantı yalnızca iç yol veya http(s)", () => {
  assert.equal(isSafeHref("/ara"), true);
  assert.equal(isSafeHref("https://example.com"), true);
  assert.equal(isSafeHref("javascript:alert(1)"), false);
});

test("settingBoolean boolean ve legacy string değerleri", () => {
  assert.equal(settingBoolean({ ayarlar: { showCountdown: true } } as HomeSection, "showCountdown", false), true);
  assert.equal(settingBoolean({ ayarlar: { showCountdown: "true" } } as HomeSection, "showCountdown", false), true);
  assert.equal(settingBoolean({ ayarlar: { showCountdown: "false" } } as HomeSection, "showCountdown", true), false);
});

test("uydurma çok satan kaynağı desteklenmez", () => {
  assert.equal(isSupportedProductSource("featured"), true);
  assert.equal(isSupportedProductSource("best_sellers"), false);
});
