import assert from "node:assert/strict";
import test from "node:test";
import {
  contrastRatio,
  foregroundForHex,
  hexToHslChannels,
  resolveStoreThemeCssVars,
  themeCssBlock,
} from "./store-theme-colors.ts";

test("unknown theme falls back to modern", () => {
  const result = resolveStoreThemeCssVars("unknown-theme");
  assert.equal(result.themeCode, "modern");
  assert.ok(result.cssVars["--primary"]);
});

test("partial primary override only", () => {
  const base = resolveStoreThemeCssVars("minimal");
  const custom = resolveStoreThemeCssVars("minimal", { primaryColor: "#2563eb" });
  assert.notEqual(custom.cssVars["--primary"], base.cssVars["--primary"]);
  assert.equal(custom.cssVars["--secondary"], base.cssVars["--secondary"]);
});

test("invalid merchant colors rejected", () => {
  const result = resolveStoreThemeCssVars("modern", { primaryColor: "not-a-color" });
  assert.ok(result.rejectedColors.includes("not-a-color"));
});

test("two merchants isolated palettes", () => {
  const a = resolveStoreThemeCssVars("electronics", { primaryColor: "#0e7490" });
  const b = resolveStoreThemeCssVars("cosmetics", { primaryColor: "#db2777" });
  assert.notEqual(a.cssVars["--primary"], b.cssVars["--primary"]);
  assert.equal(a.themeCode, "electronics");
  assert.equal(b.themeCode, "cosmetics");
});

test("light primary gets contrasting foreground", () => {
  const result = resolveStoreThemeCssVars("modern", { primaryColor: "#f5f5f5" });
  const ratio = contrastRatio(result.cssVars["--primary"], result.cssVars["--primary-foreground"]);
  assert.ok(ratio != null && ratio >= 4.5);
});

test("dark primary foreground", () => {
  assert.equal(foregroundForHex("#111827"), "0 0% 100%");
  const result = resolveStoreThemeCssVars("minimal", { primaryColor: "#111827" });
  assert.equal(result.cssVars["--primary-foreground"], "0 0% 100%");
});

test("accent maps to discount tokens", () => {
  const result = resolveStoreThemeCssVars("modern", { accentColor: "#e11d48" });
  assert.equal(result.cssVars["--discount"], result.cssVars["--accent"]);
  assert.ok(result.cssVars["--discount-foreground"]);
});

test("shorthand hex", () => {
  assert.equal(hexToHslChannels("#fff"), "0 0% 100%");
});

test("high contrast black on white", () => {
  const ratio = contrastRatio("0 0% 100%", "0 0% 0%");
  assert.ok(ratio != null && ratio > 10);
});

test("merchant brand hex is preserved on primary channels", () => {
  const hex = "#7c3aed";
  const expected = hexToHslChannels(hex);
  const result = resolveStoreThemeCssVars("modern", {
    primaryColor: hex,
    secondaryColor: "#5b21b6",
    accentColor: "#f472b6",
  });
  assert.equal(result.cssVars["--primary"], expected);
  assert.equal(result.cssVars["--secondary"], hexToHslChannels("#5b21b6"));
  assert.equal(result.cssVars["--accent"], hexToHslChannels("#f472b6"));
});

test("merchant colors do not override neutral product media surface", () => {
  const base = resolveStoreThemeCssVars("modern");
  const branded = resolveStoreThemeCssVars("modern", {
    primaryColor: "#7c3aed",
    secondaryColor: "#5b21b6",
    accentColor: "#f472b6",
  });
  assert.equal(branded.cssVars["--product-media-background"], base.cssVars["--product-media-background"]);
  assert.notEqual(branded.cssVars["--secondary"], base.cssVars["--secondary"]);
});

test("unknown merchant theme code falls back without breaking colors", () => {
  const result = resolveStoreThemeCssVars("mor", { primaryColor: "#7c3aed" });
  assert.equal(result.themeCode, "modern");
  assert.equal(result.cssVars["--primary"], hexToHslChannels("#7c3aed"));
});

test("contrast adjusts foreground not primary background", () => {
  const result = resolveStoreThemeCssVars("minimal", { primaryColor: "#f5f5f5" });
  assert.equal(result.cssVars["--primary"], hexToHslChannels("#f5f5f5"));
  assert.notEqual(result.cssVars["--primary-foreground"], "0 0% 100%");
});

test("unsafe css injection strings are rejected", () => {
  const malicious = "#ff0000;}</style><script>alert(1)</script>";
  const result = resolveStoreThemeCssVars("modern", { primaryColor: malicious });
  assert.ok(result.rejectedColors.includes(malicious));
  assert.notEqual(result.cssVars["--primary"], malicious);
});

test("resolved css block cannot break out of style context", () => {
  const { cssVars, themeCode } = resolveStoreThemeCssVars("modern", { primaryColor: "#2563eb" });
  const block = themeCssBlock(cssVars, themeCode);
  assert.ok(!block.includes("<"));
  assert.equal(block.split("}").length, 3);
  assert.ok(!block.includes(";--evil"));
  for (const [key, value] of Object.entries(cssVars)) {
    assert.ok(key.startsWith("--"));
    assert.ok(!value.includes("</"));
  }
});