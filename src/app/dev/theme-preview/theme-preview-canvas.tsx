"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import {
  PreviewFooterAnchor,
  PreviewHomeView,
  PreviewListingView,
  PreviewPdpView,
  type PreviewView,
} from "./preview-routes";
import { ThemeCssInjector } from "@/components/theme/theme-css-injector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StoreThemeProvider } from "@/themes/provider";
import { resolveThemeCode, themeCodes, themes } from "@/themes/registry";
import type { ThemeCode } from "@/types/api";
import {
  SHARED_DEMO_PALETTE,
  buildPreviewConfig,
  buildPreviewHomeSections,
  buildPreviewProductPools,
  sampleCategories,
  sampleProducts,
} from "./sample-fixtures";
import {
  buildRichHomeSections,
  buildRichPreviewConfig,
  buildRichProductPools,
  buildRichProducts,
  richBrands,
  richCategories,
  richReviews,
} from "./sample-fixtures-rich";
import type { FirmaKategoriDto, FirmaMarkaDto, FirmaUrunDto, HomeSection, HomepageSectionData } from "@/types/api";
import {
  IDENTICAL_PREVIEW_HOME_SECTIONS,
  identicalPreviewCategories,
  identicalPreviewProductPools,
  identicalPreviewProducts,
} from "@/lib/shared-identical-preview-payload";
import { PREVIEW_HERO_IMAGE } from "@/lib/preview-media";

function PreviewStorefront({
  layout,
  localTheme,
  config,
  sections,
  productPools,
  view,
  previewCategories,
  previewProducts,
  previewBrands = [],
  sectionData,
}: {
  layout: "desktop" | "mobile";
  localTheme: ThemeCode;
  config: ReturnType<typeof buildPreviewConfig>;
  sections: ReturnType<typeof buildPreviewHomeSections>;
  productPools: ReturnType<typeof buildPreviewProductPools>;
  view: PreviewView;
  previewCategories: FirmaKategoriDto[];
  previewProducts: FirmaUrunDto[];
  previewBrands?: FirmaMarkaDto[];
  sectionData?: HomepageSectionData;
}) {
  return (
    <div className={layout === "mobile" ? "theme-preview-shell px-0 py-0" : ""} data-layout={layout}>
      <ThemeCssInjector themeCode={localTheme} brandColors={config.ayarlar} />
      <StoreThemeProvider initialThemeCode={localTheme} brandColors={config.ayarlar}>
        <StorefrontChrome config={config} categories={previewCategories} mainClassName="min-w-0 flex-1">
            {view === "home" && (
              <PreviewHomeView
                firmaId={0}
                config={config}
                sections={sections}
                productPools={productPools}
                categories={previewCategories}
                brands={previewBrands}
                sectionData={sectionData}
              />
            )}
            {view === "listing" && (
              <PreviewListingView products={previewProducts} categories={previewCategories} />
            )}
            {view === "pdp" && (
              <PreviewPdpView product={previewProducts[0]} related={previewProducts.slice(1, 5)} />
            )}
            {view === "footer" && (
              <>
                <PreviewHomeView
                  firmaId={0}
                  config={config}
                  sections={sections.slice(0, 1)}
                  productPools={productPools}
                  categories={previewCategories}
                  brands={previewBrands}
                  sectionData={sectionData}
                />
                <PreviewFooterAnchor />
              </>
            )}
        </StorefrontChrome>
      </StoreThemeProvider>
    </div>
  );
}

