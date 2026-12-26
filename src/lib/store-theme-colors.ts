import type { ThemeCode } from "@/types/api";
import { themes, resolveThemeCode, type ThemeDefinition } from "../themes/theme-definitions.ts";

/** Mağaza API sözleşmesi (`FirmaWebsiteAyarDto`). */
export interface MerchantBrandColors {
  primaryColor?: string | null;
  secondaryColor?: string | null;
  accentColor?: string | null;
}

/** Geliştirme önizlemesi — üretim yapılandırmasını değiştirmez. */
export type DevSemanticColorOverrides = Partial<Record<SemanticCssVar, string>>;

export type SemanticCssVar =
  | "--primary"
  | "--primary-foreground"
  | "--secondary"
  | "--secondary-foreground"
  | "--background"
  | "--foreground"
  | "--card"
  | "--card-foreground"
  | "--muted-foreground"
  | "--border"
  | "--topbar-bg"
  | "--topbar-fg"
  | "--footer-bg"
  | "--footer-fg"
  | "--footer-muted-foreground"
  | "--footer-link"
  | "--footer-link-hover"
  | "--footer-border"
  | "--footer-focus-ring"
  | "--announcement-bg"
  | "--announcement-fg"
  | "--discount"
  | "--discount-foreground"
  | "--ring"
  | "--accent"
  | "--accent-foreground"
  | "--hero-fg"
  | "--hero-muted-fg"
  | "--hero-subtle-fg";

export interface ResolvedStoreTheme {
  themeCode: ThemeCode;
  cssVars: Record<string, string>;
  contrastWarnings: string[];
  rejectedColors: string[];
}

