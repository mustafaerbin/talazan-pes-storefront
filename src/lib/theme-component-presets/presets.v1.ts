/** Canonical theme-component preset manifest v1 — keep in sync with talazan-pes-ui/shared-contracts/theme-component-presets.v1.json */
export const PRESET_MANIFEST_V1 = {
  presetVersion: 1,
  mediaBase: "/vitrin-demo/media",
  illustrations: {
    minimal: "/vitrin-demo/illustrations/faq-minimal.svg",
    modern: "/vitrin-demo/illustrations/faq-modern.svg",
    fashion: "/vitrin-demo/illustrations/faq-fashion.svg",
    electronics: "/vitrin-demo/illustrations/faq-electronics.svg",
    cosmetics: "/vitrin-demo/illustrations/faq-cosmetics.svg",
    "mega-market": "/vitrin-demo/illustrations/faq-mega-market.svg",
    studio: "/vitrin-demo/illustrations/faq-studio.svg",
    sidebar: "/vitrin-demo/illustrations/faq-sidebar.svg",
    "tech-hub": "/vitrin-demo/illustrations/faq-tech-hub.svg",
    boutique: "/vitrin-demo/illustrations/faq-boutique.svg",
  },
  faqSampleItems: [
    { id: "f1", soru: "Siparişim ne zaman kargoya verilir?", cevap: "Hafta içi onaylanan siparişler aynı gün hazırlanır.", icon: "package" },
    { id: "f2", soru: "İade nasıl yapılır?", cevap: "Hesabınızdan iade talebi oluşturabilirsiniz.", icon: "refresh" },
    { id: "f3", soru: "Ödeme seçenekleri nelerdir?", cevap: "Mağazanızın aktif ödeme yöntemleri ödeme adımında listelenir.", icon: "card" },
  ],
  themeLayouts: {
    minimal: { faq: "image_left", hero: "split" },
    modern: { faq: "image_left", hero: "carousel" },
    fashion: { faq: "image_right", hero: "editorial" },
    electronics: { faq: "image_left", hero: "carousel" },
    cosmetics: { faq: "image_right", hero: "soft" },
    "mega-market": { faq: "image_left", hero: "carousel" },
    studio: { faq: "image_right", hero: "editorial" },
    sidebar: { faq: "image_left", hero: "slim" },
    "tech-hub": { faq: "image_left", hero: "carousel" },
    boutique: { faq: "image_right", hero: "editorial" },
  },
} as const;