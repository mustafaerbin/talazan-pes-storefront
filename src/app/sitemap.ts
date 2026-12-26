import type { MetadataRoute } from "next";
import { ROUTES } from "@/config/constants";
import { getRequestSiteUrl, resolveFirmaId } from "@/lib/tenant";
import { getStoreCategories } from "@/modules/store/store.server";
import { chunkSlugs, planProductSitemapSlugs } from "@/lib/sitemap-products";

/** id 0 = static + categories; id >= 1 = product chunks */
export async function generateSitemaps() {
  try {
    const firmaId = await resolveFirmaId();
    const plan = await planProductSitemapSlugs(firmaId);
    const productChunks = chunkSlugs(plan.slugs);
    if (productChunks.length === 0 || (productChunks.length === 1 && productChunks[0]!.length === 0)) {
      return [{ id: 0 }];
    }
    return [{ id: 0 }, ...productChunks.map((_, index) => ({ id: index + 1 }))];
  } catch {
    return [{ id: 0 }];
  }
}

export default async function sitemap(props: { id: Promise<number> | number }): Promise<MetadataRoute.Sitemap> {
  const rawId = props.id;
  const id = typeof rawId === "number" ? rawId : await rawId;
  const base = await getRequestSiteUrl();
  const firmaId = await resolveFirmaId();

  if (id === 0) {
    const staticRoutes = [
      "",
      ROUTES.search,
      ROUTES.about,
      ROUTES.contact,
      ROUTES.faq,
      ROUTES.helpCenter,
      ROUTES.blog,
      ROUTES.privacy,
      ROUTES.terms,
    ].map((path) => ({
      url: `${base}${path}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    }));

    let categoryRoutes: MetadataRoute.Sitemap = [];
    try {
      const categories = await getStoreCategories(firmaId);
      categoryRoutes = categories
        .filter((c) => c.slug)
        .map((c) => ({
          url: `${base}${ROUTES.category(c.slug!)}`,
          lastModified: new Date(),
          changeFrequency: "weekly" as const,
          priority: 0.6,
        }));
    } catch {
      // API unavailable
    }
    return [...staticRoutes, ...categoryRoutes];
  }

  try {
    const plan = await planProductSitemapSlugs(firmaId);
    const chunks = chunkSlugs(plan.slugs);
    const chunkIndex = id - 1;
    const slugs = chunks[chunkIndex] ?? [];
    return slugs.map((slug) => ({
      url: `${base}${ROUTES.product(slug)}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));
  } catch {
    return [];
  }
}