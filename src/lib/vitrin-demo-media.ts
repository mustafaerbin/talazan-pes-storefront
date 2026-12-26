/**
 * Vitrin / tema tanıtım medyası — üretimde /vitrin-demo altında sunulur.
 * Gerçek satıcı kataloğu değildir; starter şablon ve tema-onizleme için.
 */

const base = "/vitrin-demo/media";

export const VITRIN_DEMO_MEDIA = {
  hero: {
    primary: `${base}/hero-ayakkabi-kampanya.webp`,
    studio: `${base}/hero-kamp-koleksiyon.webp`,
    bannerWide: `${base}/banner-konfor-her-yerde.webp`,
    bannerSlim: `${base}/banner-oto-bakim.webp`,
    secondaryTerlik: `${base}/category-terlik.webp`,
    secondaryOtoBakim: `${base}/category-oto-bakim.webp`,
  },
  categories: {
    ayakkabi: `${base}/category-ayakkabi.webp`,
    terlik: `${base}/category-terlik.webp`,
    aracYatak: `${base}/category-arac-yatak.webp`,
    otoBakim: `${base}/category-oto-bakim.webp`,
  },
  products: {
    sporAyakkabi: `${base}/product-spor-ayakkabi.webp`,
    konforTerlik: `${base}/product-konfor-terlik.webp`,
    kampYatagi: `${base}/product-arac-kamp-yatagi.webp`,
    otoBakimSeti: `${base}/product-oto-bakim-seti.webp`,
  },
  faqIllustrations: {
    minimal: "/vitrin-demo/illustrations/faq-minimal.svg",
    modern: "/vitrin-demo/illustrations/faq-modern.svg",
    fashion: "/vitrin-demo/illustrations/faq-fashion.svg",
    electronics: "/vitrin-demo/illustrations/faq-electronics.svg",
    cosmetics: "/vitrin-demo/illustrations/faq-cosmetics.svg",
    megaMarket: "/vitrin-demo/illustrations/faq-mega-market.svg",
    studio: "/vitrin-demo/illustrations/faq-studio.svg",
    sidebar: "/vitrin-demo/illustrations/faq-sidebar.svg",
    techHub: "/vitrin-demo/illustrations/faq-tech-hub.svg",
    boutique: "/vitrin-demo/illustrations/faq-boutique.svg",
  },
} as const;

const FAQ_THEME_KEY: Record<string, keyof typeof VITRIN_DEMO_MEDIA.faqIllustrations> = {
  minimal: "minimal",
  modern: "modern",
  fashion: "fashion",
  electronics: "electronics",
  cosmetics: "cosmetics",
  "mega-market": "megaMarket",
  studio: "studio",
  sidebar: "sidebar",
  "tech-hub": "techHub",
  boutique: "boutique",
};

export function faqIllustrationPathForTheme(themeCode?: string): string | undefined {
  const key = FAQ_THEME_KEY[(themeCode ?? "").trim().toLowerCase()];
  return key ? VITRIN_DEMO_MEDIA.faqIllustrations[key] : VITRIN_DEMO_MEDIA.faqIllustrations.modern;
}