import assert from "node:assert/strict";
import test from "node:test";
import { themes } from "./theme-definitions.ts";
import { contrastRatio, resolveStoreThemeCssVars } from "../lib/store-theme-colors.ts";

const electronics = themes.electronics.cssVars;

test("electronics default uses PO light palette tokens", () => {
  assert.equal(electronics["--background"], "210 40% 98%");
  assert.equal(electronics["--primary"], "221 83% 53%");
  assert.equal(electronics["--accent"], "17 88% 40%");
  assert.equal(electronics["--footer-bg"], "210 40% 96%");
  assert.notEqual(electronics["--background"], electronics["--footer-bg"]);
});

test("electronics resolved pairs meet AA on key surfaces", () => {
  const { cssVars } = resolveStoreThemeCssVars("electronics", {});
  assert.ok(contrastRatio(cssVars["--background"]!, cssVars["--foreground"]!)! >= 4.5);
  assert.ok(contrastRatio(cssVars["--primary"]!, cssVars["--primary-foreground"]!)! >= 4.5);
  assert.ok(contrastRatio(cssVars["--card"]!, cssVars["--product-card-foreground"]!)! >= 4.5);
  assert.ok(contrastRatio(cssVars["--footer-bg"]!, cssVars["--footer-fg"]!)! >= 4.5);
});

test("electronics merchant primary override still resolves readable product card", () => {
  const { cssVars } = resolveStoreThemeCssVars("electronics", { primaryColor: "#0EA5E9" });
  assert.ok(cssVars["--primary"]);
  const ratio = contrastRatio(cssVars["--product-card-background"]!, cssVars["--product-card-foreground"]!);
  assert.ok(ratio !== null && ratio >= 4.5);
});

test("modern palette unchanged when electronics updates", () => {
  assert.equal(themes.modern.cssVars["--background"], "0 0% 100%");
});