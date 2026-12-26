import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.css";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { AppProviders } from "@/providers/app-providers";
import { FirmaIdProvider } from "@/providers/firma-id-provider";
import { isIsolatedStorefrontRoute } from "@/lib/isolated-route";
import { getRequestSiteUrl, resolveFirmaId } from "@/lib/tenant";
import { getStoreConfig } from "@/modules/store/store.server";
import { buildStoreMetadata } from "@/utils/seo";
import { LABELS } from "@/config/constants";
import { resolveThemeCode } from "@/themes/theme-definitions";
import { readVitrinPreview } from "@/lib/vitrin-preview.server";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = await getRequestSiteUrl();
  if (await isIsolatedStorefrontRoute()) {
    return {
      title: "Tema önizleme",
      robots: { index: false, follow: false },
      metadataBase: new URL(siteUrl),
    };
  }
  try {
    const firmaId = await resolveFirmaId();
    const config = await getStoreConfig(firmaId);
    return await buildStoreMetadata(config, undefined, siteUrl);
  } catch {
    return {
      title: {
        default: LABELS.appName,
        template: `%s | ${LABELS.appName}`,
      },
      description: "Online alışveriş mağazası",
      metadataBase: new URL(siteUrl),
    };
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isolated = await isIsolatedStorefrontRoute();
  let firmaId = 0;
  if (!isolated) {
    try {
      firmaId = await resolveFirmaId();
    } catch {
      firmaId = 0;
    }
  }
  const siteUrl = await getRequestSiteUrl();
  let htmlTheme = resolveThemeCode(null);
  if (!isolated) {
    try {
      const preview = await readVitrinPreview();
      const config = await getStoreConfig(firmaId);
      htmlTheme = resolveThemeCode(
        preview.themeCode ?? config.aktifTemaKodu ?? config.ayarlar?.aktifTemaKodu,
      );
    } catch {
      /* fallback modern */
    }
  }

  return (
    <html lang="tr" data-theme={htmlTheme} suppressHydrationWarning>
      <body className={`${jakartaSans.variable} ${geistMono.variable} min-h-screen antialiased`}>
        <FirmaIdProvider firmaId={firmaId} siteUrl={siteUrl}>
          <ThemeProvider>
            <QueryProvider>
              <AppProviders>{children}</AppProviders>
            </QueryProvider>
          </ThemeProvider>
        </FirmaIdProvider>
      </body>
    </html>
  );
}