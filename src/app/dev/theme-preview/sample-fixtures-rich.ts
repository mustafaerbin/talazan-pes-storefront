import { PREVIEW_HERO_IMAGE, PREVIEW_PRODUCT_IMAGES } from "@/lib/preview-media";
import {
  PREMIUM_DEMO_CATEGORIES,
  PREMIUM_DEMO_MEDIA,
  PREMIUM_DEMO_PRODUCTS,
} from "@/lib/premium-demo-media";
import { PREVIEW_PHOTOS, previewProductImage } from "@/lib/preview-photography";
import type {
  FirmaKategoriDto,
  FirmaUrunDto,
  HomeProductPools,
  HomeSection,
  StoreConfigDto,
  ThemeCode,
} from "@/types/api";
import { SHARED_DEMO_PALETTE, buildPreviewConfig as basePreviewConfig } from "./sample-fixtures";

/** Geliştirme vitrini — yerel fotoğraflı sabit katalog (üretim verisi değil). */
export const richCategories: FirmaKategoriDto[] = PREMIUM_DEMO_CATEGORIES.map(({ id, isim, slug }) => ({
  id,
  isim,
  slug,
}));

const premiumCategoryCovers = PREMIUM_DEMO_CATEGORIES.map((c) => ({
  categoryId: c.id,
  resimUrl: c.cover,
}));

const longNames = [
  "Premium Organik Pamuk Oversize Tişört — Koleksiyon",
  "Minimal Deri Günlük Çanta",
  "Koleksiyon Yün Palto",
  "Günlük Spor Ayakkabı",
  "İstanbul İşlemeli Şal — Sınırlı Seri",
  "Seramik Kahve Fincanı Seti (4'lü)",
  "Şarjlı Bluetooth Kulaklık Pro Max Ses",
  "Organik Yüz Bakım Serumu 30ml",
  "Çocuk Polar Mont — Su İticili",
  "Keten Yazlık Gömlek Slim Fit",
  "Vegan Deri Kartlık Cüzdan",
  "Yüksek Bel Yoga Tayt — Nefes Alan Kumaş",
];

export function buildRichProducts(): FirmaUrunDto[] {
  const demoProducts: FirmaUrunDto[] = PREMIUM_DEMO_PRODUCTS.map((p) => ({
    ...p,
    resimler: [p.resim],
  }));
  const stressProducts = longNames.map((isim, index) => {
    const img = previewProductImage(index);
    const id = 200 + index;
    const discounted = index % 3 === 0;
    return {
      id,
      isim,
      slug: `rich-urun-${id}`,
      satisTutari: 399 + index * 137,
      listeTutari: discounted ? 399 + index * 137 + 250 : undefined,
      firmaMarkaIsim: index % 2 === 0 ? "Örnek Marka" : "Atölye İstanbul",
      firmaKategoriIsim: index < 4 ? "Giyim" : index < 7 ? "Aksesuar" : "Ev & Yaşam",
      resim: img,
      resimler: [img, PREVIEW_PRODUCT_IMAGES[(index + 1) % PREVIEW_PRODUCT_IMAGES.length]!],
      stokMiktari: index === 5 ? 0 : 6 + index,
    };
  });
  return [...demoProducts, ...stressProducts];
}

const trustItems = [
  { baslik: "Sipariş takibi", aciklama: "Sipariş durumunu hesabınızdan izleyebilirsiniz." },
  { baslik: "Ödeme altyapısı", aciklama: "Ödeme mevcut mağaza altyapısı üzerinden alınır." },
];

const promoCards = [
  { baslik: "Konfor her yerde", altBaslik: "Ev ve tatil", url: "/ara", resimUrl: PREMIUM_DEMO_MEDIA.hero.bannerWide, ctaMetin: "Keşfet" },
  { baslik: "Yolun bittiği yerde", altBaslik: "Kamp koleksiyonu", url: "/ara", resimUrl: PREMIUM_DEMO_MEDIA.hero.studio, ctaMetin: "İncele" },
  { baslik: "Rotanı seç", altBaslik: "Oto bakım", url: "/ara", resimUrl: PREMIUM_DEMO_MEDIA.hero.bannerSlim, ctaMetin: "Setleri gör" },
];

