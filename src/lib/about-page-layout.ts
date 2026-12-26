export const ABOUT_LAYOUTS = ["IMAGE_TEXT", "COVER_BANNER", "TEXT"] as const;
export type AboutLayoutCode = (typeof ABOUT_LAYOUTS)[number];

export function resolveAboutLayout(raw?: string | null): AboutLayoutCode {
  const value = raw?.trim().toUpperCase();
  if (value === "IMAGE_TEXT" || value === "COVER_BANNER" || value === "TEXT") {
    return value;
  }
  return "TEXT";
}

export function aboutLayoutClass(layout: AboutLayoutCode): string {
  if (layout === "IMAGE_TEXT") return "about-page about-page--image-text";
  if (layout === "COVER_BANNER") return "about-page about-page--cover";
  return "about-page about-page--text";
}
