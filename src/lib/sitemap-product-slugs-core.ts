export const SITEMAP_PAGE_SIZE = 100;
export const SITEMAP_CHUNK_SIZE = 2000;
export const MAX_SITEMAP_PAGES_FETCH = 500;

export type ProductSlugFetcher = (
  firmaId: number,
  page: number,
  size: number,
) => Promise<{
  items: { slug?: string | null }[];
  pageInfo?: { totalPages?: number; totalElements?: number };
}>;

export interface ProductSitemapPlan {
  slugs: string[];
  totalPagesFetched: number;
  reportedTotalPages?: number;
  truncated: boolean;
  duplicateSlugsDropped: number;
}

export async function planProductSitemapSlugs(
  firmaId: number,
  fetcher: ProductSlugFetcher,
  pageSize = SITEMAP_PAGE_SIZE,
  maxPages = MAX_SITEMAP_PAGES_FETCH,
): Promise<ProductSitemapPlan> {
  const slugs = new Set<string>();
  let duplicateSlugsDropped = 0;
  let reportedTotalPages: number | undefined;
  let truncated = false;

  for (let page = 0; page < maxPages; page += 1) {
    const { items, pageInfo } = await fetcher(firmaId, page, pageSize);
    if (pageInfo?.totalPages != null) reportedTotalPages = pageInfo.totalPages;
    for (const p of items) {
      if (!p.slug) continue;
      if (slugs.has(p.slug)) duplicateSlugsDropped += 1;
      else slugs.add(p.slug);
    }
    const lastByTotal = reportedTotalPages != null ? page >= reportedTotalPages - 1 : items.length < pageSize;
    if (lastByTotal || items.length === 0) break;
    if (page === maxPages - 1) truncated = true;
  }

  if (reportedTotalPages != null && reportedTotalPages > maxPages) {
    truncated = true;
  }

  return {
    slugs: [...slugs],
    totalPagesFetched: Math.min(reportedTotalPages ?? slugs.size, maxPages),
    reportedTotalPages,
    truncated,
    duplicateSlugsDropped,
  };
}

export function chunkSlugs(slugs: string[], chunkSize = SITEMAP_CHUNK_SIZE): string[][] {
  const chunks: string[][] = [];
  for (let i = 0; i < slugs.length; i += chunkSize) {
    chunks.push(slugs.slice(i, i + chunkSize));
  }
  return chunks.length ? chunks : [[]];
}