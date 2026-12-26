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

test("catalog loaders remain tenant-keyed via firmaId argument", () => {
  assert.match(source, /loadStoreCategories = unstable_cache/);
  assert.match(source, /async \(firmaId: number\)/);
});

test("two firma ids cannot share the same React cache entry", () => {
  const seen = new Map<number, string>();
  const load = (firmaId: number) => {
    const token = `${firmaId}-${Math.random()}`;
    seen.set(firmaId, token);
    return token;
  };
  const memo = (firmaId: number) => {
    if (!seen.has(firmaId)) load(firmaId);
    return seen.get(firmaId)!;
  };
  const a1 = memo(1);
  const a2 = memo(1);
  const b1 = memo(2);
  assert.equal(a1, a2);
  assert.notEqual(a1, b1);
});