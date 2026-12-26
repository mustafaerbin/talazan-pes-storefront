/**
 * Deterministik geliştirme vitrini medyası — üretim mağaza kaydı değildir.
 * Görseller yerel /public altında; Picsum veya rastgele uç nokta kullanılmaz.
 */

const base = "/dev-preview/premium-demo/photos-r3";

export const PREMIUM_DEMO_MEDIA = {
  hero: {
    primary: `${base}/hero-ayakkabi-kampanya.webp`,
    secondaryTerlik: `${base}/category-terlik.webp`,
    secondaryOtoBakim: `${base}/category-oto-bakim.webp`,
    studio: `${base}/hero-kamp-koleksiyon.webp`,
    bannerWide: `${base}/banner-konfor-her-yerde.webp`,
    bannerSlim: `${base}/banner-oto-bakim.webp`,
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
  faq: {
    megaMarket: "/dev-preview/premium-demo/illustrations/faq-mega-market.svg",
    studio: "/dev-preview/premium-demo/illustrations/faq-studio.svg",
    sidebar: "/dev-preview/premium-demo/illustrations/faq-sidebar.svg",
  },
} as const;

export const PREMIUM_DEMO_CATEGORIES = [
  { id: 1, isim: "Ayakkabı", slug: "ayakkabi", cover: PREMIUM_DEMO_MEDIA.categories.ayakkabi },
  { id: 2, isim: "Terlik", slug: "terlik", cover: PREMIUM_DEMO_MEDIA.categories.terlik },
  { id: 3, isim: "Araç İçi Yatak", slug: "arac-ici-yatak", cover: PREMIUM_DEMO_MEDIA.categories.aracYatak },
  { id: 4, isim: "Oto Bakım", slug: "oto-bakim", cover: PREMIUM_DEMO_MEDIA.categories.otoBakim },
] as const;

export const PREMIUM_DEMO_PRODUCTS = [
  {
    id: 301,
    isim: "Günlük Spor Ayakkabı",
    slug: "gunluk-spor-ayakkabi",
    satisTutari: 1490,
    listeTutari: 1690,
    firmaKategoriIsim: "Ayakkabı",
    resim: PREMIUM_DEMO_MEDIA.products.sporAyakkabi,
    stokMiktari: 24,
  },
  {
    id: 302,
    isim: "Konfor Terlik",
    slug: "konfor-terlik",
    satisTutari: 690,
    firmaKategoriIsim: "Terlik",
    resim: PREMIUM_DEMO_MEDIA.products.konforTerlik,
    stokMiktari: 18,
  },
  {
    id: 303,
    isim: "Araç İçi Kamp Yatağı",
    slug: "arac-ici-kamp-yatagi",
    satisTutari: 3290,
    firmaKategoriIsim: "Araç İçi Yatak",
    resim: PREMIUM_DEMO_MEDIA.products.kampYatagi,
    stokMiktari: 8,
  },
  {
    id: 304,
    isim: "Oto Bakım ve Temizlik Seti",
    slug: "oto-bakim-temizlik-seti",
    satisTutari: 890,
    firmaKategoriIsim: "Oto Bakım",
    resim: PREMIUM_DEMO_MEDIA.products.otoBakimSeti,
    stokMiktari: 30,
  },
] as const;