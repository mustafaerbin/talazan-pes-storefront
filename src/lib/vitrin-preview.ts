/** Admin "Vitrinde görüntüle" önizlemesi. Kayıtlı temayı değiştirmez; yalnızca o istekte uygulanır. */

export const VITRIN_TEMA_HEADER = "x-vitrin-tema";
export const VITRIN_PRIMARY_HEADER = "x-vitrin-primary";
export const VITRIN_SECONDARY_HEADER = "x-vitrin-secondary";
export const VITRIN_ACCENT_HEADER = "x-vitrin-accent";

const THEME_CODES = new Set([
  "modern",
  "minimal",
  "fashion",
  "electronics",
  "cosmetics",
  "mega-market",
  "studio",
  "sidebar",
  "tech-hub",
  "boutique",
]);
const HEX6 = /^#[0-9a-fA-F]{6}$/;

export interface VitrinPreview {
  themeCode: string | null;
  primary: string | null;
  secondary: string | null;
  accent: string | null;
}

export function parsePreviewTheme(value: string | null | undefined): string | null {
  const code = value?.trim().toLowerCase() ?? "";
  return THEME_CODES.has(code) ? code : null;
}

export function parsePreviewHex(value: string | null | undefined): string | null {
  const raw = value?.trim() ?? "";
  if (!raw) {
    return null;
  }
  const withHash = raw.startsWith("#") ? raw : `#${raw}`;
  return HEX6.test(withHash) ? withHash.toLowerCase() : null;
}

export function previewFromSearchParams(params: URLSearchParams): VitrinPreview {
  return {
    themeCode: parsePreviewTheme(params.get("tema")),
    primary: parsePreviewHex(params.get("primary")),
    secondary: parsePreviewHex(params.get("secondary")),
    accent: parsePreviewHex(params.get("accent")),
  };
}
