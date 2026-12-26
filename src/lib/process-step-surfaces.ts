import type { ThemeCode } from "@/types/api";
import { safeAccentColor } from "@/lib/home-faq-process";

export interface ProcessStepSurface {
  cardClass: string;
  iconClass: string;
  numberClass: string;
  subtitleClass: string;
  style?: { backgroundColor: string; color: string; borderColor?: string };
}

const MEGA_SURFACES = [
  { bg: "#E8F0FE", accent: "#2563EB" },
  { bg: "#F3E8FF", accent: "#7C3AED" },
  { bg: "#FFF4E6", accent: "#EA580C" },
  { bg: "#E6FAF0", accent: "#059669" },
];

const STUDIO_SURFACES = [
  { bg: "#E8EFE6", accent: "#3D5A45" },
  { bg: "#F0EBE3", accent: "#6B5B4F" },
  { bg: "#EDE4DC", accent: "#8B6914" },
  { bg: "#E9E6E1", accent: "#4A5568" },
];

const SIDEBAR_SURFACES = [
  { bg: "#FFF8E7", accent: "#D97706" },
  { bg: "#FFEDD5", accent: "#EA580C" },
  { bg: "#DCFCE7", accent: "#16A34A" },
  { bg: "#DBEAFE", accent: "#2563EB" },
];

const DEFAULT_SURFACES = MEGA_SURFACES;

function pickPalette(theme: ThemeCode) {
  switch (theme) {
    case "mega-market":
      return MEGA_SURFACES;
    case "studio":
      return STUDIO_SURFACES;
    case "sidebar":
      return SIDEBAR_SURFACES;
    default:
      return DEFAULT_SURFACES;
  }
}

export function resolveProcessStepSurface(
  theme: ThemeCode,
  index: number,
  merchantAccent?: string | null,
): ProcessStepSurface {
  const palette = pickPalette(theme);
  const tone = palette[index % palette.length]!;
  const accent = safeAccentColor(merchantAccent) ?? tone.accent;

  return {
    cardClass: "border border-border/60 text-foreground",
    iconClass: "text-foreground",
    numberClass: "text-foreground/10",
    subtitleClass: "text-muted-foreground",
    style: {
      backgroundColor: tone.bg,
      color: "#111827",
      borderColor: `${accent}33`,
    },
  };
}