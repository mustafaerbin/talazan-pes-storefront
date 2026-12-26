import type { Metadata } from "next";
import { HomePreviewClient } from "./home-preview-client";
import { isAllowedHomeBuilderParentOrigin } from "@/lib/home-builder-origins";
import { resolveHomeSections } from "@/lib/home-sections";
import { resolveFirmaId } from "@/lib/tenant";
import { getStoreData } from "@/modules/store/store.server";
import { resolveThemeCode } from "@/themes/registry";
import type { ThemeCode } from "@/types/api";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function EmbedHomePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ firmaId?: string; parentOrigin?: string; previewSession?: string }>;
}) {
  const params = await searchParams;
  const firmaId = params.firmaId ? Number(params.firmaId) : await resolveFirmaId();
  const parentOrigin =
    params.parentOrigin && isAllowedHomeBuilderParentOrigin(params.parentOrigin)
      ? params.parentOrigin
      : null;
  const previewSessionId = params.previewSession?.trim() || null;
  const { config, categories, brands, productPools, sectionData } = await getStoreData(firmaId);
  const { sections, explicitlyEmpty } = resolveHomeSections(config);

  const publishedThemeCode = resolveThemeCode(config.aktifTemaKodu ?? "modern") as ThemeCode;
  const publishedColors = {
    primary: config.ayarlar?.primaryColor,
    secondary: config.ayarlar?.secondaryColor,
    accent: config.ayarlar?.accentColor,
  };

  return (
    <HomePreviewClient
      firmaId={firmaId}
      initialConfig={config}
      initialSections={sections}
      initialExplicitlyEmpty={explicitlyEmpty}
      categories={categories}
      brands={brands}
      productPools={productPools}
      sectionData={sectionData}
      publishedThemeCode={publishedThemeCode}
      publishedColors={publishedColors}
      parentOrigin={parentOrigin}
      previewSessionId={previewSessionId}
    />
  );
}