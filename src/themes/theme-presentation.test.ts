import assert from "node:assert/strict";
import test from "node:test";
import { themeCodes, themes } from "./theme-definitions.ts";
import { presentationForTheme, themePresentations } from "./theme-presentation.ts";
import { resolveStoreThemeCssVars } from "../lib/store-theme-colors.ts";

test("ten themes expose unique header layout ids", () => {
  const layouts = themeCodes.map((code) => themes[code].presentation.header.layout);
  assert.equal(new Set(layouts).size, 10);
});

test("presentation contract is stable for legacy modern fallback", () => {
  assert.equal(presentationForTheme("modern").hero.layout, "campaign-split");
  assert.equal(presentationForTheme("unknown" as "modern").hero.layout, themePresentations.modern.hero.layout);
});

test("merchant colors preserved with presentation unchanged", () => {
  const hex = "#7c3aed";
  const result = resolveStoreThemeCssVars("fashion", {
    primaryColor: hex,
    secondaryColor: "#5b21b6",
    accentColor: "#f472b6",
  });
  assert.equal(result.cssVars["--primary"], "262 83% 58%");
  assert.equal(themes.fashion.presentation.category.layout, "collection-tiles");
});

test("studio dört ürünü dört dengeli sütunda gösterir (yetim ürün yok)", () => {
  const grid = themes.studio.presentation.collection.gridClass;
  assert.match(grid, /lg:grid-cols-4/);
  assert.doesNotMatch(grid, /lg:grid-cols-3/);
});

test("ten themes expose unique footer layout ids", () => {
  const layouts = themeCodes.map((code) => themes[code].presentation.footer.layout);
  assert.equal(new Set(layouts).size, 10);
});

test("new themes differ structurally from each other", () => {
  const codes = ["mega-market", "studio", "sidebar", "tech-hub", "boutique"] as const;
  const headers = codes.map((code) => themes[code].presentation.header.layout);
  const heroes = codes.map((code) => themes[code].presentation.hero.layout);
  assert.equal(new Set(headers).size, 5);
  assert.equal(new Set(heroes).size, 5);
  assert.equal(themes.sidebar.presentation.shell.nav, "sidebar");
  assert.equal(themes.modern.presentation.shell.nav, "header");
});

test("electronics and minimal differ structurally not only in css radius", () => {
  const e = themes.electronics.presentation;
  const m = themes.minimal.presentation;
  assert.notEqual(e.header.layout, m.header.layout);
  assert.notEqual(e.hero.layout, m.hero.layout);
  assert.notEqual(e.productCard.layout, m.productCard.layout);
  assert.notEqual(e.collection.gridClass, m.collection.gridClass);
});