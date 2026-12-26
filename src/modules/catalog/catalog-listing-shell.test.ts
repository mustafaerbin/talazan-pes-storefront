import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import path from "node:path";

test("catalog listing shell module exists for preview/production parity", () => {
  const file = path.join(import.meta.dirname, "catalog-listing-shell.tsx");
  const src = fs.readFileSync(file, "utf8");
  assert.match(src, /CatalogListingShell/);
  assert.match(src, /CategoryTreeNav/);
  assert.match(src, /InfiniteProductGrid/);
  assert.match(src, /ListingFilters/);
});