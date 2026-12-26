import type { ThemeCode } from "@/types/api";
import type { ThemeDemoScenario } from "./theme-demo-data";

export function themeDemoHomePath(themeCode: string, scenario: ThemeDemoScenario = "recommended"): string {
  const q = scenario === "identical" ? "?senaryo=ayni" : "";
  return `/tema-onizleme/${encodeURIComponent(themeCode)}${q}`;
}

export function themeDemoListingPath(themeCode: string, scenario: ThemeDemoScenario = "recommended"): string {
  const base = `/tema-onizleme/${encodeURIComponent(themeCode)}/ara`;
  return scenario === "identical" ? `${base}?senaryo=ayni` : base;
}

export function themeDemoProductPath(themeCode: string, slug: string, scenario: ThemeDemoScenario = "recommended"): string {
  const base = `/tema-onizleme/${encodeURIComponent(themeCode)}/urun/${encodeURIComponent(slug)}`;
  return scenario === "identical" ? `${base}?senaryo=ayni` : base;
}

export function parseThemeDemoScenario(params: URLSearchParams): ThemeDemoScenario {
  return params.get("senaryo") === "ayni" ? "identical" : "recommended";
}

export function themeDemoPublicUrl(storefrontOrigin: string, themeCode: ThemeCode): string {
  return `${storefrontOrigin.replace(/\/+$/, "")}${themeDemoHomePath(themeCode)}`;
}