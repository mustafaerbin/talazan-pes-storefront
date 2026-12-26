"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ThemeDemoScenario } from "./theme-demo-data";
import { rewriteHrefForThemeDemo } from "./demo-routes";
import { themeDemoListingPath, themeDemoProductPath } from "./paths";
import type { ThemeCode } from "@/types/api";

type DemoNav = {
  themeCode: ThemeCode;
  scenario: ThemeDemoScenario;
  productHref: (slug: string) => string;
  listingHref: string;
  resolveHref: (href: string) => string;
  linkPrefetch: false;
  isDemo: true;
};

const ThemeDemoNavContext = createContext<DemoNav | null>(null);

export function ThemeDemoNavigationProvider({
  themeCode,
  scenario,
  children,
}: {
  themeCode: ThemeCode;
  scenario: ThemeDemoScenario;
  children: ReactNode;
}) {
  const ctx = { themeCode, scenario };
  const value: DemoNav = {
    themeCode,
    scenario,
    isDemo: true,
    listingHref: themeDemoListingPath(themeCode, scenario),
    productHref: (slug) => themeDemoProductPath(themeCode, slug, scenario),
    resolveHref: (href) => rewriteHrefForThemeDemo(href, ctx),
    linkPrefetch: false,
  };
  return <ThemeDemoNavContext.Provider value={value}>{children}</ThemeDemoNavContext.Provider>;
}

export function useThemeDemoNavigation(): DemoNav | null {
  return useContext(ThemeDemoNavContext);
}

/** Production href + optional prefetch for theme demo sandbox links. */
export function useStorefrontHref(href: string): { href: string; prefetch?: boolean } {
  const demo = useThemeDemoNavigation();
  if (!demo) return { href };
  return { href: demo.resolveHref(href), prefetch: demo.linkPrefetch };
}