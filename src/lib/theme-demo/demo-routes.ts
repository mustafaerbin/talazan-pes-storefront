import { ROUTES } from "@/config/constants";
import { themeDemoHomePath, themeDemoListingPath, themeDemoProductPath } from "./paths";
import type { ThemeDemoScenario } from "./theme-demo-data";
import type { ThemeCode } from "@/types/api";

export type ThemeDemoRouteContext = {
  themeCode: ThemeCode;
  scenario: ThemeDemoScenario;
};

export function themeDemoHomeHref(ctx: ThemeDemoRouteContext): string {
  return themeDemoHomePath(ctx.themeCode, ctx.scenario);
}

export function themeDemoListingHref(ctx: ThemeDemoRouteContext, query?: Record<string, string>): string {
  const base = themeDemoListingPath(ctx.themeCode, ctx.scenario);
  if (!query || Object.keys(query).length === 0) return base;
  const u = new URL(base, "http://localhost");
  for (const [k, v] of Object.entries(query)) {
    if (v) u.searchParams.set(k, v);
  }
  return `${u.pathname}${u.search}`;
}

export function themeDemoProductHref(ctx: ThemeDemoRouteContext, slug: string): string {
  return themeDemoProductPath(ctx.themeCode, slug, ctx.scenario);
}

/** Production storefront paths → tema-onizleme sandbox (unknown paths stay unchanged). */
export function rewriteHrefForThemeDemo(href: string, ctx: ThemeDemoRouteContext | null): string {
  if (!ctx) return href;
  const path = href.split("?")[0] ?? href;
  const qs = href.includes("?") ? href.slice(href.indexOf("?")) : "";
  const params = qs ? Object.fromEntries(new URLSearchParams(qs)) : {};

  if (path === "/" || path === ROUTES.home) {
    return themeDemoHomeHref(ctx);
  }
  if (path === ROUTES.search || path === "/ara") {
    return themeDemoListingHref(ctx, { q: params.q ?? "" });
  }
  if (path.startsWith("/kategori/")) {
    const slug = path.replace("/kategori/", "");
    return themeDemoListingHref(ctx, { kategori: slug, q: params.q ?? "" });
  }
  if (path.startsWith("/katalog/")) {
    const slug = path.replace("/katalog/", "");
    return themeDemoListingHref(ctx, { liste: slug, q: params.q ?? "" });
  }
  if (path.startsWith("/urun/")) {
    const slug = path.replace("/urun/", "");
    return themeDemoProductHref(ctx, slug);
  }
  if (path.startsWith("/tema-onizleme/")) {
    return href;
  }
  return themeDemoListingHref(ctx);
}