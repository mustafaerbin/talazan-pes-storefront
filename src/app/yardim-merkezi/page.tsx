import { StoreLayoutShell } from "@/components/layout/store-layout-shell";
import { InformationPageShell } from "@/components/content/information-page-shell";
import { ContentPage } from "@/modules/content/content-page";
import Link from "next/link";
import { LABELS, PAGE_SLUGS, ROUTES } from "@/config/constants";
import { resolveFirmaId } from "@/lib/tenant";
import { getStoreConfig } from "@/modules/store/store.server";
import { storeService } from "@/services/store.service";
import { buildStoreMetadata } from "@/utils/seo";

export async function generateMetadata() {
  const config = await getStoreConfig(await resolveFirmaId()).catch(() => null);
  return await buildStoreMetadata(config, { title: LABELS.helpCenter, path: ROUTES.helpCenter });
}

export default async function HelpCenterPage() {
  const firmaId = await resolveFirmaId();
  const page = await storeService.getPage(firmaId, PAGE_SLUGS.helpCenter).catch(() => null);

  return (
    <StoreLayoutShell>
      <InformationPageShell title={page?.baslik || LABELS.helpCenter} breadcrumbLabel={LABELS.helpCenter}>
        {page?.icerik ? (
          <ContentPage page={page} hideTitle />
        ) : (
          <p className="text-muted-foreground">Sık sorulan sorulara göz atabilir veya bizimle iletişime geçebilirsiniz.</p>
        )}
        <div className="flex flex-wrap gap-4">
          <Link href={ROUTES.faq} className="font-medium underline underline-offset-4">{LABELS.faq}</Link>
          <Link href={ROUTES.contact} className="font-medium underline underline-offset-4">{LABELS.contact}</Link>
        </div>
      </InformationPageShell>
    </StoreLayoutShell>
  );
}
