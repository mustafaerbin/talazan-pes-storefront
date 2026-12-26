import { WhatsAppFab } from "@/components/layout/whatsapp-fab";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { ThemeCssInjector } from "@/components/theme/theme-css-injector";
import { StoreThemeProvider } from "@/themes/provider";
import { getStoreCategories, getStoreConfig } from "@/modules/store/store.server";
import { resolveFirmaId } from "@/lib/tenant";
import { readVitrinPreview } from "@/lib/vitrin-preview.server";
import type { FirmaKategoriDto } from "@/types/api";

interface StoreLayoutShellProps {
  children: React.ReactNode;
  categories?: FirmaKategoriDto[];
  fullWidth?: boolean;
}

export async function StoreLayoutShell({
  children,
  categories: categoriesProp,
  fullWidth = false,
}: StoreLayoutShellProps) {
  const firmaId = await resolveFirmaId();
  let config;

  try {
    config = await getStoreConfig(firmaId);
  } catch {
    config = {
      firmaId,
      firmaIsim: "Mağaza",
      aktifTemaKodu: "modern",
    };
  }

  const categories =
    categoriesProp && categoriesProp.length > 0
      ? categoriesProp
      : await getStoreCategories(firmaId).catch(() => []);

  const preview = await readVitrinPreview();
  const themeCode = preview.themeCode ?? config.aktifTemaKodu ?? config.ayarlar?.aktifTemaKodu;
  const sidebarNav = themeCode === "sidebar";
  const brandColors = {
    primaryColor: preview.primary ?? config.ayarlar?.primaryColor,
    secondaryColor: preview.secondary ?? config.ayarlar?.secondaryColor,
    accentColor: preview.accent ?? config.ayarlar?.accentColor,
  };

  return (
    <>
      <ThemeCssInjector themeCode={themeCode} brandColors={brandColors} />
      <StoreThemeProvider initialThemeCode={themeCode} brandColors={brandColors}>
        <StorefrontChrome
          config={config}
          categories={categories}
          mainClassName={
            fullWidth || sidebarNav
              ? "min-w-0 flex-1"
              : "container mx-auto min-w-0 flex-1 px-4 py-8"
          }
        >
          {children}
        </StorefrontChrome>
        <WhatsAppFab phone={config.ayarlar?.whatsappNo} storeName={config.firmaIsim} />
      </StoreThemeProvider>
    </>
  );
}
