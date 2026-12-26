import assert from "node:assert/strict";
import test from "node:test";
import {
  HOME_BUILDER_DEV_PARENT_ORIGINS,
  HOME_BUILDER_PROD_PARENT_ORIGINS,
  isAllowedHomeBuilderParentOrigin,
  resolveHomeBuilderFrameAncestors,
  resolveHomeBuilderParentOrigins,
} from "./home-builder-origins.ts";
import { isHomeBuilderDraft, validateHomeBuilderDraftPayload } from "./home-builder-preview.ts"

test("dev parent origins include admin port 24200", () => {
  assert.ok(HOME_BUILDER_DEV_PARENT_ORIGINS.includes("http://localhost:24200"));
});

test("production parent origins include live admin hosts", () => {
  assert.ok(HOME_BUILDER_PROD_PARENT_ORIGINS.includes("https://pes.talazan.com.tr"));
  assert.ok(HOME_BUILDER_PROD_PARENT_ORIGINS.includes("https://ramazonsoft.com.tr"));
});

test("frame ancestors fall back to resolved parent origins", () => {
  const origins = resolveHomeBuilderParentOrigins();
  assert.ok(origins.length > 0);
  assert.equal(resolveHomeBuilderFrameAncestors(), origins.join(" "));
  assert.equal(isAllowedHomeBuilderParentOrigin(origins[0] ?? ""), true);
});

test("draft payload validation rejects malformed messages", () => {
  assert.equal(isHomeBuilderDraft(null), false);
  assert.equal(isHomeBuilderDraft({ type: "other" }), false);
  assert.equal(
    validateHomeBuilderDraftPayload({
      type: "talazan-home-builder-draft",
      themeCode: "modern",
      sections: [],
      selectedSectionId: "hero-1",
      chromeEditor: "header",
      header: { duyuruMetni: "[\"Test\"]" },
    }).ok,
    true,
  );
  assert.equal(
    validateHomeBuilderDraftPayload({
      type: "talazan-home-builder-draft",
      chromeEditor: "menu",
    }).ok,
    false,
  );
  assert.equal(
    validateHomeBuilderDraftPayload({
      type: "talazan-home-builder-draft",
      aboutEditor: true,
      aboutPage: { slug: "hakkimizda", baslik: "Hakkımızda", duzen: "TEXT" },
    }).ok,
    true,
  );
  const huge = "x".repeat(600_000);
  assert.equal(
    validateHomeBuilderDraftPayload({
      type: "talazan-home-builder-draft",
      sections: [{ baslik: huge }],
    }).ok,
    false,
  );
});