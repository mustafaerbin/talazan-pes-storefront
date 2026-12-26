import { StoreLayoutShell } from "@/components/layout/store-layout-shell";
import { HomeSections } from "@/modules/home/home-sections";
import { resolveHomeSections } from "@/lib/home-sections";
import { getStoreData } from "@/modules/store/store.server";
import { getRequestSiteUrl, resolveFirmaId } from "@/lib/tenant";
import { JsonLd } from "@/components/seo/json-ld";
import { buildOrganizationJsonLd, buildStoreMetadata } from "@/utils/seo";

export async function generateMetadata() {
  const firmaId = await resolveFirmaId();
  try {
    const { config } = await getStoreData(firmaId);
    return await buildStoreMetadata(config);
  } catch {
    return await buildStoreMetadata(null);
  }
}

export default async function HomePage() {
  const firmaId = await resolveFirmaId();
  const { config, categories, brands, productPools, sectionData } = await getStoreData(firmaId);
  const { sections, explicitlyEmpty } = resolveHomeSections(config);
  const siteUrl = await getRequestSiteUrl();

  return (
    <StoreLayoutShell categories={categories} fullWidth>
      <JsonLd data={await buildOrganizationJsonLd(config, siteUrl)} />
      <HomeSections
        firmaId={firmaId}
        config={config}
        sections={sections}
        explicitlyEmpty={explicitlyEmpty}
        productPools={productPools}
        categories={categories}
        brands={brands}
        sectionData={sectionData}
      />
    </StoreLayoutShell>
  );
}
