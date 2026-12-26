import type { HeroSlide } from "@/types/api";

/** İkincil kampanya slotları — aktif slayt asla tekrarlanmaz. */
export function secondaryCampaignSlides(slides: HeroSlide[], activeIndex: number, limit = 2): HeroSlide[] {
  if (!slides.length || limit <= 0) return [];
  const safeIndex = ((activeIndex % slides.length) + slides.length) % slides.length;
  if (slides.length === 1) return [];
  const rest: HeroSlide[] = [];
  for (let offset = 1; offset < slides.length && rest.length < limit; offset++) {
    const idx = (safeIndex + offset) % slides.length;
    rest.push(slides[idx]!);
  }
  return rest;
}

export function slideKey(slide: HeroSlide, index: number): string {
  return `${slide.baslik ?? "slide"}-${slide.ctaUrl ?? ""}-${index}`;
}