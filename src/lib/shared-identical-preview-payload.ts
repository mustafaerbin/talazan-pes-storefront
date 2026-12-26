import {
  PREMIUM_DEMO_CATEGORIES,
  PREMIUM_DEMO_MEDIA,
  PREMIUM_DEMO_PRODUCTS,
} from "./premium-demo-media.ts";
import type { FirmaKategoriDto, FirmaUrunDto, HomeProductPools, HomeSection } from "../types/api.ts";

const premiumFaqItems = [
  { id: "f1", soru: "Kargo süresi ne kadar?", cevap: "Seçtiğiniz adres ve kargo yöntemine göre ödeme adımında gösterilir.", icon: "truck" },
  { id: "f2", soru: "İade nasıl yapılır?", cevap: "İade koşulları mağaza politikasına göre uygulanır.", icon: "refresh" },
  { id: "f3", soru: "Stok bilgisi güncel mi?", cevap: "Vitrin stokları merkezi ürün kaydı ile senkronize edilir.", icon: "package" },
];

const premiumProcessSteps = [
  { id: "s1", baslik: "Ürününü seç", altBaslik: "Katalog", aciklama: "Beden ve stok bilgisini kontrol edin.", icon: "search" },
  { id: "s2", baslik: "Siparişini ver", altBaslik: "Ödeme", aciklama: "Mevcut mağaza ödeme altyapısı kullanılır.", icon: "card" },
  { id: "s3", baslik: "Hazırlığı takip et", altBaslik: "Takip", aciklama: "Durumu hesabınızdan izleyebilirsiniz.", icon: "package" },
  { id: "s4", baslik: "Teslim al", altBaslik: "Teslimat", aciklama: "Kargo bilgisi sipariş özetinde yer alır.", icon: "truck" },
];

const categoryCovers = PREMIUM_DEMO_CATEGORIES.map((c) => ({
  categoryId: c.id,
  resimUrl: c.cover,
}));

/** Senaryo A — üç temada birebir aynı anasayfa yükü (tema hariç). */
export const IDENTICAL_PREVIEW_HOME_SECTIONS: HomeSection[] = [
  {
    id: "shared-hero",
    type: "hero",
    baslik: "Yola hazır mısın?",
    altBaslik: "Yeni sezonu keşfet",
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
          baslik: "Yazlık terlikler",
          altBaslik: "Ev ve tatil",
          ctaMetin: "İncele",
          ctaUrl: "/ara?liste=yeni",
          resimUrl: PREMIUM_DEMO_MEDIA.hero.secondaryTerlik,
        },
        {
          baslik: "Oto bakım",
          altBaslik: "Aracına iyi bak",
          ctaMetin: "Setleri incele",
          ctaUrl: "/ara",
          resimUrl: PREMIUM_DEMO_MEDIA.hero.secondaryOtoBakim,
        },
      ],
    },
  },
  {
    id: "shared-categories",
    type: "categories",
    baslik: "Kategoriler",
    aktif: true,
    siraNo: 2,
    ayarlar: { categoryMode: "all", limit: 4, categoryCovers },
  },
  {
    id: "shared-new",
    type: "product_carousel",
    baslik: "Yeni Gelenler",
    aktif: true,
    siraNo: 3,
    ayarlar: { source: "new_arrivals", limit: 4, layout: "grid" },
  },
  {
    id: "shared-banner",
    type: "banner",
    baslik: "Kampanya",
    aktif: true,
    siraNo: 4,
    ayarlar: {
      layout: "single",
      aspectRatio: "wide",
      promotions: [
        {
          baslik: "Konfor her yerde",
          altBaslik: "Kamp ve yolculuk koleksiyonu",
          ctaMetin: "İncele",
          url: "/ara",
          resimUrl: PREMIUM_DEMO_MEDIA.hero.bannerWide,
        },
      ],
    },
  },
  {
    id: "shared-steps",
    type: "process_steps",
    baslik: "4 Kolay Adım",
    aktif: true,
    siraNo: 5,
    ayarlar: { layout: "colored", processSteps: premiumProcessSteps },
  },
  {
    id: "shared-faq",
    type: "faq",
    baslik: "Sıkça Sorulan Sorular",
    altBaslik: "Merak ettikleriniz",
    aktif: true,
    siraNo: 6,
    ayarlar: { layout: "image_left", faqItems: premiumFaqItems },
  },
];

export function identicalPreviewCategories(): FirmaKategoriDto[] {
  return PREMIUM_DEMO_CATEGORIES.map(({ id, isim, slug }) => ({ id, isim, slug }));
}

export function identicalPreviewProducts(): FirmaUrunDto[] {
  return PREMIUM_DEMO_PRODUCTS.map((p) => ({
    ...p,
    resimler: [p.resim],
  }));
}

export function identicalPreviewProductPools(products: FirmaUrunDto[]): HomeProductPools {
  return {
    featured: products,
    newArrivals: products,
    bestSellers: products,
    discounted: products.filter((p) => (p.listeTutari ?? 0) > (p.satisTutari ?? 0)),
    trending: products,
    recommended: products,
    flashSale: products.slice(0, 2),
  };
}

export function identicalPreviewPayloadJson(): string {
  const payload = {
    sections: IDENTICAL_PREVIEW_HOME_SECTIONS,
    categories: identicalPreviewCategories(),
    products: identicalPreviewProducts(),
  };
  return JSON.stringify(payload);
}