/** Studio önerilen şablon — editoryal 60/40; tekrarlayan kamp fotoğrafları yerine kategori görselleri. */
const studioEditorialPromos = [
  {
    baslik: "Şehirde bir gün",
    altBaslik: "Günlük spor ayakkabı koleksiyonu",
    url: "/kategori/ayakkabi",
    resimUrl: PREMIUM_DEMO_MEDIA.categories.ayakkabi,
    ctaMetin: "Ayakkabıları gör",
  },
  {
    baslik: "Yavaş hafta sonları",
    altBaslik: "Konfor terlikleri",
    url: "/kategori/terlik",
    resimUrl: PREMIUM_DEMO_MEDIA.categories.terlik,
    ctaMetin: "Terlikleri gör",
  },
];

const premiumProcessSteps = [
  { id: "s1", baslik: "Ürününü seç", altBaslik: "Katalog", aciklama: "Beden ve stok bilgisini kontrol edin.", icon: "search" },
  { id: "s2", baslik: "Siparişini ver", altBaslik: "Ödeme", aciklama: "Mevcut mağaza ödeme altyapısı kullanılır.", icon: "card" },
  { id: "s3", baslik: "Hazırlığı takip et", altBaslik: "Takip", aciklama: "Durumu hesabınızdan izleyebilirsiniz.", icon: "package" },
  { id: "s4", baslik: "Teslim al", altBaslik: "Teslimat", aciklama: "Kargo bilgisi sipariş özetinde yer alır.", icon: "truck" },
];

const premiumFaqItems = [
  { id: "f1", soru: "Kargo süresi ne kadar?", cevap: "Süre seçilen kargo ve adrese göre değişir; güncel bilgi ödeme adımında gösterilir.", icon: "truck" },
  { id: "f2", soru: "İade nasıl yapılır?", cevap: "İade politikası mağaza ayarlarındaki metinlere göre uygulanır.", icon: "refresh" },
  { id: "f3", soru: "Stok bilgisi güncel mi?", cevap: "Vitrin stokları merkezi ürün kaydı ile senkronize edilir.", icon: "package" },
];

function heroSection(layout: string, overlayIntensity?: number, extraSlides = false): HomeSection {
  const slides: Array<{
    baslik: string;
    altBaslik: string;
    ctaMetin: string;
    ctaUrl: string;
    resimUrl: string;
    altText?: string;
  }> = [
    {
      baslik: "Yaz koleksiyonu — uzun Türkçe başlık örneği",
      altBaslik: "12 ürünlü geliştirme vitrini",
      ctaMetin: "Kataloğu keşfet",
      ctaUrl: "/ara",
      resimUrl: PREVIEW_PHOTOS.heroPrimary,
      altText: "Yaz koleksiyonu kampanya görseli",
    },
  ];
  if (extraSlides) {
    slides.push(
      {
        baslik: "Yeni gelenler",
        altBaslik: "Geliştirme vitrini",
        ctaMetin: "İncele",
        ctaUrl: "/ara?liste=yeni",
        resimUrl: PREVIEW_PHOTOS.heroSecondaryA,
        altText: "Yeni gelenler kampanya görseli",
      },
      {
        baslik: "Seçili ürünler",
        altBaslik: "Geliştirme vitrini",
        ctaMetin: "İncele",
        ctaUrl: "/ara",
        resimUrl: PREVIEW_PHOTOS.heroSecondaryB,
        altText: "Seçili ürünler kampanya görseli",
      },
    );
  }
  return {
    id: "rich-hero",
    type: "hero",
    baslik: "Yaz koleksiyonu",
    aktif: true,
    siraNo: 1,
    ayarlar: {
      layout,
      overlayIntensity,
      slides,
    },
  };
}

