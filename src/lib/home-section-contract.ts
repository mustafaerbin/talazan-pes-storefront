import type { HomeSection, ProductCarouselSource } from "@/types/api";

export const SUPPORTED_PRODUCT_SOURCES: ProductCarouselSource[] = [
  "featured",
  "new_arrivals",
  "discounted",
  "category",
  "manual",
];

export const DISABLED_PRODUCT_SOURCES: ProductCarouselSource[] = [
  "best_sellers",
  "trending",
  "recommended",
  "flash_sale",
];

export function settingString(section: HomeSection, key: string): string | undefined {
  const value = section.ayarlar?.[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function settingNumber(section: HomeSection, key: string, fallback: number): number {
  const value = Number(section.ayarlar?.[key]);
  return Number.isFinite(value) ? value : fallback;
}

export function settingBoolean(section: HomeSection, key: string, fallback: boolean): boolean {
  const value = section.ayarlar?.[key];
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

export function isSafeHref(raw?: string | null): boolean {
  if (!raw?.trim()) return false;
  const value = raw.trim();
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function boundedLimit(section: HomeSection, fallback = 8): number {
  return Math.min(24, Math.max(1, settingNumber(section, "limit", fallback)));
}

export function isSupportedProductSource(source?: string): source is ProductCarouselSource {
  return !!source && SUPPORTED_PRODUCT_SOURCES.includes(source as ProductCarouselSource);
}
