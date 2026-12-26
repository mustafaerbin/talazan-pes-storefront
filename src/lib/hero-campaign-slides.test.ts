import assert from "node:assert/strict";
import test from "node:test";
import { secondaryCampaignSlides } from "./hero-campaign-slides.ts";

const slides = [
  { baslik: "A", ctaUrl: "/a", resimUrl: "/a.jpg" },
  { baslik: "B", ctaUrl: "/b", resimUrl: "/b.jpg" },
  { baslik: "C", ctaUrl: "/c", resimUrl: "/c.jpg" },
];

test("secondaryCampaignSlides returns empty when only one slide", () => {
  assert.deepEqual(secondaryCampaignSlides([slides[0]!], 0), []);
});

test("secondaryCampaignSlides never includes active slide", () => {
  for (let active = 0; active < slides.length; active++) {
    const secondaries = secondaryCampaignSlides(slides, active, 2);
    assert.equal(secondaries.length, 2);
    assert.equal(secondaries.some((s) => s.baslik === slides[active]!.baslik), false);
  }
});

test("secondaryCampaignSlides rotates remaining slides", () => {
  assert.deepEqual(
    secondaryCampaignSlides(slides, 0, 2).map((s) => s.baslik),
    ["B", "C"],
  );
});