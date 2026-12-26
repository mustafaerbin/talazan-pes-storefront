import type { MetadataRoute } from "next";
import { getRequestSiteUrl } from "@/lib/tenant";
import { mergeRobotsDisallow } from "@/lib/robots-private-paths";
import { chunkSlugs, planProductSitemapSlugs } from "@/lib/sitemap-products";
import { resolveFirmaId } from "@/lib/tenant";
import { getStoreConfig } from "@/modules/store/store.server";

async function buildSitemapUrls(siteUrl: string): Promise<string[]> {
  try {
    const firmaId = await resolveFirmaId();
    const plan = await planProductSitemapSlugs(firmaId);
    const productChunks = chunkSlugs(plan.slugs);
    const urls = [`${siteUrl}/sitemap/0.xml`];
    if (productChunks.length > 0 && !(productChunks.length === 1 && productChunks[0]!.length === 0)) {
      for (let i = 0; i < productChunks.length; i += 1) {
        urls.push(`${siteUrl}/sitemap/${i + 1}.xml`);
      }
    }
    return urls;
  } catch {
    return [`${siteUrl}/sitemap/0.xml`];
  }
}

export default async function robots(): Promise<MetadataRoute.Robots> {
  const siteUrl = await getRequestSiteUrl();
  const sitemap = await buildSitemapUrls(siteUrl);
  let robotsTxt: string | undefined;
  try {
    const config = await getStoreConfig();
    robotsTxt = config.seo?.robotsTxt;
  } catch {
    // default
  }

  if (robotsTxt) {
    const disallow = robotsTxt
      .split("\n")
      .filter((line) => line.startsWith("Disallow:"))
      .map((line) => line.replace("Disallow:", "").trim())
      .filter(Boolean);

    return {
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: mergeRobotsDisallow(disallow),
      },
      sitemap,
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: mergeRobotsDisallow([]),
    },
    sitemap,
  };
}
