import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeButtonFields,
  normalizeButtonGroupButtons,
  sectionHasRenderableButtonGroup,
} from "./homepage-button-normalize.ts";

test("R7 runner aliases normalize to canonical button fields", () => {
  const one = normalizeButtonFields({
    ctaMetin: "A",
    ctaUrl: "/ara",
    buttonStyle: "outline",
  });
  assert.deepEqual(one, { label: "A", url: "/ara", style: "outline" });
});

test("invalid href entries are rejected", () => {
  assert.equal(normalizeButtonFields({ label: "x", url: "" }), null);
  assert.equal(normalizeButtonFields({ label: "x", url: "javascript:alert(1)" }), null);
  assert.equal(normalizeButtonGroupButtons([{ label: "ok", url: "/ara" }, { ctaMetin: "bad" }]).length, 1);
});

test("mixed legacy and canonical in button group", () => {
  const buttons = normalizeButtonGroupButtons([
    { label: "Keşfet", url: "/ara", style: "primary" },
    { ctaMetin: "İletişim", ctaUrl: "/iletisim", buttonStyle: "outline" },
    { ctaMetin: "Broken", ctaUrl: "" },
  ]);
  assert.equal(buttons.length, 2);
  assert.equal(buttons[1]?.url, "/iletisim");
});

test("sectionHasRenderableButtonGroup detects single-mode legacy", () => {
  assert.equal(
    sectionHasRenderableButtonGroup({
      ayarlar: { buttonMode: "single", ctaMetin: "Git", ctaUrl: "/ara" },
    }),
    true,
  );
  assert.equal(
    sectionHasRenderableButtonGroup({
      ayarlar: { buttons: [{ ctaMetin: "x", ctaUrl: undefined }] },
    }),
    false,
  );
});