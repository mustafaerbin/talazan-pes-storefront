#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getSourceRevision, writeSourceManifest } from "./lib/source-revision.mjs";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(repoRoot, "docs/storefront-phase7-evidence/final/runtime");
const revision = getSourceRevision(repoRoot);

const MATRIX_SOURCES = [
  { phase: 3, expected: 270, cellsDir: "docs/storefront-phase3-evidence/r4-r2/runtime/matrix-cells" },
  { phase: 4, expected: 72, cellsDir: "docs/storefront-phase4-evidence/r1/runtime/matrix-cells-r2" },
  { phase: 5, expected: 200, cellsDir: "docs/storefront-phase5-evidence/r1/runtime/matrix-cells" },
  { phase: 6, expected: 120, cellsDir: "docs/storefront-phase6-evidence/r1/runtime/matrix-cells" },
];

function summarize(dir, expected) {
  const full = path.join(repoRoot, dir);
  if (!fs.existsSync(full)) return { expected, recorded: 0, pass: 0, fail: 0, missing: expected, failedKeys: [] };
  const files = fs.readdirSync(full).filter((f) => f.endsWith(".json"));
  let pass = 0;
  const failedKeys = [];
  for (const f of files) {
    const j = JSON.parse(fs.readFileSync(path.join(full, f), "utf8"));
    if (j.pass) pass += 1;
    else failedKeys.push(f.replace(".json", ""));
  }
  return { expected, recorded: files.length, pass, fail: files.length - pass, missing: expected - files.length, failedKeys };
}

const phases = MATRIX_SOURCES.map((s) => ({ phase: s.phase, ...summarize(s.cellsDir, s.expected) }));
const totalExpected = phases.reduce((n, p) => n + p.expected, 0);
const totalPass = phases.reduce((n, p) => n + Math.min(p.pass, p.expected), 0);
const totalFail = totalExpected - totalPass;

writeSourceManifest(outDir, { matrixBinding: "Cells recorded under prior runs; Phase 7 retries stamp sourceRevision where rerun." });
const summary = {
  sourceRevision: revision,
  capturedAt: new Date().toISOString(),
  totalExpected,
  totalPass,
  totalFail,
  note: "Phase 3 archive may contain extra cell files beyond 270 baseline; pass counts cap at expected per phase.",
  phases,
};
fs.writeFileSync(path.join(outDir, "integrated-matrix-summary.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));