export function buildRichHomeSections(theme: ThemeCode = "modern"): HomeSection[] {
  if (theme === "minimal") {
    return [
      heroSection("single"),
      { id: "rich-categories", type: "categories", baslik: "Koleksiyon", aktif: true, siraNo: 2, ayarlar: { layout: "editorial", categoryMode: "all", limit: 6 } },
      { id: "rich-featured", type: "product_carousel", baslik: "Seçki", aktif: true, siraNo: 3, ayarlar: { source: "featured", limit: 6, layout: "grid" } },
      { id: "rich-story", type: "image_text", baslik: "Mağaza", altBaslik: "Vitrin metni satıcı tarafından yazılır.", aktif: true, siraNo: 4, ayarlar: { layout: "image_right", resimUrl: PREVIEW_HERO_IMAGE } },
      { id: "rich-features", type: "features", baslik: "Mağaza bilgileri", aktif: true, siraNo: 5, ayarlar: { items: trustItems } },
    ];
  }
  if (theme === "fashion") {
    return [
      heroSection("overlay", 50),
      { id: "rich-categories", type: "categories", baslik: "Koleksiyonlar", aktif: true, siraNo: 2, ayarlar: { layout: "editorial", categoryMode: "all", limit: 6 } },
      { id: "rich-promo", type: "promotion", baslik: "Kampanyalar", aktif: true, siraNo: 3, ayarlar: { layout: "mosaic", promotions: promoCards } },
      { id: "rich-new", type: "product_carousel", baslik: "Yeni sezon", aktif: true, siraNo: 4, ayarlar: { source: "new_arrivals", limit: 6, layout: "grid" } },
      { id: "rich-banner", type: "banner", baslik: "Editoryal", aktif: true, siraNo: 5, ayarlar: { layout: "single", promotions: [{ baslik: "Sezon seçkisi", url: "/ara", resimUrl: PREVIEW_HERO_IMAGE }] } },
    ];
  }
  if (theme === "electronics") {
    return [
      heroSection("slider"),
      { id: "rich-categories", type: "categories", baslik: "Kategoriler", aktif: true, siraNo: 2, ayarlar: { layout: "compact", categoryMode: "all", limit: 10 } },
      { id: "rich-promo", type: "promotion", baslik: "Kampanyalar", aktif: true, siraNo: 3, ayarlar: { layout: "three_column", promotions: promoCards } },
      { id: "rich-featured", type: "product_carousel", baslik: "Ürünler", aktif: true, siraNo: 4, ayarlar: { source: "featured", limit: 10, layout: "grid" } },
      { id: "rich-brands", type: "brands", baslik: "Markalar", aktif: true, siraNo: 5, ayarlar: { layout: "names", limit: 12 } },
      { id: "rich-features", type: "features", baslik: "Mağaza bilgileri", aktif: true, siraNo: 6, ayarlar: { items: trustItems } },
    ];
  }
  if (theme === "cosmetics") {
    return [
      heroSection("split"),
      { id: "rich-categories", type: "categories", baslik: "Kategoriler", aktif: true, siraNo: 2, ayarlar: { layout: "circular", categoryMode: "all", limit: 8 } },
      { id: "rich-promo", type: "promotion", baslik: "Koleksiyon", aktif: true, siraNo: 3, ayarlar: { layout: "two_column", promotions: promoCards.slice(0, 2) } },
      { id: "rich-featured", type: "product_carousel", baslik: "Bakım seçkisi", aktif: true, siraNo: 4, ayarlar: { source: "featured", limit: 8, layout: "grid" } },
      { id: "rich-reviews", type: "reviews", baslik: "Yorumlar", aktif: true, siraNo: 5, ayarlar: { layout: "cards", limit: 6 } },
      { id: "rich-story", type: "image_text", baslik: "Bakım notu", altBaslik: "Satıcı metni.", aktif: true, siraNo: 6, ayarlar: { layout: "image_left", resimUrl: PREVIEW_HERO_IMAGE } },
    ];
  }
  if (theme === "mega-market") {
    return [
      {
        id: "rich-hero",
        type: "hero",
        baslik: "Yola hazır mısın?",
        aktif: true,
        siraNo: 1,
        ayarlar: {
          slides: [
            {
              baslik: "Yola hazır mısın?",
              altBaslik: "Konforlu günlük ayakkabılar",
              ctaMetin: "Koleksiyonu keşfet",
              ctaUrl: "/ara",
              resimUrl: PREMIUM_DEMO_MEDIA.hero.primary,
            },
            {
              baslik: "Yeni sezonu keşfet",
              altBaslik: "Terlik ve ev konforu",
              ctaMetin: "İncele",
              ctaUrl: "/ara?liste=yeni",
              resimUrl: PREMIUM_DEMO_MEDIA.hero.secondaryTerlik,
            },
            {
              baslik: "Aracına iyi bak",
              altBaslik: "Oto bakım setleri",
              ctaMetin: "Setleri gör",
              ctaUrl: "/ara",
              resimUrl: PREMIUM_DEMO_MEDIA.hero.secondaryOtoBakim,
            },
          ],
        },
      },
      { id: "rich-categories", type: "categories", baslik: "Kategoriler", aktif: true, siraNo: 2, ayarlar: { categoryMode: "all", limit: 4, categoryCovers: premiumCategoryCovers } },
      { id: "rich-new", type: "product_carousel", baslik: "Yeni Gelenler", aktif: true, siraNo: 3, ayarlar: { source: "new_arrivals", limit: 4, layout: "grid" } },
      { id: "rich-banner", type: "banner", baslik: "Kampanya", aktif: true, siraNo: 4, ayarlar: { layout: "single", aspectRatio: "wide", promotions: [{ baslik: "Konfor her yerde", altBaslik: "Kamp ve yolculuk", url: "/ara", resimUrl: PREMIUM_DEMO_MEDIA.hero.bannerWide }] } },
      { id: "rich-steps", type: "process_steps", baslik: "4 Kolay Adım", aktif: true, siraNo: 5, ayarlar: { layout: "colored", processSteps: premiumProcessSteps } },
      { id: "rich-faq", type: "faq", baslik: "Sıkça Sorulan Sorular", aktif: true, siraNo: 6, ayarlar: { layout: "image_left", faqItems: premiumFaqItems } },
    ];
  }
  if (theme === "studio") {
    return [
      {
        id: "rich-hero",
        type: "hero",
        baslik: "Yeni sezonu keşfet",
        aktif: true,
        siraNo: 1,
        ayarlar: {
          slides: [
            {
              baslik: "Yeni sezonu keşfet",
              altBaslik: "Kamp ve yolculuk",
              ctaMetin: "Koleksiyon",
              ctaUrl: "/ara",
              resimUrl: PREMIUM_DEMO_MEDIA.hero.studio,
            },
          ],
        },
      },
      { id: "rich-categories", type: "categories", baslik: "Koleksiyon", aktif: true, siraNo: 2, ayarlar: { categoryMode: "all", limit: 4, categoryCovers: premiumCategoryCovers } },
      { id: "rich-promo", type: "promotion", baslik: "Editoryal", aktif: true, siraNo: 3, ayarlar: { layout: "two_column", promotions: studioEditorialPromos } },
      { id: "rich-featured", type: "product_carousel", baslik: "Seçtiklerimiz", aktif: true, siraNo: 4, ayarlar: { source: "featured", limit: 4, layout: "grid" } },
      { id: "rich-steps", type: "process_steps", baslik: "4 Kolay Adım", aktif: true, siraNo: 5, ayarlar: { layout: "colored", processSteps: premiumProcessSteps } },
      { id: "rich-faq", type: "faq", baslik: "Sıkça Sorulan Sorular", aktif: true, siraNo: 6, ayarlar: { layout: "image_left", faqItems: premiumFaqItems } },
    ];
  }
  if (theme === "sidebar") {
    return [
      { id: "rich-categories-first", type: "categories", baslik: "Rotanı seç", aktif: true, siraNo: 1, ayarlar: { categoryMode: "all", limit: 4, categoryCovers: premiumCategoryCovers } },
      { id: "rich-new", type: "product_carousel", baslik: "Yeni Gelenler", aktif: true, siraNo: 2, ayarlar: { source: "new_arrivals", limit: 4, layout: "grid" } },
      { id: "rich-banner", type: "banner", baslik: "Kampanya", aktif: true, siraNo: 3, ayarlar: { layout: "single", promotions: [{ baslik: "Aracına iyi bak", altBaslik: "Oto bakım", url: "/ara", resimUrl: PREMIUM_DEMO_MEDIA.hero.bannerSlim }] } },
      { id: "rich-steps", type: "process_steps", baslik: "4 Kolay Adım", aktif: true, siraNo: 4, ayarlar: { layout: "colored", processSteps: premiumProcessSteps } },
      { id: "rich-faq", type: "faq", baslik: "Sıkça Sorulan Sorular", aktif: true, siraNo: 5, ayarlar: { layout: "image_left", faqItems: premiumFaqItems } },
    ];
  }
  if (theme === "tech-hub") {
    return [
      heroSection("", undefined, true),
      { id: "rich-categories", type: "categories", baslik: "Kategoriler", aktif: true, siraNo: 2, ayarlar: { categoryMode: "all", limit: 8 } },
      { id: "rich-featured", type: "product_carousel", baslik: "Öne çıkan ürünler", aktif: true, siraNo: 3, ayarlar: { source: "featured", limit: 8, layout: "grid" } },
      { id: "rich-features", type: "features", baslik: "Mağaza bilgileri", aktif: true, siraNo: 4, ayarlar: { items: trustItems } },
    ];
  }
  if (theme === "boutique") {
    return [
      heroSection("", undefined, true),
      { id: "rich-categories", type: "categories", baslik: "Kategoriler", aktif: true, siraNo: 2, ayarlar: { categoryMode: "all", limit: 8 } },
      { id: "rich-featured", type: "product_carousel", baslik: "Koleksiyon", aktif: true, siraNo: 3, ayarlar: { source: "featured", limit: 8, layout: "grid" } },
      { id: "rich-promo", type: "promotion", baslik: "Kampanyalar", aktif: true, siraNo: 4, ayarlar: { layout: "two_column", promotions: promoCards.slice(0, 2) } },
    ];
  }
  return [
    heroSection("split"),
    { id: "rich-categories", type: "categories", baslik: "Kategoriler", aktif: true, siraNo: 2, ayarlar: { layout: "grid", categoryMode: "all", limit: 8 } },
    { id: "rich-promo", type: "promotion", baslik: "Kampanyalar", aktif: true, siraNo: 3, ayarlar: { layout: "two_column", promotions: promoCards.slice(0, 2) } },
    { id: "rich-featured", type: "product_carousel", baslik: "Öne çıkan ürünler", aktif: true, siraNo: 4, ayarlar: { source: "featured", limit: 8, layout: "grid" } },
    { id: "rich-new", type: "product_carousel", baslik: "Yeni gelenler", aktif: true, siraNo: 5, ayarlar: { source: "new_arrivals", limit: 8, layout: "carousel" } },
    { id: "rich-features", type: "features", baslik: "Mağaza bilgileri", aktif: true, siraNo: 6, ayarlar: { items: trustItems } },
  ];
}

