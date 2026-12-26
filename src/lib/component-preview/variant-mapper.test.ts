import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyVariantToAyarlar } from "./variant-mapper.ts";

describe("applyVariantToAyarlar", () => {
  it("maps single_image variants to aspectRatio", () => {
    assert.equal(applyVariantToAyarlar("single_image", "square", {}).aspectRatio, "square");
    assert.equal(applyVariantToAyarlar("single_image", "portrait", {}).aspectRatio, "portrait");
  });

  it("maps product carousel layout", () => {
    assert.equal(applyVariantToAyarlar("product_carousel", "carousel", {}).layout, "carousel");
  });
});