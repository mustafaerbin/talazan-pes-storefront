import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeButtonGroupButtons,
  sectionHasRenderableButtonGroup,
} from "./homepage-button-normalize.ts";

/**
 * Production SSR regression: R7 runner payload must not produce invalid Next Link hrefs.
 */
test("R7 acceptance button_group aliases are safe for SSR", () => {
  const payload = [
    { ctaMetin: "A", ctaUrl: "/ara", buttonStyle: "primary" },
    { ctaMetin: "B", ctaUrl: "/ara?liste=yeni", buttonStyle: "outline" },
  ];
  const normalized = normalizeButtonGroupButtons(payload);
  assert.equal(normalized.length, 2);
  for (const b of normalized) {
    assert.ok(b.url.startsWith("/"));
    assert.ok(b.label.length > 0);
  }
  assert.equal(
    sectionHasRenderableButtonGroup({
      ayarlar: { buttons: payload },
    }),
    true,
  );
});

test("incomplete button_group omitted on public storefront", () => {
  assert.equal(
    sectionHasRenderableButtonGroup({
      ayarlar: { buttons: [{ ctaMetin: "Broken" }] },
    }),
    false,
  );
});