import type { HomeSection } from "@/types/api";

type Ayarlar = NonNullable<HomeSection["ayarlar"]>;

/** Görünüm düzeni → renderer ayar alanları (Angular ile paralel). */
export function applyVariantToAyarlar(sectionCode: string, variant: string, base: Ayarlar): Ayarlar {
  const next: Ayarlar = { ...base, layout: variant };

  switch (sectionCode) {
    case "heading":
      next.textAlign = variant === "center" ? "center" : variant === "right" ? "right" : "left";
      break;
    case "single_image":
      next.aspectRatio = variant === "square" ? "square" : variant === "portrait" ? "portrait" : "wide";
      break;
    case "button_group":
    case "button":
      next.buttonMode = variant === "group" ? "group" : "single";
      break;
    case "photo_gallery":
      next.layout = variant === "two" ? "two" : variant === "four" ? "four" : "three";
      break;
    case "spacer":
      next.spacingDesktop = variant;
      next.layout = variant;
      break;
    case "divider":
      next.layout = variant === "line" ? "line" : variant;
      break;
    case "brands":
      next.layout = variant === "names" ? "names" : "logos";
      break;
    case "product_carousel":
    case "featured":
      next.layout = variant === "carousel" ? "carousel" : "grid";
      break;
    default:
      next.layout = variant;
  }
  return next;
}