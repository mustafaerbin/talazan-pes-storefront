import assert from "node:assert/strict";
import test from "node:test";
import { resolveProcessStepSurface } from "./process-step-surfaces.ts";

test("mega market adım yüzeyleri doygun arka plan yerine pastel kullanır", () => {
  const surface = resolveProcessStepSurface("mega-market", 0);
  assert.ok(surface.style?.backgroundColor);
  assert.notEqual(surface.style.backgroundColor.toLowerCase(), "#7c3aed");
});

test("studio ve sidebar için farklı paletler", () => {
  const studio = resolveProcessStepSurface("studio", 0);
  const sidebar = resolveProcessStepSurface("sidebar", 0);
  assert.notEqual(studio.style?.backgroundColor, sidebar.style?.backgroundColor);
});