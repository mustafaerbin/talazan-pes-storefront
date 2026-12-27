import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { STORE_CONFIG_CACHE_POLICY } from "./store-config-cache-policy.ts";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "store.server.ts"), "utf8");

test("mutable store config avoids cross-request unstable_cache", () => {
  assert.equal(STORE_CONFIG_CACHE_POLICY, "react-request-memo-only");
  assert.ok(!source.includes('["store-config"]'), "store-config unstable_cache key removed");
  assert.match(source, /getStoreConfig = cache\(async/);
  assert.match(source, /storeService\.getConfig\(id\)/);
});

const tenantLoaders = [
  "loadStoreCategories",
  "loadStoreBrands",
  "loadFeaturedProducts",
  "loadHomeCatalog",
  "loadProductBySlug",
];

test("store loaders key the cache by request host and firmaId", () => {
  for (const loader of tenantLoaders) {
    assert.match(source, new RegExp(`${loader} = unstable_cache\\(\\s+async \\(host: string, firmaId: number`));
    assert.match(source, new RegExp(`${loader}\\(await requestHost\\(\\), (?:id|firmaId)`));
  }
});

test("store loaders retain a 60-second revalidation interval", () => {
  assert.match(source, /const STORE_CACHE_TTL_SECONDS = 60;/);
  for (const loader of tenantLoaders) {
    const callback = source.match(new RegExp(`${loader} = unstable_cache\\([\\s\\S]*?\\n\\);`));
    assert.match(callback?.[0] ?? "", /revalidate: STORE_CACHE_TTL_SECONDS/);
  }
});
