import assert from "node:assert/strict";
import test from "node:test";
import { resolveThemeCode, themeCodes } from "./theme-definitions.ts";

test("ten canonical themes are registered", () => {
  assert.equal(themeCodes.length, 10);
  assert.ok(themeCodes.includes("minimal"));
  assert.ok(themeCodes.includes("cosmetics"));
  assert.ok(themeCodes.includes("mega-market"));
  assert.ok(themeCodes.includes("studio"));
  assert.ok(themeCodes.includes("sidebar"));
  assert.ok(themeCodes.includes("tech-hub"));
  assert.ok(themeCodes.includes("boutique"));
});

test("legacy mor resolves to modern", () => {
  assert.equal(resolveThemeCode("mor"), "modern");
});

test("legacy palette code indigo resolves to modern", () => {
  assert.equal(resolveThemeCode("indigo"), "modern");
});

test("unknown theme falls back to modern", () => {
  assert.equal(resolveThemeCode("unknown"), "modern");
});