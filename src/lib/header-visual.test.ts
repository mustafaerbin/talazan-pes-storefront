import assert from "node:assert/strict";
import test from "node:test";
import { parseHeaderVisual } from "./header-visual.ts";

test("header visual defaults keep announcement and sticky header", () => {
  const visual = parseHeaderVisual(null);
  assert.equal(visual.duyuruAktif, true);
  assert.equal(visual.yapiskan, true);
  assert.equal(visual.kategoriNavAktif, true);
});

test("header visual rejects unsafe announcement links and invalid colors", () => {
  const visual = parseHeaderVisual(JSON.stringify({
    duyuruLink: "javascript:alert(1)",
    duyuruArkaPlan: "red",
    logoYukseklik: 200,
  }));
  assert.equal(visual.duyuruLink, null);
  assert.equal(visual.duyuruArkaPlan, null);
  assert.equal(visual.logoYukseklik, 72);
});
