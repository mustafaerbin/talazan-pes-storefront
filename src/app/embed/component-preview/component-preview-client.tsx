"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { ThemeCssInjector } from "@/components/theme/theme-css-injector";
import { StoreThemeProvider } from "@/themes/provider";
import { resolveThemeCode } from "@/themes/registry";
import type { ThemeCode } from "@/types/api";
import { HomeSections } from "@/modules/home/home-sections";
import {
  buildComponentPreviewContext,
  buildComponentPreviewSection,
  type PreviewContentMode,
} from "@/lib/component-preview/build-preview-section";

const VIEWPORT_WIDTH: Record<string, number> = {
  desktop: 720,
  tablet: 768,
  mobile: 390,
};

function PlaceholderBlock({ children }: { children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-muted-foreground/40 bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
      {children ?? "Örnek içerik bloğu"}
    </div>
  );
}

export function ComponentPreviewClient({
  componentId,
  variant,
  themeCode,
  viewport,
  contentMode,
  capture,
}: {
  componentId: string;
  variant: string;
  themeCode: string;
  viewport: "desktop" | "tablet" | "mobile";
  contentMode: PreviewContentMode;
  capture?: boolean;
}) {
  const localTheme = resolveThemeCode(themeCode) as ThemeCode;
  const section = useMemo(
    () =>
      buildComponentPreviewSection({
        componentId,
        variant,
        contentMode,
        themeCode: localTheme,
      }),
    [componentId, variant, contentMode, localTheme],
  );
  const ctx = useMemo(() => buildComponentPreviewContext(localTheme), [localTheme]);
  const width = VIEWPORT_WIDTH[viewport] ?? 720;

  useEffect(() => {
    document.documentElement.setAttribute("data-component-preview-ready", "true");
    if (capture) {
      document.documentElement.setAttribute("data-capture", "1");
    }
    document.documentElement.style.setProperty("--component-preview-width", `${width}px`);
    return () => {
      document.documentElement.removeAttribute("data-component-preview-ready");
    };
  }, [capture, width]);

  const sectionTree = (
    <div data-thumbnail-capture-target className="w-full bg-background">
      <HomeSections
        firmaId={0}
        config={ctx.config}
        sections={[section]}
        productPools={ctx.productPools}
        categories={ctx.categories}
        brands={ctx.brands}
        sectionData={ctx.sectionData}
      />
    </div>
  );

  return (
    <div
      className="component-preview-root min-h-0 bg-background text-foreground"
      data-component-preview-root
      data-component-id={componentId}
      data-variant={variant}
      style={{ width, maxWidth: "100%", margin: "0 auto" }}
    >
      <ThemeCssInjector themeCode={localTheme} brandColors={ctx.config.ayarlar} />
      <StoreThemeProvider initialThemeCode={localTheme} brandColors={ctx.config.ayarlar}>
        {componentId === "bosluk" || componentId === "ayirici" ? (
          <div className="px-4 py-6 space-y-4">
            <PlaceholderBlock />
            {sectionTree}
            <PlaceholderBlock />
          </div>
        ) : (
          sectionTree
        )}
      </StoreThemeProvider>
    </div>
  );
}