"use client";

import { useMemo } from "react";
import { StorefrontChrome } from "@/components/layout/storefront-chrome";
import { ThemeCssInjector } from "@/components/theme/theme-css-injector";
import { StoreThemeProvider } from "@/themes/provider";
import { HomeSections } from "@/modules/home/home-sections";
import { ThemeDemoCatalogListing } from "@/components/theme-demo/theme-demo-catalog-listing";
import { ThemeDemoProductDetail } from "@/components/theme-demo/theme-demo-product-detail";
import { ThemeDemoNavigationProvider } from "@/lib/theme-demo/theme-demo-navigation";
import {
  buildThemeDemoStore,
  mapProductsToVitrinMedia,
  normalizeThemeDemoCode,
  type ThemeDemoScenario,
} from "@/lib/theme-demo/theme-demo-data";
import type { ThemeCode } from "@/types/api";

type DemoView = "home" | "listing" | "pdp";

export function ThemeDemoInner({
  themeCode: initialTheme,
  scenario,
  view,
  productSlug,
}: {
  themeCode: string;
  scenario: ThemeDemoScenario;
  view: DemoView;
  productSlug?: string;
}) {
  const themeCode = normalizeThemeDemoCode(initialTheme);
  const store = useMemo(() => buildThemeDemoStore(themeCode, scenario), [themeCode, scenario]);
  const products = useMemo(() => mapProductsToVitrinMedia(store.products), [store.products]);
  const product = productSlug
    ? products.find((p) => p.slug === productSlug) ?? products[0]
    : products[0];

  return (
    <div
      data-theme-demo-ready="true"
      data-theme-demo-view={view}
      data-theme-demo-scenario={scenario}
      data-expected-theme-code={themeCode}
      className="min-h-screen min-w-0"
    >
    <ThemeDemoNavigationProvider themeCode={themeCode} scenario={scenario}>
      <ThemeCssInjector themeCode={themeCode} brandColors={store.config.ayarlar} />
      <StoreThemeProvider initialThemeCode={themeCode} brandColors={store.config.ayarlar}>
        <StorefrontChrome config={store.config} categories={store.categories} mainClassName="min-w-0 flex-1">
          {view === "home" && (
            <HomeSections
              firmaId={0}
              config={store.config}
              sections={store.sections}
              productPools={store.productPools}
              categories={store.categories}
              brands={[]}
            />
          )}
          {view === "listing" && (
            <ThemeDemoCatalogListing
              themeCode={themeCode}
              scenario={scenario}
              categories={store.categories}
              products={products}
            />
          )}
          {view === "pdp" && product && (
            <ThemeDemoProductDetail product={product} related={products.filter((p) => p.id !== product.id).slice(0, 4)} />
          )}
        </StorefrontChrome>
      </StoreThemeProvider>
    </ThemeDemoNavigationProvider>
    </div>
  );
}