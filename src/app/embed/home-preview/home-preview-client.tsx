"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { ThemeCssInjector } from "@/components/theme/theme-css-injector";
import { HomeSections } from "@/modules/home/home-sections";
import { AboutPageView } from "@/modules/content/about-page-view";
import { mapApiHomeSection } from "@/lib/home-sections";
import {
  HOME_BUILDER_READY,
  type HomeBuilderDraftPayload,
  isHomeBuilderReady,
  isTrustedHomeBuilderParent,
  validateHomeBuilderDraftPayload,
} from "@/lib/home-builder-preview";
import { overlayPreviewAboutNav } from "@/lib/about-header-nav";
import { PreviewFixtureProvider } from "@/lib/preview-fixture/preview-fixture-context";
import { StoreThemeProvider } from "@/themes/provider";
import { resolveThemeCode } from "@/themes/registry";
import type {
  FirmaKategoriDto,
  FirmaMarkaDto,
  HomeProductPools,
  HomeSection,
  HomepageSectionData,
  SiteFooterDto,
  SiteHeaderDto,
  SiteSayfaDto,
  StoreConfigDto,
  ThemeCode,
} from "@/types/api";

export function HomePreviewClient({
  firmaId,
  initialConfig,
  initialSections,
  initialExplicitlyEmpty,
  categories,
  brands,
  productPools,
  sectionData,
  publishedThemeCode,
  publishedColors,
  parentOrigin,
  previewSessionId,
}: {
  firmaId: number;
  initialConfig: StoreConfigDto;
  initialSections: HomeSection[];
  initialExplicitlyEmpty: boolean;
  categories: FirmaKategoriDto[];
  brands: FirmaMarkaDto[];
  productPools: HomeProductPools;
  sectionData?: HomepageSectionData;
  publishedThemeCode: ThemeCode;
  publishedColors: { primary?: string; secondary?: string; accent?: string };
  parentOrigin: string | null;
  previewSessionId: string | null;
}) {
  const [previewTheme, setPreviewTheme] = useState<ThemeCode>(publishedThemeCode);
  const [colors, setColors] = useState(publishedColors);
  const [sections, setSections] = useState<HomeSection[]>(initialSections);
  const [explicitlyEmpty, setExplicitlyEmpty] = useState(initialExplicitlyEmpty);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [builderChrome, setBuilderChrome] = useState(true);
  const [headerDraft, setHeaderDraft] = useState<SiteHeaderDto | undefined>(initialConfig.header);
  const [footerDraft, setFooterDraft] = useState<SiteFooterDto | undefined>(initialConfig.footer);
  const [chromeEditor, setChromeEditor] = useState<"header" | "footer" | null>(null);
  const [selectedChromeElement, setSelectedChromeElement] = useState<string | null>(null);
  const [aboutEditor, setAboutEditor] = useState(false);
  const [aboutPage, setAboutPage] = useState<SiteSayfaDto | null>(null);

  const notifyReady = useCallback(() => {
    const parent = window.parent;
    if (parent === window) return;
    const targets = parentOrigin && isTrustedHomeBuilderParent(parentOrigin)
      ? [parentOrigin]
      : (() => {
          try {
            if (!document.referrer) return [];
            const origin = new URL(document.referrer).origin;
            return isTrustedHomeBuilderParent(origin) ? [origin] : [];
          } catch {
            return [];
          }
        })();
    for (const target of targets) {
      parent.postMessage(
        { type: HOME_BUILDER_READY, sessionId: previewSessionId ?? undefined },
        target,
      );
    }
  }, [parentOrigin, previewSessionId]);

  useEffect(() => {
    notifyReady();
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent) return;
      if (!isTrustedHomeBuilderParent(event.origin)) return;
      if (parentOrigin && event.origin !== parentOrigin) return;
      if (isHomeBuilderReady(event.data)) {
        if (
          previewSessionId &&
          event.data.sessionId &&
          event.data.sessionId !== previewSessionId
        ) {
          return;
        }
        notifyReady();
        return;
      }
      const validated = validateHomeBuilderDraftPayload(event.data);
      if (!validated.ok) return;
      applyDraft(validated.value);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [notifyReady, parentOrigin, previewSessionId]);

  useEffect(() => {
    const report = () => {
      const parent = window.parent;
      if (parent === window || !parentOrigin || !isTrustedHomeBuilderParent(parentOrigin)) return;
      parent.postMessage(
        {
          type: "talazan-home-builder-viewport-report",
          sessionId: previewSessionId ?? undefined,
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
        },
        parentOrigin,
      );
    };
    report();
    window.addEventListener("resize", report);
    return () => window.removeEventListener("resize", report);
  }, [parentOrigin, previewSessionId]);

  function applyDraft(draft: HomeBuilderDraftPayload) {
    if (draft.sessionId && previewSessionId && draft.sessionId !== previewSessionId) return;
    if (draft.themeCode) setPreviewTheme(resolveThemeCode(draft.themeCode));
    if (draft.primary !== undefined || draft.secondary !== undefined || draft.accent !== undefined) {
      setColors((prev) => ({
        primary: draft.primary ?? prev.primary,
        secondary: draft.secondary ?? prev.secondary,
        accent: draft.accent ?? prev.accent,
      }));
    }
    if (draft.sections) {
      const normalized = normalizePreviewSections(draft.sections);
      setSections(normalized);
      setExplicitlyEmpty(normalized.filter((s) => s.aktif).length === 0);
    }
    if (draft.viewport) setViewport(draft.viewport);
    if (draft.selectedSectionId !== undefined) setSelectedSectionId(draft.selectedSectionId);
    if (draft.builderChrome !== undefined) setBuilderChrome(Boolean(draft.builderChrome));
    if (draft.header) setHeaderDraft(draft.header);
    if (draft.footer) setFooterDraft(draft.footer);
    if (draft.chromeEditor) setChromeEditor(draft.chromeEditor);
    if (draft.selectedChromeElement !== undefined) setSelectedChromeElement(draft.selectedChromeElement);
    if (draft.aboutEditor) {
      setAboutEditor(true);
      if (draft.aboutPage) setAboutPage(draft.aboutPage);
    }
  }

  const config = useMemo(
    () => {
      const next = {
        ...initialConfig,
        aktifTemaKodu: previewTheme,
        ayarlar: {
          ...initialConfig.ayarlar,
          primaryColor: colors.primary ?? initialConfig.ayarlar?.primaryColor,
          secondaryColor: colors.secondary ?? initialConfig.ayarlar?.secondaryColor,
          accentColor: colors.accent ?? initialConfig.ayarlar?.accentColor,
        },
        header: headerDraft ?? initialConfig.header,
        footer: footerDraft ?? initialConfig.footer,
      };
      return aboutEditor ? overlayPreviewAboutNav(next, aboutPage) : next;
    },
    [initialConfig, previewTheme, colors, headerDraft, footerDraft, aboutEditor, aboutPage],
  );

  const themeBrand = useMemo(
    () => ({
      primaryColor: colors.primary || undefined,
      secondaryColor: colors.secondary || undefined,
      accentColor: colors.accent || undefined,
    }),
    [colors],
  );

  useEffect(() => {
    if (!selectedSectionId) return;
    const node = document.querySelector(`[data-home-section-id="${CSS.escape(selectedSectionId)}"]`);
    if (!(node instanceof HTMLElement)) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  }, [selectedSectionId, sections]);

  useEffect(() => {
    if (!chromeEditor) return;
    const target =
      chromeEditor === "footer"
        ? document.querySelector("[data-chrome-element='footer']")
        : document.querySelector("[data-chrome-element='header']");
    if (!(target instanceof HTMLElement)) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: chromeEditor === "footer" ? "end" : "start" });
  }, [chromeEditor, selectedChromeElement, headerDraft, footerDraft]);

  useEffect(() => {
    if (!chromeEditor) return;
    const onClick = (event: MouseEvent) => {
      const node = (event.target as HTMLElement | null)?.closest("[data-chrome-element]");
      if (!(node instanceof HTMLElement)) return;
      const elementId = node.getAttribute("data-chrome-element");
      if (!elementId) return;
      event.preventDefault();
      event.stopPropagation();
      setSelectedChromeElement(elementId);
      const parent = window.parent;
      if (parent === window || !parentOrigin || !isTrustedHomeBuilderParent(parentOrigin)) return;
      parent.postMessage(
        {
          type: "talazan-home-builder-chrome-select",
          sessionId: previewSessionId ?? undefined,
          elementId,
        },
        parentOrigin,
      );
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [chromeEditor, parentOrigin, previewSessionId]);

  const handleSectionSelect = useCallback((sectionId: string) => {
    setSelectedSectionId(sectionId);
    const parent = window.parent;
    if (parent === window || !parentOrigin || !isTrustedHomeBuilderParent(parentOrigin)) return;
    parent.postMessage(
      {
        type: "talazan-home-builder-section-select",
        sessionId: previewSessionId ?? undefined,
        sectionId,
      },
      parentOrigin,
    );
  }, [parentOrigin, previewSessionId]);

  return (
    <PreviewFixtureProvider previewTheme={previewTheme}>
      <StoreThemeProvider initialThemeCode={previewTheme} brandColors={themeBrand}>
        <ThemeCssInjector themeCode={previewTheme} brandColors={themeBrand} />
        <div
          className="min-h-screen w-full bg-background"
          data-home-builder-preview="true"
          data-home-builder-viewport={viewport}
          data-chrome-editor={chromeEditor ?? undefined}
          data-selected-chrome={selectedChromeElement ?? undefined}
        >
          <StorefrontChrome config={config} categories={categories} mainClassName="min-w-0 flex-1">
          {aboutEditor ? (
            <div className="px-4 py-8">
              <AboutPageView page={aboutPage} unpublished={!aboutPage} />
            </div>
          ) : (
          <HomeSections
            firmaId={firmaId}
            config={config}
            sections={sections}
            explicitlyEmpty={explicitlyEmpty}
            productPools={productPools}
            categories={categories}
            brands={brands}
            sectionData={sectionData}
            builderChrome={
              builderChrome
                ? { selectedSectionId, onSelectSection: handleSectionSelect }
                : undefined
            }
          />
          )}
          </StorefrontChrome>
        </div>
      </StoreThemeProvider>
    </PreviewFixtureProvider>
  );
}

function normalizePreviewSections(sections: HomeSection[]): HomeSection[] {
  const seen = new Set<string>();
  return sections.map((section, index) => {
    let id = section.id?.trim() || `${section.type}-${section.siraNo ?? index + 1}`;
    if (seen.has(id)) {
      id = `${id}-${index + 1}`;
    }
    seen.add(id);
    return { ...section, id };
  });
}

/** Map API DTO list from postMessage save round-trip (admin passes storefront-shaped sections). */
export function mapDraftSectionsFromApi(
  dtos: { bolumKodu?: string; baslik?: string; aktif?: boolean; siraNo?: number; ayarlar?: string; id?: number }[],
): HomeSection[] {
  return dtos
    .map((dto) =>
      mapApiHomeSection({
        id: dto.id,
        bolumKodu: dto.bolumKodu,
        baslik: dto.baslik,
        aktif: dto.aktif,
        siraNo: dto.siraNo,
        ayarlar: dto.ayarlar,
      }),
    )
    .filter((s): s is HomeSection => s != null);
}