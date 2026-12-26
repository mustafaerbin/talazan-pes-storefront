export type FooterBlockId = "brand" | "categories" | "corporate" | "support" | "legal";

export interface FooterVisualSettings {
  logoGoster: boolean;
  aciklamaGoster: boolean;
  aciklama: string | null;
  telefonGoster: boolean;
  emailGoster: boolean;
  adresGoster: boolean;
  sosyalGoster: boolean;
  kategoriGoster: boolean;
  kurumsalGoster: boolean;
  musteriHizmetGoster: boolean;
  yasalGoster: boolean;
  odemeGoster: boolean;
  blokSirasi: FooterBlockId[];
  arkaPlan: string | null;
  yazi: string | null;
  hizalama: "theme" | "left" | "center";
  bosluk: "compact" | "standard" | "spacious";
  mobilDuzen: "stack" | "accordion";
}

const HEX = /^#([0-9a-fA-F]{6})$/;
const BLOCKS: FooterBlockId[] = ["brand", "categories", "corporate", "support", "legal"];

export const DEFAULT_FOOTER_VISUAL: FooterVisualSettings = {
  logoGoster: true,
  aciklamaGoster: true,
  aciklama: null,
  telefonGoster: true,
  emailGoster: true,
  adresGoster: true,
  sosyalGoster: true,
  kategoriGoster: true,
  kurumsalGoster: true,
  musteriHizmetGoster: true,
  yasalGoster: true,
  odemeGoster: true,
  blokSirasi: [...BLOCKS],
  arkaPlan: null,
  yazi: null,
  hizalama: "theme",
  bosluk: "standard",
  mobilDuzen: "stack",
};

export function parseFooterVisual(raw?: string | null): FooterVisualSettings {
  if (!raw?.trim()) return { ...DEFAULT_FOOTER_VISUAL, blokSirasi: [...BLOCKS] };
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      logoGoster: parsed.logoGoster !== false,
      aciklamaGoster: parsed.aciklamaGoster !== false,
      aciklama: typeof parsed.aciklama === "string" && parsed.aciklama.trim() ? parsed.aciklama.trim().slice(0, 500) : null,
      telefonGoster: parsed.telefonGoster !== false,
      emailGoster: parsed.emailGoster !== false,
      adresGoster: parsed.adresGoster !== false,
      sosyalGoster: parsed.sosyalGoster !== false,
      kategoriGoster: parsed.kategoriGoster !== false,
      kurumsalGoster: parsed.kurumsalGoster !== false,
      musteriHizmetGoster: true,
      yasalGoster: true,
      odemeGoster: parsed.odemeGoster !== false,
      blokSirasi: normalizeOrder(parsed.blokSirasi),
      arkaPlan: hexOrNull(parsed.arkaPlan),
      yazi: hexOrNull(parsed.yazi),
      hizalama: enumOr(parsed.hizalama, ["theme", "left", "center"], "theme"),
      bosluk: enumOr(parsed.bosluk, ["compact", "standard", "spacious"], "standard"),
      mobilDuzen: enumOr(parsed.mobilDuzen, ["stack", "accordion"], "stack"),
    };
  } catch {
    return { ...DEFAULT_FOOTER_VISUAL, blokSirasi: [...BLOCKS] };
  }
}

export function classifyFooterColumn(title: string): FooterBlockId | "custom" {
  const value = title.toLocaleLowerCase("tr");
  if (value.includes("kategori")) return "categories";
  if (value.includes("kurumsal")) return "corporate";
  if (value.includes("müşteri") || value.includes("musteri") || value.includes("hizmet")) return "support";
  if (value.includes("yasal")) return "legal";
  return "custom";
}

function normalizeOrder(value: unknown): FooterBlockId[] {
  const incoming = Array.isArray(value)
    ? value.filter((item): item is FooterBlockId => typeof item === "string" && BLOCKS.includes(item as FooterBlockId))
    : [];
  const unique = [...new Set(incoming)];
  for (const block of BLOCKS) {
    if (!unique.includes(block)) unique.push(block);
  }
  return unique;
}

function hexOrNull(value: unknown): string | null {
  return typeof value === "string" && HEX.test(value.trim()) ? value.trim() : null;
}

function enumOr<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === "string" && (allowed as string[]).includes(value) ? (value as T) : fallback;
}
