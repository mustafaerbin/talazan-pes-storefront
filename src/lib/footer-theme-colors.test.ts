import assert from "node:assert/strict";
import test from "node:test";
import {
  contrastRatio,
  deriveFooterSemanticVars,
  hexToHslChannels,
  resolveStoreThemeCssVars,
} from "./store-theme-colors.ts";

const AA = 4.5;

function assertFooterContrast(vars: Record<string, string>) {
  const bg = vars["--footer-bg"]!;
  const link = vars["--footer-link"]!;
  const hover = vars["--footer-link-hover"]!;
  const muted = vars["--footer-muted-foreground"]!;
  const focus = vars["--footer-focus-ring"]!;

  const linkR = contrastRatio(bg, link)!;
  const hoverR = contrastRatio(bg, hover)!;
  const mutedR = contrastRatio(bg, muted)!;
  const focusR = contrastRatio(bg, focus)!;

  assert.ok(linkR >= AA, `link contrast ${linkR}`);
  assert.ok(hoverR >= AA, `hover contrast ${hoverR}`);
  assert.ok(mutedR >= AA, `muted contrast ${mutedR}`);
  assert.ok(focusR >= 3, `focus contrast ${focusR}`);
  assert.ok(hoverR >= linkR, `hover must not reduce contrast (${hoverR} vs ${linkR})`);
}

test("dark footer with black page foreground uses safe hover not page foreground", () => {
  const result = resolveStoreThemeCssVars("modern");
  assert.equal(result.cssVars["--foreground"], "0 0% 14%");
  assertFooterContrast(result.cssVars);
  assert.notEqual(result.cssVars["--footer-link-hover"], result.cssVars["--foreground"]);
  assert.ok(contrastRatio(result.cssVars["--footer-bg"], result.cssVars["--foreground"])! < AA);
});

test("dark footer with dark merchant primary keeps readable footer links", () => {
  const result = resolveStoreThemeCssVars("minimal", { primaryColor: "#111827" });
  assert.equal(result.cssVars["--primary"], hexToHslChannels("#111827"));
  assertFooterContrast(result.cssVars);
});

test("light cosmetics footer meets contrast", () => {
  const result = resolveStoreThemeCssVars("cosmetics");
  assertFooterContrast(result.cssVars);
  assert.ok(contrastRatio(result.cssVars["--footer-bg"], result.cssVars["--footer-link-hover"])! >= AA);
});

test("near-white merchant primary does not break footer semantics", () => {
  const result = resolveStoreThemeCssVars("modern", { primaryColor: "#fafafa" });
  assertFooterContrast(result.cssVars);
});

test("invalid merchant color fallback still resolves footer tokens", () => {
  const result = resolveStoreThemeCssVars("fashion", { primaryColor: "nope" });
  assert.ok(result.rejectedColors.includes("nope"));
  assert.ok(result.cssVars["--footer-link"]);
  assert.ok(result.cssVars["--footer-link-hover"]);
  assertFooterContrast(result.cssVars);
});

test("deriveFooterSemanticVars hover never below link contrast on synthetic dark surface", () => {
  const vars = deriveFooterSemanticVars("0 0% 9%", "0 0% 98%", []);
  const bg = "0 0% 9%";
  assert.ok(contrastRatio(bg, vars["--footer-link-hover"])! >= contrastRatio(bg, vars["--footer-link"])!);
});

test("electronics light footer does not force black footer hover", () => {
  const result = resolveStoreThemeCssVars("electronics");
  assertFooterContrast(result.cssVars);
  assert.notEqual(result.cssVars["--footer-link-hover"], "0 0% 9%");
});

test("ten default themes all expose footer semantic vars", () => {
  for (const code of [
    "minimal",
    "modern",
    "fashion",
    "electronics",
    "cosmetics",
    "mega-market",
    "studio",
    "sidebar",
    "tech-hub",
    "boutique",
  ] as const) {
    const result = resolveStoreThemeCssVars(code);
    assertFooterContrast(result.cssVars);
  }
});