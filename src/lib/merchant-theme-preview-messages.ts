import type {
  FirmaKategoriDto,
  FirmaMarkaDto,
  HomeProductPools,
  HomeSection,
  HomepageSectionData,
  StoreConfigDto,
  ThemeCode,
} from "@/types/api";
import { isTrustedHomeBuilderParent } from "@/lib/home-builder-preview";

export const MERCHANT_THEME_PREVIEW_READY = "talazan-merchant-theme-preview-ready" as const;
export const MERCHANT_THEME_PREVIEW_BOOT = "talazan-merchant-theme-preview-boot" as const;
export const MERCHANT_THEME_PREVIEW_ACK = "talazan-merchant-theme-preview-ack" as const;

export type MerchantThemePreviewMode = "current" | "recommended" | "sample";

export interface MerchantThemePreviewBootPayload {
  type: typeof MERCHANT_THEME_PREVIEW_BOOT;
  sessionId: string;
  firmaId: number;
  mode: MerchantThemePreviewMode;
  candidateTheme: ThemeCode;
  config: StoreConfigDto;
  sections: HomeSection[];
  explicitlyEmpty: boolean;
  categories: FirmaKategoriDto[];
  brands: FirmaMarkaDto[];
  productPools: HomeProductPools;
  sectionData?: HomepageSectionData;
  publishedThemeCode: ThemeCode;
}

export function isMerchantPreviewBoot(data: unknown): data is MerchantThemePreviewBootPayload {
  if (!data || typeof data !== "object") return false;
  const t = (data as { type?: string }).type;
  return t === MERCHANT_THEME_PREVIEW_BOOT;
}

export function validateMerchantPreviewBoot(
  data: unknown,
  expected: { sessionId: string; firmaId: number; mode: MerchantThemePreviewMode },
): data is MerchantThemePreviewBootPayload {
  if (!isMerchantPreviewBoot(data)) return false;
  if (data.sessionId !== expected.sessionId) return false;
  if (data.firmaId !== expected.firmaId) return false;
  if (data.mode !== expected.mode) return false;
  if (!Array.isArray(data.sections)) return false;
  if (!data.config || typeof data.config !== "object") return false;
  return true;
}

export function isTrustedMerchantPreviewMessage(event: MessageEvent, parentOrigin: string): boolean {
  if (event.source !== window.parent && event.source !== window.opener) return false;
  const origin = event.origin;
  if (!isTrustedHomeBuilderParent(origin)) return false;
  if (origin !== parentOrigin) return false;
  return true;
}