import type { HomeSection } from "@/types/api";

export const HOMEPAGE_SECTION_ICONS = [
  "help",
  "info",
  "truck",
  "refresh",
  "shield",
  "card",
  "package",
  "clock",
  "map-pin",
  "phone",
  "mail",
  "star",
  "check",
  "gift",
  "lock",
  "user",
  "search",
  "heart",
] as const;

export type HomepageSectionIcon = (typeof HOMEPAGE_SECTION_ICONS)[number];

export interface FaqHomeItem {
  id: string;
  soru: string;
  cevap: string;
  icon?: string;
  accentColor?: string;
}

export interface ProcessStepItem {
  id: string;
  baslik: string;
  altBaslik?: string;
  aciklama?: string;
  icon?: string;
  resimUrl?: string;
  websiteMediaId?: string;
  accentColor?: string;
  url?: string;
  ctaMetin?: string;
}

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isAllowedHomepageIcon(value?: string | null): value is HomepageSectionIcon {
  return !!value && (HOMEPAGE_SECTION_ICONS as readonly string[]).includes(value);
}

export function isHexColor(value?: string | null): boolean {
  return !!value && HEX.test(value.trim());
}

function expandHex(hex: string): string {
  const raw = hex.trim();
  if (raw.length === 4) {
    return `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}`;
  }
  return raw;
}

function channel(value: number): number {
  const scaled = value / 255;
  return scaled <= 0.03928 ? scaled / 12.92 : ((scaled + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number | null {
  if (!isHexColor(hex)) return null;
  const full = expandHex(hex);
  const r = Number.parseInt(full.slice(1, 3), 16);
  const g = Number.parseInt(full.slice(3, 5), 16);
  const b = Number.parseInt(full.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(first: string, second: string): number | null {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  if (a == null || b == null) return null;
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export function readableForeground(background: string): "#111111" | "#ffffff" {
  const white = contrastRatio(background, "#ffffff") ?? 0;
  const black = contrastRatio(background, "#111111") ?? 0;
  return white >= black ? "#ffffff" : "#111111";
}

export function safeAccentColor(value?: string | null): string | undefined {
  if (!isHexColor(value)) return undefined;
  const hex = expandHex(value!.trim());
  const fg = readableForeground(hex);
  const ratio = contrastRatio(hex, fg) ?? 0;
  return ratio >= 4.5 ? hex : undefined;
}

export function parseFaqItems(section: HomeSection): FaqHomeItem[] {
  const raw = section.ayarlar?.faqItems;
  if (!Array.isArray(raw)) return [];
  const items: FaqHomeItem[] = [];
  for (const [index, item] of raw.entries()) {
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const soru = typeof row.soru === "string" ? row.soru.trim() : "";
    if (!soru) continue;
    items.push({
      id: typeof row.id === "string" && row.id.trim() ? row.id.trim() : `faq-${index + 1}`,
      soru,
      cevap: typeof row.cevap === "string" ? row.cevap : "",
      icon: typeof row.icon === "string" ? row.icon : undefined,
      accentColor: typeof row.accentColor === "string" ? row.accentColor : undefined,
    });
  }
  return items.slice(0, 12);
}

export function parseProcessSteps(section: HomeSection): ProcessStepItem[] {
  const raw = section.ayarlar?.processSteps;
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 4).map((item, index) => {
    const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    return {
      id: typeof row.id === "string" && row.id.trim() ? row.id.trim() : `step-${index + 1}`,
      baslik: typeof row.baslik === "string" ? row.baslik.trim() : "",
      altBaslik: typeof row.altBaslik === "string" ? row.altBaslik.trim() : undefined,
      aciklama: typeof row.aciklama === "string" ? row.aciklama : undefined,
      icon: typeof row.icon === "string" ? row.icon : undefined,
      resimUrl: typeof row.resimUrl === "string" ? row.resimUrl : undefined,
      websiteMediaId: typeof row.websiteMediaId === "string" ? row.websiteMediaId : undefined,
      accentColor: typeof row.accentColor === "string" ? row.accentColor : undefined,
      url: typeof row.url === "string" ? row.url : undefined,
      ctaMetin: typeof row.ctaMetin === "string" ? row.ctaMetin : undefined,
    };
  });
}

export function processStepsHaveContent(steps: ProcessStepItem[]): boolean {
  return steps.some((step) => Boolean(step.baslik || step.aciklama || step.resimUrl));
}

export function faqSource(section: HomeSection): "homepage" | "site_sss" {
  return section.ayarlar?.source === "site_sss" ? "site_sss" : "homepage";
}

export function looksLikeHtml(value: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}