export function ThemePreviewCanvas({
  themeCode,
  layout,
  primary,
  secondary,
  accent,
  capture = false,
  view = "home",
  initialSharedPalette = false,
  mediaFault,
  contentMode = "svg",
  aboutNav = false,
  aboutLabel,
  aboutPos,
  builder03 = false,
  previewScenario = "recommended",
  identicalPayloadDigest,
  stressFixture = false,
}: {
  themeCode: string;
  layout: "desktop" | "mobile";
  primary?: string;
  secondary?: string;
  accent?: string;
  capture?: boolean;
  view?: PreviewView;
  initialSharedPalette?: boolean;
  mediaFault?: string;
  contentMode?: "svg" | "rich";
  aboutNav?: boolean;
  aboutLabel?: string;
  aboutPos?: string;
  builder03?: boolean;
  previewScenario?: "identical" | "recommended";
  identicalPayloadDigest?: string;
  stressFixture?: boolean;
}) {
  const isRich = contentMode === "rich";
  const useIdenticalPayload = isRich && previewScenario === "identical";
  const theme = resolveThemeCode(themeCode);
  const [keepColorsOnThemeSwitch, setKeepColorsOnThemeSwitch] = useState(true);
  const [localTheme, setLocalTheme] = useState<ThemeCode>(theme);
  const [colors, setColors] = useState({
    primary: primary ?? "",
    secondary: secondary ?? "",
    accent: accent ?? "",
  });
  const [useSharedPalette, setUseSharedPalette] = useState(initialSharedPalette);

  const effectiveColors = useSharedPalette ? SHARED_DEMO_PALETTE : colors;
  const captureTheme = resolveThemeCode(themeCode);
  const capturePalette = useMemo(
    () =>
      initialSharedPalette
        ? SHARED_DEMO_PALETTE
        : { primary: primary ?? "", secondary: secondary ?? "", accent: accent ?? "" },
    [initialSharedPalette, primary, secondary, accent],
  );

  const applyAboutNav = (base: ReturnType<typeof buildPreviewConfig>) =>
    aboutNav
      ? {
          ...base,
          aboutNavAktif: true,
          aboutNavEtiket: (aboutLabel ?? "").trim() || "Hakkımızda",
          aboutNavKonum: aboutPos === "END" ? "END" : "AFTER_HOME",
        }
      : base;
  const config = useMemo(
    () => applyAboutNav(isRich ? buildRichPreviewConfig(localTheme, effectiveColors, stressFixture) : buildPreviewConfig(localTheme, effectiveColors)),
    [isRich, stressFixture, localTheme, effectiveColors, aboutNav, aboutLabel, aboutPos],
  );
  const captureConfig = useMemo(
    () =>
      applyAboutNav(
        isRich
          ? buildRichPreviewConfig(captureTheme, capturePalette, stressFixture)
          : buildPreviewConfig(captureTheme, capturePalette),
      ),
    [isRich, stressFixture, captureTheme, capturePalette, aboutNav, aboutLabel, aboutPos],
  );
  const previewCategories = mediaFault === "empty-categories"
    ? []
    : useIdenticalPayload
      ? identicalPreviewCategories()
      : isRich
        ? richCategories
        : sampleCategories;
  const previewProducts = useMemo(
    () =>
      mediaFault === "empty-products"
        ? []
        : useIdenticalPayload
          ? identicalPreviewProducts()
          : isRich
            ? buildRichProducts()
            : sampleProducts,
    [isRich, mediaFault, useIdenticalPayload],
  );
  const sections = useMemo(() => {
    const themeForSections = capture ? captureTheme : localTheme;
    const base = builder03
      ? builder03PreviewSections()
      : useIdenticalPayload
        ? IDENTICAL_PREVIEW_HOME_SECTIONS
        : isRich
          ? buildRichHomeSections(themeForSections)
          : buildPreviewHomeSections();
    if (!mediaFault) return base;
    return base.map((section) => {
      if (section.type !== "hero") return section;
      const slide = section.ayarlar?.slides?.[0];
      if (!slide) return section;
      if (mediaFault === "hero-missing") {
        return { ...section, ayarlar: { ...section.ayarlar, slides: [{ ...slide, resimUrl: undefined }] } };
      }
      if (mediaFault === "hero-broken") {
        return {
          ...section,
          ayarlar: {
            ...section.ayarlar,
            slides: [{ ...slide, resimUrl: "http://127.0.0.1:9/__preview-broken-hero" }],
          },
        };
      }
      return section;
    });
  }, [builder03, capture, captureTheme, isRich, mediaFault, localTheme, useIdenticalPayload]);
  const productPools = useMemo(
    () =>
      mediaFault === "empty-products"
        ? { featured: [], newArrivals: [], bestSellers: [], discounted: [], trending: [], recommended: [], flashSale: [] }
        : useIdenticalPayload
          ? identicalPreviewProductPools(previewProducts)
          : isRich
            ? buildRichProductPools(previewProducts)
            : buildPreviewProductPools(),
    [isRich, mediaFault, previewProducts, useIdenticalPayload],
  );

  const resetThemeDefaults = useCallback(() => {
    setColors({ primary: "", secondary: "", accent: "" });
    setUseSharedPalette(false);
  }, []);

  const switchTheme = (code: ThemeCode) => {
    setLocalTheme(code);
    if (!keepColorsOnThemeSwitch) resetThemeDefaults();
  };

  if (capture) {
    return (
      <div
        data-preview-scenario={previewScenario}
        data-identical-payload-digest={useIdenticalPayload ? identicalPayloadDigest : undefined}
      >
      <PreviewStorefront
        layout={layout}
        localTheme={captureTheme}
        config={captureConfig}
        sections={sections}
        productPools={productPools}
        view={view}
        previewCategories={previewCategories}
        previewProducts={previewProducts}
        previewBrands={isRich ? richBrands : []}
        sectionData={isRich ? { reviews: richReviews, productsBySection: {} } : undefined}
      />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-muted/40 px-4 py-3 text-center text-xs text-muted-foreground">
        Geliştirme önizlemesi — üretim HomeSections / HeroSection / CategoryGrid bileşenleri. Sentetik veri.
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4 rounded-[var(--radius-card)] border border-border bg-card p-4 text-sm lg:sticky lg:top-4 lg:self-start">
          <p className="font-semibold">Tema kontrolleri</p>
          <div className="flex flex-wrap gap-2">
            {themeCodes.map((code) => (
              <Button
                key={code}
                type="button"
                size="sm"
                variant={localTheme === code ? "default" : "outline"}
                onClick={() => switchTheme(code)}
              >
                {themes[code].name}
              </Button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={keepColorsOnThemeSwitch}
              onChange={(e) => setKeepColorsOnThemeSwitch(e.target.checked)}
            />
            Tema değişiminde özel renkleri koru
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={useSharedPalette}
              onChange={(e) => setUseSharedPalette(e.target.checked)}
            />
            Ortak demo palet (#7c3aed / #5b21b6 / #f472b6)
          </label>
          {(
            [
              { field: "primary" as const, label: "Birincil" },
              { field: "secondary" as const, label: "İkincil" },
              { field: "accent" as const, label: "Vurgu" },
            ] as const
          ).map(({ field, label }) => (
            <label key={field} className="block space-y-1">
              <span className="text-xs text-muted-foreground">{label}</span>
              <Input
                type="text"
                placeholder="#2563eb"
                disabled={useSharedPalette}
                value={useSharedPalette ? SHARED_DEMO_PALETTE[field] : colors[field]}
                onChange={(e) => setColors((prev) => ({ ...prev, [field]: e.target.value }))}
              />
            </label>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={resetThemeDefaults}>
              Tema varsayılan renkleri
            </Button>
          </div>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant={layout === "desktop" ? "default" : "outline"} asChild>
              <Link href={`/dev/theme-preview?theme=${localTheme}&layout=desktop`}>Masaüstü</Link>
            </Button>
            <Button type="button" size="sm" variant={layout === "mobile" ? "default" : "outline"} asChild>
              <Link href={`/dev/theme-preview?theme=${localTheme}&layout=mobile`}>Mobil</Link>
            </Button>
          </div>
        </aside>

        <PreviewStorefront
          layout={layout}
          localTheme={localTheme}
          config={config}
          sections={sections}
          productPools={productPools}
          view={view}
          previewCategories={previewCategories}
          previewProducts={previewProducts}
          previewBrands={isRich ? richBrands : []}
          sectionData={isRich ? { reviews: richReviews, productsBySection: {} } : undefined}
        />
      </div>
    </div>
  );
}

function builder03PreviewSections(): HomeSection[] {
  return [
    {
      id: "preview-faq",
      type: "faq",
      baslik: "Sıkça Sorulan Sorular",
      altBaslik: "Bu bölüm satıcının yazdığı bilgilendirme metinlerini gösterir.",
      aktif: true,
      siraNo: 1,
      ayarlar: {
        layout: "image_left",
        source: "homepage",
        firstOpen: true,
        intro: "Sorular ve cevaplar ana sayfa düzenleyicisinden yönetilir.",
        resimUrl: PREVIEW_HERO_IMAGE,
        faqItems: [
          {
            id: "q1",
            soru: "Bu bölüm ne işe yarar?",
            cevap: "Ziyaretçilere mağaza hakkında kısa soru-cevap bilgisi sunar.",
            icon: "help",
          },
          {
            id: "q2",
            soru: "İçeriği kim düzenler?",
            cevap: "Mağaza yöneticisi soruları ve cevapları kendisi yazar.",
            icon: "info",
          },
          {
            id: "q3",
            soru: "SSS sayfası değişir mi?",
            cevap: "Ana sayfadaki sorular ayrı tutulur; SSS sayfası bu bölümden güncellenmez.",
            icon: "check",
          },
        ],
      },
    },
    {
      id: "preview-steps",
      type: "process_steps",
      baslik: "4 Kolay Adım",
      altBaslik: "Süreç anlatımı satıcı metinleriyle doldurulur.",
      aktif: true,
      siraNo: 2,
      ayarlar: {
        layout: "colored",
        showNumbers: true,
        intro: "Kart başlıkları ve açıklamaları önizleme için sentetik örneklerdir.",
        processSteps: [
          { id: "s1", baslik: "Bilgileri girin", altBaslik: "Birinci adım", aciklama: "Gerekli alanları doldurun.", icon: "user" },
          { id: "s2", baslik: "Seçiminizi yapın", altBaslik: "İkinci adım", aciklama: "Uygun seçeneği işaretleyin.", icon: "check" },
          { id: "s3", baslik: "Onayı bekleyin", altBaslik: "Üçüncü adım", aciklama: "İşlemin tamamlanmasını izleyin.", icon: "clock" },
          { id: "s4", baslik: "Sonucu görün", altBaslik: "Dördüncü adım", aciklama: "Son durumu kontrol edin.", icon: "star" },
        ],
      },
    },
  ];
}