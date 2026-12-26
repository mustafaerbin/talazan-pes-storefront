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
  return await buildStoreMetadata(config, { title: LABELS.orderTracking, path: ROUTES.orderTracking, noIndex: true });
}

export default async function OrderTrackingPage() {
  const firmaId = await resolveFirmaId();
  const page = await storeService.getPage(firmaId, PAGE_SLUGS.orderTracking).catch(() => null);

  return (
    <StoreLayoutShell>
      <InformationPageShell title={page?.baslik || LABELS.orderTracking} breadcrumbLabel={LABELS.orderTracking}>
        {page?.icerik ? (
          <ContentPage page={page} hideTitle />
        ) : (
          <p className="text-muted-foreground">Siparişinizin güncel durumunu Siparişlerim sayfasından takip edebilirsiniz.</p>
        )}
        <div className="flex flex-wrap gap-4">
          <Link href={ROUTES.orders} className="font-medium underline underline-offset-4">{LABELS.orders}</Link>
        </div>
      </InformationPageShell>
    </StoreLayoutShell>
  );
}
