import assert from "node:assert/strict";
import test from "node:test";
import { parsePreviewHex, parsePreviewTheme, previewFromSearchParams } from "./vitrin-preview.ts";

test("accepts canonical preview theme codes", () => {
  assert.equal(parsePreviewTheme("Fashion"), "fashion");
  assert.equal(parsePreviewTheme("mega-market"), "mega-market");
  assert.equal(parsePreviewTheme("tech-hub"), "tech-hub");
  assert.equal(parsePreviewTheme("unknown"), null);
});

test("accepts six digit preview colors", () => {
  assert.equal(parsePreviewHex("#AABBCC"), "#aabbcc");
  assert.equal(parsePreviewHex("nope"), null);
});

test("reads tema and colors from the storefront query", () => {
  const preview = previewFromSearchParams(
    new URLSearchParams("tema=cosmetics&primary=%237c3aed&secondary=%235b21b6&accent=%23f472b6"),
  );
  assert.deepEqual(preview, {
    themeCode: "cosmetics",
    primary: "#7c3aed",
    secondary: "#5b21b6",
    accent: "#f472b6",
  });
});
