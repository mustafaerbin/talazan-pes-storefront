import type { HomeSection, SiteFooterDto, SiteHeaderDto, SiteSayfaDto, ThemeCode } from "@/types/api";
import {
  isAllowedHomeBuilderParentOrigin,
  resolveHomeBuilderParentOrigins,
} from "./home-builder-origins.ts";

export const HOME_BUILDER_MESSAGE = "talazan-home-builder-draft" as const;
export const HOME_BUILDER_READY = "talazan-home-builder-ready" as const;

const MAX_DRAFT_JSON_CHARS = 512_000;

export interface HomeBuilderDraftPayload {
  type: typeof HOME_BUILDER_MESSAGE;
  sessionId?: string;
  themeCode?: ThemeCode;
  primary?: string | null;
  secondary?: string | null;
  accent?: string | null;
  sections?: HomeSection[];
  viewport?: "desktop" | "tablet" | "mobile";
  selectedSectionId?: string | null;
  builderChrome?: boolean;
  header?: SiteHeaderDto;
  footer?: SiteFooterDto;
  chromeEditor?: "header" | "footer";
  selectedChromeElement?: string | null;
  aboutEditor?: boolean;
  aboutPage?: SiteSayfaDto;
}

export interface HomeBuilderReadyPayload {
  type: typeof HOME_BUILDER_READY;
  sessionId?: string;
}

export function isHomeBuilderDraft(data: unknown): data is HomeBuilderDraftPayload {
  if (!data || typeof data !== "object") return false;
  const t = (data as { type?: string }).type;
  return t === HOME_BUILDER_MESSAGE;
}

export function isHomeBuilderReady(data: unknown): data is HomeBuilderReadyPayload {
  if (!data || typeof data !== "object") return false;
  return (data as { type?: string }).type === HOME_BUILDER_READY;
}

export function validateHomeBuilderDraftPayload(data: unknown): { ok: true; value: HomeBuilderDraftPayload } | { ok: false } {
  if (!isHomeBuilderDraft(data)) return { ok: false };
  try {
    const size = JSON.stringify(data).length;
    if (size > MAX_DRAFT_JSON_CHARS) return { ok: false };
  } catch {
    return { ok: false };
  }
  if (data.sections && !Array.isArray(data.sections)) return { ok: false };
  if (data.chromeEditor && data.chromeEditor !== "header" && data.chromeEditor !== "footer") {
    return { ok: false };
  }
  if (data.aboutEditor && data.aboutPage && typeof data.aboutPage !== "object") {
    return { ok: false };
  }
  if (
    data.viewport &&
    data.viewport !== "desktop" &&
    data.viewport !== "tablet" &&
    data.viewport !== "mobile"
  ) {
    return { ok: false };
  }
  return { ok: true, value: data };
}

/** Comma-separated frame ancestors (admin origins). */
export function homeBuilderParentOrigins(): string[] {
  return resolveHomeBuilderParentOrigins();
}

export function isTrustedHomeBuilderParent(origin: string): boolean {
  return isAllowedHomeBuilderParentOrigin(origin);
}

export { resolveHomeBuilderFrameAncestors as homeBuilderFrameAncestors } from "./home-builder-origins.ts";