function expandHex(input: string): string | null {
  const hex = input.trim().replace(/^#/, "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  return /^[0-9a-fA-F]{6}$/.test(full) ? full : null;
}

export function hexToHslChannels(input: string): string | null {
  const full = expandHex(input);
  if (!full) return null;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const delta = max - min;
  let hue = 0;
  let saturation = 0;
  if (delta !== 0) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return `${Math.round(hue)} ${Math.round(saturation * 100)}% ${Math.round(lightness * 100)}%`;
}

function channelsToRgb(channels: string): [number, number, number] | null {
  const match = channels.match(/^(\d+)\s+(\d+)%\s+(\d+)%$/);
  if (!match) return null;
  const h = Number(match[1]) / 360;
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;
  if (s === 0) {
    const gray = Math.round(l * 255);
    return [gray, gray, gray];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const channels = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const r = channels[0] ?? 0;
  const g = channels[1] ?? 0;
  const b = channels[2] ?? 0;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(channelsA: string, channelsB: string): number | null {
  const rgbA = channelsToRgb(channelsA);
  const rgbB = channelsToRgb(channelsB);
  if (!rgbA || !rgbB) return null;
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function foregroundForHex(input: string): string {
  const full = expandHex(input);
  if (!full) return "0 0% 100%";
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = relativeLuminance([r, g, b]);
  return luminance > 0.179 ? "0 0% 9%" : "0 0% 100%";
}

function withLightness(channels: string, lightness: number): string {
  const match = channels.match(/^(\d+)\s+(\d+)%\s+(\d+)%$/);
  if (!match) return channels;
  return `${match[1]} ${match[2]}% ${Math.max(0, Math.min(100, Math.round(lightness)))}%`;
}

function withSaturation(channels: string, saturation: number): string {
  const match = channels.match(/^(\d+)\s+(\d+)%\s+(\d+)%$/);
  if (!match) return channels;
  return `${match[1]} ${Math.max(0, Math.min(100, Math.round(saturation)))}% ${match[3]}%`;
}

function ensureContrast(
  bgChannels: string,
  fgChannels: string,
  minRatio: number,
  label: string,
  warnings: string[],
): string {
  const ratio = contrastRatio(bgChannels, fgChannels);
  if (ratio == null) return fgChannels;
  if (ratio >= minRatio) return fgChannels;
  const alt = fgChannels.includes("100%") || fgChannels.endsWith("9%") ? "0 0% 100%" : "0 0% 9%";
  const altRatio = contrastRatio(bgChannels, alt);
  if (altRatio != null && altRatio >= minRatio) {
    warnings.push(`${label}: ön plan rengi kontrast için ayarlandı (${ratio.toFixed(2)}:1 → ${altRatio.toFixed(2)}:1)`);
    return alt;
  }
  warnings.push(`${label}: düşük kontrast (${ratio.toFixed(2)}:1, hedef ≥${minRatio}:1)`);
  return fgChannels;
}

function footerSurfaceIsDark(footerBg: string): boolean {
  const rgb = channelsToRgb(footerBg);
  if (!rgb) return true;
  return relativeLuminance(rgb) < 0.5;
}

function footerBgLightness(footerBg: string): number {
  const match = footerBg.match(/^(\d+)\s+(\d+)%\s+(\d+)%$/);
  return match ? Number(match[3]) : 50;
}

/**
 * Alt bilgi yüzeyine göre bağlantı, ikincil metin ve odak renklerini türetir.
 * Sayfa düzeyi `--foreground` kullanılmaz; yalnızca `--footer-bg` / `--footer-fg`.
 */
/**
 * Hero panel metni — `--hero-bg` yüzeyine göre; `--primary-foreground` ile karıştırılmaz.
 */
export function deriveHeroSemanticVars(
  heroBg: string,
  contrastWarnings: string[] = [],
): Record<"--hero-fg" | "--hero-muted-fg" | "--hero-subtle-fg", string> {
  const rgb = channelsToRgb(heroBg);
  const darkSurface = rgb ? relativeLuminance(rgb) < 0.45 : true;
  let fg = darkSurface ? "0 0% 98%" : "0 0% 9%";
  fg = ensureContrast(heroBg, fg, 4.5, "Hero başlık", contrastWarnings);

  const pickMuted = (candidates: number[]) => {
    for (const lightness of candidates) {
      const candidate = withLightness(fg, lightness);
      if ((contrastRatio(heroBg, candidate) ?? 0) >= 4.5) return candidate;
    }
    return fg;
  };
  const muted = pickMuted(darkSurface ? [92, 94, 96, 98] : [38, 32, 26, 20, 14, 9]);
  if (muted !== fg && muted !== withLightness(fg, darkSurface ? 92 : 38)) {
    contrastWarnings.push("Hero destek metni: kontrast için açık ton seçildi");
  }

  const subtle = pickMuted(darkSurface ? [88, 90, 92, 94, 96, 98] : [42, 36, 30, 24, 18, 12, 9]);

  return {
    "--hero-fg": fg,
    "--hero-muted-fg": muted,
    "--hero-subtle-fg": subtle,
  };
}

/** Ürün kartı gövdesi — koyu sayfa temasında açık kart yüzeyi için okunabilir metin. */
export function deriveProductCardSemanticVars(
  cardBackground: string,
  contrastWarnings: string[] = [],
): Record<"--product-card-foreground" | "--product-card-muted-foreground", string> {
  const rgb = channelsToRgb(cardBackground);
  const cardIsLight = rgb ? relativeLuminance(rgb) >= 0.62 : true;
  let fg = cardIsLight ? "222 47% 11%" : "210 40% 98%";
  fg = ensureContrast(cardBackground, fg, 4.5, "Ürün kartı başlık", contrastWarnings);
  let muted = cardIsLight ? "215 16% 42%" : withLightness(fg, 72);
  muted = ensureContrast(cardBackground, muted, 4.5, "Ürün kartı ikincil metin", contrastWarnings);
  return {
    "--product-card-foreground": fg,
    "--product-card-muted-foreground": muted,
  };
}

export function deriveFooterSemanticVars(
  footerBg: string,
  footerFg: string,
  contrastWarnings: string[] = [],
): Record<
  | "--footer-muted-foreground"
  | "--footer-link"
  | "--footer-link-hover"
  | "--footer-border"
  | "--footer-focus-ring",
  string
> {
  const darkFooter = footerSurfaceIsDark(footerBg);

  let muted = darkFooter ? withLightness(footerFg, 72) : withLightness(footerFg, 42);
  muted = ensureContrast(footerBg, muted, 4.5, "Alt bilgi ikincil metin", contrastWarnings);

  const link = muted;
  let hover = ensureContrast(footerBg, footerFg, 4.5, "Alt bilgi bağlantı vurgu", contrastWarnings);

  const linkRatio = contrastRatio(footerBg, link) ?? 0;
  let hoverRatio = contrastRatio(footerBg, hover) ?? 0;
  if (hoverRatio < linkRatio || hoverRatio < 4.5) {
    hover = darkFooter ? "0 0% 100%" : withLightness(footerFg, 14);
    hover = ensureContrast(footerBg, hover, 4.5, "Alt bilgi bağlantı hover", contrastWarnings);
    hoverRatio = contrastRatio(footerBg, hover) ?? 0;
  }
  if (hoverRatio < linkRatio) {
    hover = darkFooter ? "0 0% 100%" : "0 0% 9%";
    hover = ensureContrast(footerBg, hover, 4.5, "Alt bilgi bağlantı hover", contrastWarnings);
  }

  const baseL = footerBgLightness(footerBg);
  const border = darkFooter
    ? withLightness(footerBg, Math.min(100, baseL + 14))
    : withLightness(footerBg, Math.max(0, baseL - 10));

  const focusRing = ensureContrast(footerBg, hover, 3, "Alt bilgi odak halkası", contrastWarnings);

  return {
    "--footer-muted-foreground": muted,
    "--footer-link": link,
    "--footer-link-hover": hover,
    "--footer-border": border,
    "--footer-focus-ring": focusRing,
  };
}

function normalizeMerchantHex(raw: string | null | undefined, rejected: string[]): string | null {
  if (!raw?.trim()) return null;
  const channels = hexToHslChannels(raw);
  if (!channels) {
    rejected.push(raw.trim());
    return null;
  }
  return raw.trim();
}

function applyDevOverrides(
  vars: Record<string, string>,
  dev: DevSemanticColorOverrides | undefined,
  rejected: string[],
): void {
  if (!dev) return;
  for (const [key, value] of Object.entries(dev)) {
    if (!value?.trim()) continue;
    const channels = hexToHslChannels(value) ?? (key.startsWith("--") && value.includes("%") ? value.trim() : null);
    if (!channels) {
      rejected.push(value);
      continue;
    }
    vars[key] = channels;
    if (key === "--primary") {
      vars["--ring"] = channels;
    }
  }
}

function baseThemeVars(theme: ThemeDefinition): Record<string, string> {
  return { ...theme.cssVars };
}

/**
 * Mağaza teması + güvenli renk özelleştirmesi.
 * Öncelik: geçerli mağaza rengi → tema varsayılanı → uygulama varsayılanı.
 */
export function resolveStoreThemeCssVars(
  themeCodeInput: string | null | undefined,
  merchant?: MerchantBrandColors | null,
  devOverrides?: DevSemanticColorOverrides,
): ResolvedStoreTheme {
  const themeCode = resolveThemeCode(themeCodeInput);
  const theme = themes[themeCode] ?? themes.modern;
  const vars = baseThemeVars(theme);
  const contrastWarnings: string[] = [];
  const rejectedColors: string[] = [];

  const primaryHex = normalizeMerchantHex(merchant?.primaryColor, rejectedColors);
  if (primaryHex) {
    const primary = hexToHslChannels(primaryHex)!;
    vars["--primary"] = primary;
    vars["--ring"] = primary;
    vars["--hero-bg"] = primary;
    let fg = foregroundForHex(primaryHex);
    fg = ensureContrast(primary, fg, 4.5, "Birincil düğme", contrastWarnings);
    vars["--primary-foreground"] = fg;
    vars["--brand-primary"] = primary;
    vars["--muted"] = withSaturation(withLightness(primary, 96), 35);
    vars["--accent"] = withSaturation(withLightness(primary, 94), 40);
    vars["--border"] = withSaturation(withLightness(primary, 88), 22);
    vars["--input"] = vars["--border"];
  }

  const secondaryHex = normalizeMerchantHex(merchant?.secondaryColor, rejectedColors);
  if (secondaryHex) {
    const secondary = hexToHslChannels(secondaryHex)!;
    vars["--secondary"] = secondary;
    vars["--brand-secondary"] = secondary;
    let secFg = foregroundForHex(secondaryHex);
    secFg = ensureContrast(secondary, secFg, 4.5, "İkincil yüzey", contrastWarnings);
    vars["--secondary-foreground"] = secFg;
    vars["--announcement-bg"] = secondary;
    vars["--topbar-bg"] = secondary;
    let topFg = foregroundForHex(secondaryHex);
    topFg = ensureContrast(secondary, topFg, 4.5, "Duyuru bandı", contrastWarnings);
    vars["--announcement-fg"] = topFg;
    vars["--topbar-fg"] = topFg;
  }

  const accentHex = normalizeMerchantHex(merchant?.accentColor, rejectedColors);
  if (accentHex) {
    const accent = hexToHslChannels(accentHex)!;
    vars["--accent"] = accent;
    vars["--brand-accent"] = accent;
    let accentFg = foregroundForHex(accentHex);
    accentFg = ensureContrast(accent, accentFg, 4.5, "Vurgu", contrastWarnings);
    vars["--accent-foreground"] = accentFg;
    vars["--discount"] = accent;
    vars["--discount-foreground"] = accentFg;
  }

  if (!vars["--announcement-bg"]) {
    vars["--announcement-bg"] = vars["--topbar-bg"] ?? vars["--secondary"] ?? vars["--background"] ?? "0 0% 100%";
    vars["--announcement-fg"] =
      vars["--topbar-fg"] ?? vars["--secondary-foreground"] ?? vars["--foreground"] ?? "0 0% 14%";
  }
  if (!vars["--footer-bg"]) {
    vars["--footer-bg"] = vars["--foreground"] ?? "0 0% 9%";
    vars["--footer-fg"] = vars["--background"] ?? "0 0% 100%";
  }

  applyDevOverrides(vars, devOverrides, rejectedColors);

  const footerBg = vars["--footer-bg"] ?? "0 0% 9%";
  const footerFg = vars["--footer-fg"] ?? "0 0% 100%";
  vars["--footer-fg"] = ensureContrast(footerBg, footerFg, 4.5, "Alt bilgi", contrastWarnings);
  Object.assign(vars, deriveFooterSemanticVars(footerBg, vars["--footer-fg"], contrastWarnings));

  const heroBg = vars["--hero-bg"] ?? vars["--primary"] ?? "0 0% 10%";
  if (!devOverrides?.["--hero-fg"]) {
    Object.assign(vars, deriveHeroSemanticVars(heroBg, contrastWarnings));
  }

  const productCardBg =
    vars["--product-card-background"] ?? vars["--card"] ?? vars["--background"] ?? "0 0% 100%";
  Object.assign(vars, deriveProductCardSemanticVars(productCardBg, contrastWarnings));

  if (devOverrides) {
    for (const role of ["--announcement-bg", "--announcement-fg", "--primary", "--primary-foreground"] as const) {
      if (devOverrides[role] && vars["--announcement-bg"] && vars["--announcement-fg"]) {
        vars["--announcement-fg"] = ensureContrast(
          vars["--announcement-bg"],
          vars["--announcement-fg"],
          4.5,
          "Önizleme duyuru",
          contrastWarnings,
        );
      }
    }
  }

  return { themeCode, cssVars: vars, contrastWarnings, rejectedColors };
}

export function themeCssBlock(vars: Record<string, string>, themeCode: ThemeCode): string {
  const entries = Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(";");
  return `:root{${entries}}html[data-theme="${themeCode}"]{}`;
}