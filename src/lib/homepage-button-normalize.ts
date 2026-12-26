import { isSafeHref } from "./home-section-contract.ts";

export type NormalizedButton = { label: string; url: string; style?: string };

export type RawButtonFields = {
  label?: string;
  url?: string;
  style?: string;
  ctaMetin?: string;
  ctaUrl?: string;
  buttonStyle?: string;
};

export function normalizeButtonFields(raw: RawButtonFields): NormalizedButton | null {
  const label = (raw.label ?? raw.ctaMetin ?? "").trim();
  const url = (raw.url ?? raw.ctaUrl ?? "").trim();
  const style = (raw.style ?? raw.buttonStyle ?? "primary").trim() || "primary";
  if (!label || !isSafeHref(url)) return null;
  return { label, url, style };
}

export function normalizeButtonGroupButtons(raw: unknown): NormalizedButton[] {
  if (!Array.isArray(raw)) return [];
  const out: NormalizedButton[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const normalized = normalizeButtonFields(entry as RawButtonFields);
    if (normalized) out.push(normalized);
  }
  return out;
}

export function sectionHasRenderableButtonGroup(section: {
  ayarlar?: Record<string, unknown> | null;
}): boolean {
  const mode = section.ayarlar?.buttonMode;
  if (mode === "single" || (!section.ayarlar?.buttons && section.ayarlar?.ctaMetin)) {
    return normalizeButtonFields({
      ctaMetin: section.ayarlar?.ctaMetin as string,
      ctaUrl: section.ayarlar?.ctaUrl as string,
      buttonStyle: section.ayarlar?.buttonStyle as string,
    }) != null;
  }
  return normalizeButtonGroupButtons(section.ayarlar?.buttons).length > 0;
}