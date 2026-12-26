import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";
import {
  applyThemeComponentPreset,
  faqIllustrationForTheme,
  THEME_PRESET_VERSION,
} from "./resolve-preset.ts";
import manifest from "./theme-component-presets.v2.generated.ts";

test("minimal FAQ uses vitrin illustration path", () => {
  assert.equal(faqIllustrationForTheme("minimal"), "/vitrin-demo/illustrations/faq-minimal.svg");
  const settings = applyThemeComponentPreset("sss", "minimal", { layout: "image_left" });
  assert.equal(settings.resimUrl, "/vitrin-demo/illustrations/faq-minimal.svg");
  assert.equal(settings.mediaSource, "theme");
  assert.equal(Array.isArray(settings.faqItems) && settings.faqItems.length >= 2, true);
});

test("explicit FAQ full layout preserves stored illustration config", () => {
  const settings = applyThemeComponentPreset(
    "sss",
    "minimal",
    { layout: "full", resimUrl: "/merchant/faq.webp", mediaSource: "merchant", websiteMediaId: 2 },
    { explicitLayout: "full" },
  );
  assert.equal(settings.layout, "full");
  assert.equal(settings.resimUrl, "/merchant/faq.webp");
  assert.equal(settings.mediaSource, "merchant");
});

test("studio slider uses theme-specific hero photography", () => {
  const settings = applyThemeComponentPreset("slider", "studio", {});
  const slides = settings.slides as Array<{ resimUrl?: string }>;
  assert.equal(slides?.[0]?.resimUrl, "/vitrin-demo/media/hero-kamp-koleksiyon.webp");
});

test("sidebar slider uses automotive banner", () => {
  const settings = applyThemeComponentPreset("slider", "sidebar", {});
  const slides = settings.slides as Array<{ resimUrl?: string }>;
  assert.equal(slides?.[0]?.resimUrl, "/vitrin-demo/media/banner-oto-bakim.webp");
});

test("preset manifest version v2", () => {
  assert.equal(THEME_PRESET_VERSION, 2);
  assert.equal(manifest.presetVersion, 2);
});

test("v2 manifest media files exist on disk", () => {
  const publicRoot = path.join(process.cwd(), "public");
  const urls = new Set<string>();
  const walk = (obj: unknown) => {
    if (!obj || typeof obj !== "object") return;
    for (const v of Object.values(obj as Record<string, unknown>)) {
      if (typeof v === "string" && v.startsWith("/vitrin-demo/")) urls.add(v);
      else walk(v);
    }
  };
  walk(manifest);
  for (const u of urls) {
    const file = path.join(publicRoot, u.replace(/^\//, ""));
    assert.equal(fs.existsSync(file), true, `missing asset ${u}`);
  }
});