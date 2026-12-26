import { resolveStoreThemeCssVars, themeCssBlock, type MerchantBrandColors } from "@/lib/store-theme-colors";
import { resolveThemeCode } from "@/themes/theme-definitions";

interface ThemeCssInjectorProps {
  themeCode?: string | null;
  brandColors?: MerchantBrandColors | null;
}

/** SSR ilk boyamada tema değişkenlerini enjekte eder (tema flaşı önlenir). */
export function ThemeCssInjector({ themeCode, brandColors }: ThemeCssInjectorProps) {
  const code = resolveThemeCode(themeCode);
  const { cssVars } = resolveStoreThemeCssVars(code, brandColors ?? undefined);
  const css = themeCssBlock(cssVars, code);
  return <style data-store-theme-ssr dangerouslySetInnerHTML={{ __html: css }} />;
}