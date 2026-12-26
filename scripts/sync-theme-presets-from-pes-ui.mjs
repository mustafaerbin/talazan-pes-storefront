#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sfRoot = path.join(__dirname, "..");
const pesContracts = path.join(sfRoot, "../talazan-pes-ui/shared-contracts");

const files = [
  ["theme-component-presets.v2.json", "src/lib/theme-component-presets/theme-component-presets.v2.json"],
  ["theme-preset-engine.ts", "src/lib/theme-component-presets/theme-preset-engine.ts"],
];

for (const [src, dest] of files) {
  const from = path.join(pesContracts, src);
  const to = path.join(sfRoot, dest);
  fs.copyFileSync(from, to);
  console.log("synced", dest);
}