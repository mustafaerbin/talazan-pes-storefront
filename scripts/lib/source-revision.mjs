import { execSync } from "node:child_process";
import fs from "fs";
import path from "node:path";

export function getSourceRevision(repoRoot = process.cwd()) {
  try {
    return execSync("git rev-parse HEAD", { cwd: repoRoot, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

export function writeSourceManifest(outDir, extra = {}) {
  const manifest = {
    capturedAt: new Date().toISOString(),
    sourceRevision: getSourceRevision(path.join(outDir, "../..")),
    ...extra,
  };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "source-manifest.json"), JSON.stringify(manifest, null, 2));
  return manifest;
}