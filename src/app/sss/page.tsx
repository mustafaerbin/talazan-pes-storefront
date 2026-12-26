import { StoreLayoutShell } from "@/components/layout/store-layout-shell";
import { InformationPageShell } from "@/components/content/information-page-shell";
import { ContentPage } from "@/modules/content/content-page";
import { FaqAccordion } from "@/modules/content/faq-accordion";
import { LABELS, PAGE_SLUGS, ROUTES } from "@/config/constants";
import { resolveFirmaId } from "@/lib/tenant";
import { getStoreConfig } from "@/modules/store/store.server";
import { storeService } from "@/services/store.service";
import { buildStoreMetadata } from "@/utils/seo";

export async function generateMetadata() {
  const config = await getStoreConfig(await resolveFirmaId()).catch(() => null);
  return await buildStoreMetadata(config, { title: LABELS.faq, path: ROUTES.faq });
}

export default async function FaqPage() {
  const firmaId = await resolveFirmaId();
  let page = null;
  try {
    page = await storeService.getPage(firmaId, PAGE_SLUGS.faq);
  } catch {
    // fallback
  }

  return (
    <StoreLayoutShell>
      <InformationPageShell title={page?.baslik || LABELS.faq} breadcrumbLabel={LABELS.faq}>
        {page?.icerik && !page.icerik.startsWith("[") ? (
          <ContentPage page={page} hideTitle />
        ) : (
          <FaqAccordion content={page?.icerik} />
        )}
      </InformationPageShell>
    </StoreLayoutShell>
  );
}
