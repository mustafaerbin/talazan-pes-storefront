import assert from "node:assert/strict";
import test from "node:test";
import {
  contrastRatio,
  deriveHeroSemanticVars,
  resolveStoreThemeCssVars,
} from "./store-theme-colors.ts";

const AA = 4.5;

function assertHeroContrast(vars: Record<string, string>) {
  const bg = vars["--hero-bg"]!;
  const fg = vars["--hero-fg"]!;
  const muted = vars["--hero-muted-fg"]!;
  const subtle = vars["--hero-subtle-fg"]!;
  assert.ok(contrastRatio(bg, fg)! >= AA, "hero title");
  assert.ok(contrastRatio(bg, muted)! >= AA, "hero body");
  assert.ok(contrastRatio(bg, subtle)! >= AA, "hero kicker");
}

test("fashion default hero uses hero-fg not primary-foreground on light hero-bg", () => {
  const result = resolveStoreThemeCssVars("fashion");
  assertHeroContrast(result.cssVars);
  const badPair = contrastRatio(result.cssVars["--hero-bg"], result.cssVars["--primary-foreground"]);
  assert.ok(badPair != null && badPair < AA, "primary-foreground must not be used on fashion hero-bg");
});

test("electronics default hero readable on light panel", () => {
  const result = resolveStoreThemeCssVars("electronics");
  assertHeroContrast(result.cssVars);
});

test("merchant primary on hero-bg keeps paired hero foreground", () => {
  const result = resolveStoreThemeCssVars("modern", {
    primaryColor: "#7c3aed",
    secondaryColor: "#5b21b6",
    accentColor: "#f472b6",
  });
  assert.equal(result.cssVars["--hero-bg"], result.cssVars["--primary"]);
  assertHeroContrast(result.cssVars);
});

test("deriveHeroSemanticVars returns AA pairs on extreme surfaces", () => {
  const light = deriveHeroSemanticVars("40 30% 96%", []);
  assert.ok(contrastRatio("40 30% 96%", light["--hero-fg"])! >= AA);
  const dark = deriveHeroSemanticVars("222 47% 8%", []);
  assert.ok(contrastRatio("222 47% 8%", dark["--hero-fg"])! >= AA);
});