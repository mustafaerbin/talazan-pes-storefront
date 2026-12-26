"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { applyThemeVars, resolveThemeCode, themes, type ThemeDefinition } from "@/themes/registry";
import { presentationForTheme } from "@/themes/theme-presentation";
import type { ThemeCode } from "@/types/api";

interface StoreThemeContextValue {
  themeCode: ThemeCode;
  theme: ThemeDefinition;
  cssVars: Record<string, string>;
  setThemeCode: (code: ThemeCode) => void;
}

const StoreThemeContext = createContext<StoreThemeContextValue | null>(null);

interface StoreThemeProviderProps {
  children: React.ReactNode;
  initialThemeCode?: string | null;
  brandColors?: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
  };
}

export function StoreThemeProvider({
  children,
  initialThemeCode,
  brandColors,
}: StoreThemeProviderProps) {
  const [themeCode, setThemeCode] = useState<ThemeCode>(() => resolveThemeCode(initialThemeCode));

  useEffect(() => {
    if (initialThemeCode) {
      setThemeCode(resolveThemeCode(initialThemeCode));
    }
  }, [initialThemeCode]);

  const cssVars = useMemo(
    () => applyThemeVars(themeCode, brandColors),
    [themeCode, brandColors],
  );

  const theme = themes[themeCode];

  useEffect(() => {
    const root = document.documentElement;
    Object.entries(cssVars).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    root.dataset.theme = themeCode;
    root.classList.remove("theme-dark-override", "dark");
  }, [cssVars, themeCode]);

  return (
    <StoreThemeContext.Provider value={{ themeCode, theme, cssVars, setThemeCode }}>
      <div
        className="store-presentation-root min-h-screen"
        data-theme={themeCode}
        data-header-variant={theme.presentation.header.layout}
        data-hero-variant={theme.presentation.hero.layout}
        data-category-variant={theme.presentation.category.layout}
        data-product-card-variant={theme.presentation.productCard.layout}
        data-footer-variant={theme.presentation.footer.layout}
        data-nav-architecture={theme.presentation.shell.nav}
      >
        {children}
      </div>
    </StoreThemeContext.Provider>
  );
}

export function useStoreTheme() {
  const context = useContext(StoreThemeContext);
  if (!context) {
    throw new Error("useStoreTheme must be used within StoreThemeProvider");
  }
  return context;
}

/** Sunum sözleşmesi; sağlayıcı dışında modern varsayılan. */
export function useThemePresentation() {
  const context = useContext(StoreThemeContext);
  if (!context) return presentationForTheme("modern");
  return context.theme.presentation;
}

/** Aktif tema kodu; sağlayıcı dışında modern varsayılan. */
export function useThemeCode(): ThemeCode {
  const context = useContext(StoreThemeContext);
  return context?.themeCode ?? "modern";
}
