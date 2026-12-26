"use client";

import { useCallback, useEffect, useState } from "react";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { ThemeCssInjector } from "@/components/theme/theme-css-injector";
import { PreviewFixtureProvider } from "@/lib/preview-fixture/preview-fixture-context";
import { HomeSections } from "@/modules/home/home-sections";
import { StoreThemeProvider } from "@/themes/provider";
import {
  MERCHANT_THEME_PREVIEW_ACK,
  MERCHANT_THEME_PREVIEW_READY,
} from "@/lib/merchant-theme-preview-messages";
import { isTrustedHomeBuilderParent } from "@/lib/home-builder-preview";
import type {
  FirmaKategoriDto,
  FirmaMarkaDto,
  HomeProductPools,
  HomeSection,
  HomepageSectionData,
  StoreConfigDto,
  ThemeCode,
} from "@/types/api";

export function MerchantThemePreviewClient({
  firmaId,
  config,
  sections,
  explicitlyEmpty,
  categories,
  brands,
  productPools,
  sectionData,
  previewThemeCode,
  publishedThemeCode,
  mode,
  parentOrigin,
  previewSessionId,
  requireAdminHandshake,
}: {
  firmaId: number;
  config: StoreConfigDto;
  sections: HomeSection[];
  explicitlyEmpty: boolean;
  categories: FirmaKategoriDto[];
  brands: FirmaMarkaDto[];
  productPools: HomeProductPools;
  sectionData: HomepageSectionData;
  previewThemeCode: ThemeCode;
  publishedThemeCode: ThemeCode;
  mode: "current" | "recommended" | "sample";
  parentOrigin: string;
  previewSessionId: string;
  requireAdminHandshake: boolean;
}) {
  const [handshakeOk, setHandshakeOk] = useState(false);

  const notifyReady = useCallback(() => {
    const target = window.opener ?? (window.parent !== window ? window.parent : null);
    if (!target || !isTrustedHomeBuilderParent(parentOrigin)) return;
    target.postMessage(
      { type: MERCHANT_THEME_PREVIEW_READY, sessionId: previewSessionId },
      parentOrigin,
    );
  }, [parentOrigin, previewSessionId]);

  useEffect(() => {
    notifyReady();
    if (!requireAdminHandshake) {
      setHandshakeOk(true);
      return;
    }
    const hasOpener = window.opener != null;
    const framed = window.parent !== window;
    if (!hasOpener && !framed) {
      setHandshakeOk(true);
      return;
    }
    let acked = false;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== parentOrigin || !isTrustedHomeBuilderParent(event.origin)) return;
      if (event.source !== window.opener && event.source !== window.parent) return;
      if (event.data?.type !== MERCHANT_THEME_PREVIEW_ACK) return;
      if (event.data?.sessionId !== previewSessionId) return;
      acked = true;
      setHandshakeOk(true);
    };
    window.addEventListener("message", onMessage);
    const timeout = window.setTimeout(() => {
      if (!acked) setHandshakeOk(false);
    }, 12000);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timeout);
    };
  }, [notifyReady, parentOrigin, previewSessionId, requireAdminHandshake]);

  const brandColors = {
    primaryColor: config.ayarlar?.primaryColor,
    secondaryColor: config.ayarlar?.secondaryColor,
    accentColor: config.ayarlar?.accentColor,
  };

  if (requireAdminHandshake && !handshakeOk) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-sm text-muted-foreground" data-merchant-preview-gate="pending">
        Güvenli önizleme bağlantısı doğrulanıyor…
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-background"
      data-merchant-theme-preview={mode}
      data-merchant-preview-ready="true"
      data-preview-theme={previewThemeCode}
    >
      <div className="border-b bg-muted/40 px-4 py-2 text-sm flex flex-wrap gap-3 items-center justify-between">
        <span>
          {mode === "current"
            ? "Mevcut ana sayfa — kendi ürünleriniz"
            : mode === "sample"
              ? "Örnek mağaza verisi — seçili tema"
              : "Önerilen tasarım — kendi ürünleriniz"}
        </span>
        <span className="text-muted-foreground text-xs">
          Tema: {previewThemeCode}
          {publishedThemeCode !== previewThemeCode ? ` (yayın: ${publishedThemeCode})` : ""}
        </span>
        <a
          className="text-xs underline"
          href={`/tema-onizleme/${encodeURIComponent(previewThemeCode)}`}
          target="_blank"
          rel="noreferrer"
        >
          Örnek mağazaya dön
        </a>
      </div>
      <ThemeCssInjector themeCode={previewThemeCode} brandColors={brandColors} />
      <PreviewFixtureProvider previewTheme={previewThemeCode}>
        <StoreThemeProvider initialThemeCode={previewThemeCode} brandColors={brandColors}>
          <StorefrontChrome config={config} categories={categories} mainClassName="min-w-0 flex-1">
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
          </StorefrontChrome>
        </StoreThemeProvider>
      </PreviewFixtureProvider>
    </div>
  );
}