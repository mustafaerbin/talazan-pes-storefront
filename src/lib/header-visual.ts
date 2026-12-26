export interface HeaderVisualSettings {
  duyuruAktif: boolean;
  duyuruLink: string | null;
  duyuruArkaPlan: string | null;
  duyuruYazi: string | null;
  logoYerlesim: "theme" | "left" | "center";
  logoYukseklik: number | null;
  headerYukseklik: "compact" | "standard" | "spacious";
  headerArkaPlan: string | null;
  headerYazi: string | null;
  headerKenarlik: boolean;
  aramaGorunum: "theme" | "compact" | "standard" | "prominent";
  aramaPlaceholder: string | null;
  kategoriNavAktif: boolean;
  hesapGorunum: "icon" | "label";
  sepetGorunum: "icon" | "label";
  yapiskan: boolean;
  mobilSunum: "menu" | "icons";
}

const HEX = /^#([0-9a-fA-F]{6})$/;

export const DEFAULT_HEADER_VISUAL: HeaderVisualSettings = {
  duyuruAktif: true,
  duyuruLink: null,
  duyuruArkaPlan: null,
  duyuruYazi: null,
  logoYerlesim: "theme",
  logoYukseklik: null,
  headerYukseklik: "standard",
  headerArkaPlan: null,
  headerYazi: null,
  headerKenarlik: true,
  aramaGorunum: "theme",
  aramaPlaceholder: null,
  kategoriNavAktif: true,
  hesapGorunum: "label",
  sepetGorunum: "label",
  yapiskan: true,
  mobilSunum: "menu",
};

export function parseHeaderVisual(raw?: string | null): HeaderVisualSettings {
  if (!raw?.trim()) return { ...DEFAULT_HEADER_VISUAL };
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return {
      duyuruAktif: parsed.duyuruAktif !== false,
      duyuruLink: safeLink(parsed.duyuruLink),
      duyuruArkaPlan: hexOrNull(parsed.duyuruArkaPlan),
      duyuruYazi: hexOrNull(parsed.duyuruYazi),
      logoYerlesim: enumOr(parsed.logoYerlesim, ["theme", "left", "center"], "theme"),
      logoYukseklik: clampLogo(parsed.logoYukseklik),
      headerYukseklik: enumOr(parsed.headerYukseklik, ["compact", "standard", "spacious"], "standard"),
      headerArkaPlan: hexOrNull(parsed.headerArkaPlan),
      headerYazi: hexOrNull(parsed.headerYazi),
      headerKenarlik: parsed.headerKenarlik !== false,
      aramaGorunum: enumOr(parsed.aramaGorunum, ["theme", "compact", "standard", "prominent"], "theme"),
      aramaPlaceholder: textOrNull(parsed.aramaPlaceholder, 80),
      kategoriNavAktif: parsed.kategoriNavAktif !== false,
      hesapGorunum: enumOr(parsed.hesapGorunum, ["icon", "label"], "label"),
      sepetGorunum: enumOr(parsed.sepetGorunum, ["icon", "label"], "label"),
      yapiskan: parsed.yapiskan !== false,
      mobilSunum: enumOr(parsed.mobilSunum, ["menu", "icons"], "menu"),
    };
  } catch {
    return { ...DEFAULT_HEADER_VISUAL };
  }
}

function hexOrNull(value: unknown): string | null {
  return typeof value === "string" && HEX.test(value.trim()) ? value.trim() : null;
}

function textOrNull(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

function safeLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") || trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return null;
}

function enumOr<T extends string>(value: unknown, allowed: T[], fallback: T): T {
  return typeof value === "string" && (allowed as string[]).includes(value) ? (value as T) : fallback;
}

function clampLogo(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(72, Math.max(24, Math.round(n)));
}
