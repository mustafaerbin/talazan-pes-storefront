import assert from "node:assert/strict";
import test from "node:test";
import { deriveProductCardSemanticVars } from "./store-theme-colors.ts";
import { contrastRatio } from "./store-theme-colors.ts";

test("electronics-style white product card gets dark title foreground", () => {
  const vars = deriveProductCardSemanticVars("0 0% 100%");
  const ratio = contrastRatio("0 0% 100%", vars["--product-card-foreground"]);
  assert.ok(ratio !== null && ratio >= 4.5);
  const mutedRatio = contrastRatio("0 0% 100%", vars["--product-card-muted-foreground"]);
  assert.ok(mutedRatio !== null && mutedRatio >= 4.5);
});

test("resolve path preserves distinct media vs card semantics for electronics theme vars", async () => {
  const { resolveStoreThemeCssVars } = await import("./store-theme-colors.ts");
  const resolved = resolveStoreThemeCssVars("electronics", {});
  assert.equal(resolved.cssVars["--product-media-background"], "0 0% 100%");
  const fg = resolved.cssVars["--product-card-foreground"];
  const pageFg = resolved.cssVars["--foreground"];
  if (fg !== pageFg) assert.notEqual(fg, pageFg);
  const ratio = contrastRatio(resolved.cssVars["--product-card-background"]!, fg!);
  assert.ok(ratio !== null && ratio >= 4.5);
});