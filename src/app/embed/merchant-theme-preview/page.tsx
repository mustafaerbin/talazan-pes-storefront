import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { MerchantThemePreviewClient } from "./merchant-theme-preview-client";
import { verifyEmbedPreviewGrant } from "@/lib/embed-preview-grant";
import { isAllowedHomeBuilderParentOrigin } from "@/lib/home-builder-origins";
import { resolveHomeSections } from "@/lib/home-sections";
import { getStoreData } from "@/modules/store/store.server";
import { resolveThemeCode } from "@/themes/registry";
import {
  buildRichHomeSections,
  buildRichProductPools,
  buildRichProducts,
  richBrands,
  richCategories,
} from "@/app/dev/theme-preview/sample-fixtures-rich";
import type { ThemeCode } from "@/types/api";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function modeFromParam(raw?: string): "current" | "recommended" | "sample" {
  if (raw === "current") return "current";
  if (raw === "sample") return "sample";
  return "recommended";
}

export default async function MerchantThemePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{
    firmaId?: string;
    parentOrigin?: string;
    previewSession?: string;
    candidateTheme?: string;
    mode?: string;
    embedGrant?: string;
  }>;
}) {
  const params = await searchParams;
  const firmaId = Number(params.firmaId);
  if (!Number.isFinite(firmaId) || firmaId <= 0) notFound();
  const parentOrigin =
    params.parentOrigin && isAllowedHomeBuilderParentOrigin(params.parentOrigin)
      ? params.parentOrigin
      : null;
  const previewSession = params.previewSession?.trim() || null;
  if (!parentOrigin || !previewSession) notFound();

  const mode = modeFromParam(params.mode);
  if (
    !verifyEmbedPreviewGrant(params.embedGrant, {
      firmaId,
      sessionId: previewSession,
      parentOrigin,
      mode,
    })
  ) {
    notFound();
  }

  const hdrs = await headers();
  const referer = hdrs.get("referer") ?? "";
  if (referer && !referer.startsWith(parentOrigin)) {
    notFound();
  }

  const candidateTheme = resolveThemeCode(params.candidateTheme ?? "modern") as ThemeCode;

  if (mode === "sample") {
    const products = buildRichProducts();
    const demoConfig = {
      firmaId,
      firmaIsim: "Örnek mağaza önizlemesi",
      aktifTemaKodu: candidateTheme,
      ayarlar: { siteBaslik: "Örnek mağaza" },
    };
    return (
      <MerchantThemePreviewClient
        firmaId={firmaId}
        config={demoConfig}
        sections={buildRichHomeSections(candidateTheme)}
        explicitlyEmpty={false}
        categories={richCategories}
        brands={richBrands}
        productPools={buildRichProductPools(products)}
        sectionData={{ reviews: [], productsBySection: {} }}
        previewThemeCode={candidateTheme}
        publishedThemeCode={candidateTheme}
        mode={mode}
        parentOrigin={parentOrigin}
        previewSessionId={previewSession}
        requireAdminHandshake
      />
    );
  }

  const { config, categories, brands, productPools, sectionData } = await getStoreData(firmaId);
  const published = resolveHomeSections(config);
  const publishedThemeCode = resolveThemeCode(config.aktifTemaKodu ?? "modern") as ThemeCode;
  const previewThemeCode = candidateTheme;
  const sections =
    mode === "current" ? published.sections : buildRichHomeSections(candidateTheme);

  return (
    <MerchantThemePreviewClient
      firmaId={firmaId}
      config={config}
      sections={sections}
      explicitlyEmpty={mode === "current" ? published.explicitlyEmpty : false}
      categories={categories}
      brands={brands}
      productPools={productPools}
      sectionData={sectionData}
      previewThemeCode={previewThemeCode}
      publishedThemeCode={publishedThemeCode}
      mode={mode}
      parentOrigin={parentOrigin}
      previewSessionId={previewSession}
      requireAdminHandshake
    />
  );
}