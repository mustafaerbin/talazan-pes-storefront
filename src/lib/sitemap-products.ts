import { storeService } from "@/services/store.service";
import {
  chunkSlugs,
  planProductSitemapSlugs as planSlugsCore,
  type ProductSlugFetcher,
} from "@/lib/sitemap-product-slugs-core";

export {
  SITEMAP_PAGE_SIZE,
  SITEMAP_CHUNK_SIZE,
  MAX_SITEMAP_PAGES_FETCH,
  chunkSlugs,
  type ProductSlugFetcher,
  type ProductSitemapPlan,
} from "@/lib/sitemap-product-slugs-core";

const defaultFetcher: ProductSlugFetcher = (firmaId, page, size) => storeService.getProducts(firmaId, { page, size });

export async function planProductSitemapSlugs(firmaId: number, fetcher: ProductSlugFetcher = defaultFetcher) {
  return planSlugsCore(firmaId, fetcher);
}

export async function fetchAllProductSlugs(firmaId: number): Promise<string[]> {
  const plan = await planProductSitemapSlugs(firmaId);
  return plan.slugs;
}