export const richBrands = [
  { id: 1, isim: "Örnek Marka" },
  { id: 2, isim: "Atölye İstanbul" },
  { id: 3, isim: "Uzun Marka Adı Vitrini" },
];

export const richReviews = [
  { id: 1, musteriAdi: "Ayşe K.", puan: 5, baslik: "Kalıp iyi", yorum: "Kumaş beklediğim gibiydi.", urunIsim: "Premium Organik Pamuk Oversize Tişört — Koleksiyon", urunSlug: "rich-urun-200" },
  { id: 2, musteriAdi: "Mehmet D.", puan: 4, yorum: "Kargo takibi hesabımdan göründü.", urunIsim: "Minimal Deri Günlük Çanta", urunSlug: "rich-urun-201" },
];

export function buildRichProductPools(products: FirmaUrunDto[]): HomeProductPools {
  return {
    featured: products,
    newArrivals: products,
    bestSellers: products,
    discounted: products.filter((p) => (p.listeTutari ?? 0) > (p.satisTutari ?? 0)),
    trending: products.slice(0, 6),
    recommended: products.slice(2),
    flashSale: products.slice(0, 3),
  };
}

export function buildRichPreviewConfig(
  theme: ThemeCode,
  colors: { primary?: string; secondary?: string; accent?: string },
  stress = false,
): StoreConfigDto {
  const base = basePreviewConfig(theme, colors);
  if (stress) {
    // Ayrı stres fixture'ı — birincil görsel sunumda kullanılmaz.
    return {
      ...base,
      firmaIsim: "Talazan Örnek Mağaza — Uzun İsim Vitrini",
      ayarlar: {
        ...base.ayarlar,
        siteBaslik: "Talazan Örnek Mağaza — Uzun İsim Vitrini",
        siteAciklama: "Stres testi: uzun mağaza adı ve uzun açıklama metni.",
      },
      header: { ...base.header, duyuruMetni: "Stres testi fixture'ı — sentetik veri" },
    };
  }
  return {
    ...base,
    firmaIsim: "Yolcu Outdoor",
    ayarlar: {
      ...base.ayarlar,
      siteBaslik: "Yolcu Outdoor",
      siteAciklama: "Ayakkabı, terlik, araç içi yatak ve oto bakım ürünleri.",
    },
    header: {
      ...base.header,
      duyuruMetni: "Yeni sezon ürünlerini keşfet",
    },
  };
}

export { SHARED_DEMO_PALETTE };