import assert from "node:assert/strict";
import test from "node:test";
import { chunkSlugs, planProductSitemapSlugs } from "./sitemap-product-slugs-core.ts";

test("planProductSitemapSlugs terminates on empty page", async () => {
  const plan = await planProductSitemapSlugs(1, async () => ({ items: [], pageInfo: { totalPages: 0 } }));
  assert.equal(plan.slugs.length, 0);
  assert.equal(plan.truncated, false);
});

test("planProductSitemapSlugs paginates and dedupes slugs", async () => {
  let calls = 0;
  const plan = await planProductSitemapSlugs(1, async (_f, page) => {
    calls += 1;
    if (page === 0) {
      return {
        items: [{ slug: "a" }, { slug: "a" }, { slug: "b" }],
        pageInfo: { totalPages: 2 },
      };
    }
    return { items: [{ slug: "c" }], pageInfo: { totalPages: 2 } };
  });
  assert.equal(calls, 2);
  assert.deepEqual([...plan.slugs].sort(), ["a", "b", "c"]);
  assert.equal(plan.duplicateSlugsDropped, 1);
});

test("planProductSitemapSlugs marks truncation when page budget exceeded", async () => {
  const plan = await planProductSitemapSlugs(1, async (_f, page) => ({
    items: [{ slug: `p-${page}` }],
    pageInfo: { totalPages: 99999 },
  }));
  assert.equal(plan.truncated, true);
});

test("chunkSlugs splits for sitemap partitioning", () => {
  const slugs = Array.from({ length: 5 }, (_, i) => `s${i}`);
  const chunks = chunkSlugs(slugs, 2);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0]!.length, 2);
});