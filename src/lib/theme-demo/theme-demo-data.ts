import { VITRIN_DEMO_MEDIA } from "@/lib/vitrin-demo-media";
import { buildRichHomeSections, buildRichPreviewConfig, buildRichProductPools, buildRichProducts, richCategories } from "@/app/dev/theme-preview/sample-fixtures-rich";
import {
  IDENTICAL_PREVIEW_HOME_SECTIONS,
  identicalPreviewCategories,
  identicalPreviewProductPools,
  identicalPreviewProducts,
} from "@/lib/shared-identical-preview-payload";
import type { ThemeCode } from "@/types/api";
import { resolveThemeCode, themeCodes } from "@/themes/registry";

export type ThemeDemoScenario = "recommended" | "identical";

export function normalizeThemeDemoCode(raw: string): ThemeCode {
  return resolveThemeCode(raw);
}

export function themeDemoNavigationOrder(): ThemeCode[] {
  return themeCodes;
}

export function adjacentThemeCode(code: ThemeCode, dir: -1 | 1): ThemeCode {
  const list = themeDemoNavigationOrder();
  const idx = list.indexOf(code);
  if (idx < 0) return list[0]!;
  const next = (idx + dir + list.length) % list.length;
  return list[next]!;
}

export function buildThemeDemoStore(themeCode: ThemeCode, scenario: ThemeDemoScenario) {
  const identical = scenario === "identical";
  const products = identical ? identicalPreviewProducts() : buildRichProducts();
  const config = buildRichPreviewConfig(themeCode, {});
  config.firmaIsim = "Yolcu Outdoor";
  config.ayarlar = {
    ...config.ayarlar,
    siteBaslik: "Yolcu Outdoor — Örnek Mağaza",
    aktifTemaKodu: themeCode,
  };

  const sections = identical ? IDENTICAL_PREVIEW_HOME_SECTIONS : buildRichHomeSections(themeCode);
  const productPools = identical ? identicalPreviewProductPools(products) : buildRichProductPools(products);
  const categories = identical ? identicalPreviewCategories() : richCategories;

  return { config, sections, productPools, products, categories };
}

/** Tanıtım ürün görselleri — vitrin-demo yolundan (geliştirme photos-r3 ile aynı set). */
export function mapProductsToVitrinMedia<T extends { resim?: string | null }>(items: T[]): T[] {
  return items.map((p) => ({
    ...p,
    resim: p.resim?.replace("/dev-preview/premium-demo/photos-r3", "/vitrin-demo/media") ?? p.resim,
  }));
}

export const THEME_DEMO_DISCLAIMER =
  "Örnek mağaza — içerikler tanıtım amaçlıdır. Gerçek sipariş veya ödeme alınmaz.";