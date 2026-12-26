import { StoreLayoutShell } from "@/components/layout/store-layout-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { AboutPageView } from "@/modules/content/about-page-view";
import { LABELS, PAGE_SLUGS, ROUTES } from "@/config/constants";
import { resolveAboutLayout } from "@/lib/about-page-layout";
import { getRequestSiteUrl, resolveFirmaId } from "@/lib/tenant";
import { getStoreConfig } from "@/modules/store/store.server";
import { storeService } from "@/services/store.service";
import { JsonLd } from "@/components/seo/json-ld";
import { buildStoreMetadata, buildWebPageJsonLd } from "@/utils/seo";

async function getPageOrNull(firmaId: number, slug: string) {
  try {
    return await storeService.getPage(firmaId, slug);
  } catch {
    return null;
  }
}

export async function generateMetadata() {
  const firmaId = await resolveFirmaId();
  const [config, page] = await Promise.all([
    getStoreConfig(firmaId).catch(() => null),
    getPageOrNull(firmaId, PAGE_SLUGS.about),
  ]);
  return await buildStoreMetadata(config, {
    title: page?.metaTitle ?? page?.baslik ?? LABELS.about,
    description: page?.metaDescription,
    path: ROUTES.about,
  });
}

export default async function AboutPage() {
  const firmaId = await resolveFirmaId();
  const [config, page] = await Promise.all([
    getStoreConfig(firmaId).catch(() => null),
    getPageOrNull(firmaId, PAGE_SLUGS.about),
  ]);
  const siteUrl = await getRequestSiteUrl();
  const layout = resolveAboutLayout(page?.duzen);

  return (
    <StoreLayoutShell fullWidth={layout === "COVER_BANNER"}>
      {page && config && <JsonLd data={await buildWebPageJsonLd(page, config, siteUrl)} />}
      <div className={layout === "COVER_BANNER" ? "space-y-6" : "mx-auto max-w-5xl space-y-6"}>
        <div className={layout === "COVER_BANNER" ? "container mx-auto px-4 pt-6" : undefined}>
          <Breadcrumbs items={[{ label: LABELS.about }]} />
        </div>
        <AboutPageView page={page} unpublished={!page} />
      </div>
    </StoreLayoutShell>
  );
}
