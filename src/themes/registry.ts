import type { CSSProperties } from "react";
import type { ThemeCode } from "@/types/api";
import { resolveStoreThemeCssVars, hexToHslChannels, foregroundForHex } from "@/lib/store-theme-colors";

export type { ThemeDefinition } from "@/themes/theme-definitions";
export { themes, themeCodes, resolveThemeCode } from "@/themes/theme-definitions";

export { hexToHslChannels, foregroundForHex };

export function applyThemeVars(code: ThemeCode, brandColors?: {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
}) {
  return resolveStoreThemeCssVars(code, brandColors).cssVars;
}

export function themeToStyleObject(vars: Record<string, string>): CSSProperties {
  return vars as CSSProperties;
}