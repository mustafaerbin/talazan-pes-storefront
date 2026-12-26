import assert from "node:assert/strict";
import test from "node:test";
import { aboutLayoutClass, resolveAboutLayout } from "./about-page-layout.ts";

test("resolveAboutLayout keeps the three supported layouts", () => {
  assert.equal(resolveAboutLayout("IMAGE_TEXT"), "IMAGE_TEXT");
  assert.equal(resolveAboutLayout("COVER_BANNER"), "COVER_BANNER");
  assert.equal(resolveAboutLayout("TEXT"), "TEXT");
  assert.equal(resolveAboutLayout("unknown"), "TEXT");
});

test("aboutLayoutClass maps layouts to distinct presentation classes", () => {
  assert.equal(aboutLayoutClass("IMAGE_TEXT").includes("image-text"), true);
  assert.equal(aboutLayoutClass("COVER_BANNER").includes("cover"), true);
  assert.equal(aboutLayoutClass("TEXT").includes("text"), true);
});
