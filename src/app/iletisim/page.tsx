import { StoreLayoutShell } from "@/components/layout/store-layout-shell";
import { InformationPageShell } from "@/components/content/information-page-shell";
import { ContactForm } from "@/modules/content/contact-form";
import { ContentPage } from "@/modules/content/content-page";
import { LABELS, PAGE_SLUGS, ROUTES } from "@/config/constants";
import { resolveFirmaId } from "@/lib/tenant";
import { getStoreConfig } from "@/modules/store/store.server";
import { storeService } from "@/services/store.service";
import { buildStoreMetadata } from "@/utils/seo";

export async function generateMetadata() {
  const firmaId = await resolveFirmaId();
  const config = await getStoreConfig(firmaId).catch(() => null);
  return await buildStoreMetadata(config, { title: LABELS.contact, path: ROUTES.contact });
}

export default async function ContactPage() {
  const firmaId = await resolveFirmaId();
  const config = await getStoreConfig(firmaId).catch(() => null);
  let page = null;
  try {
    page = await storeService.getPage(firmaId, PAGE_SLUGS.contact);
  } catch {
    // fallback
  }

  return (
    <StoreLayoutShell>
      <InformationPageShell
        title={LABELS.contactUs}
        description={config?.ayarlar?.iletisimEmail || undefined}
        breadcrumbLabel={LABELS.contact}
      >
        {page && <ContentPage page={page} />}
        <ContactForm email={config?.ayarlar?.iletisimEmail} phone={config?.ayarlar?.iletisimTelefon} />
      </InformationPageShell>
    </StoreLayoutShell>
  );
}
