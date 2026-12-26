import { PREVIEW_HERO_IMAGE, PREVIEW_PRODUCT_IMAGES } from "@/lib/preview-media";
import type {
  FirmaKategoriDto,
  FirmaUrunDto,
  HomeProductPools,
  HomeSection,
  StoreConfigDto,
  ThemeCode,
} from "@/types/api";

export const sampleCategories: FirmaKategoriDto[] = [
  { id: 1, isim: "Giyim", slug: "giyim" },
  { id: 2, isim: "Aksesuar", slug: "aksesuar" },
  { id: 3, isim: "İndirim", slug: "indirim" },
];

export const sampleProducts: FirmaUrunDto[] = [
  {
    id: 101,
    isim: "Premium Organik Pamuk Tişört",
    slug: "premium-tisort",
    satisTutari: 649.9,
    listeTutari: 799.9,
    firmaMarkaIsim: "Örnek Marka",
    firmaKategoriIsim: "Giyim",
    resim: PREVIEW_PRODUCT_IMAGES[0],
    stokMiktari: 12,
  },
  {
    id: 102,
    isim: "Minimal Deri Günlük Çanta",
    slug: "deri-canta",
    satisTutari: 2199,
    firmaMarkaIsim: "Atölye",
    firmaKategoriIsim: "Aksesuar",
    resim: PREVIEW_PRODUCT_IMAGES[1],
    stokMiktari: 4,
  },
  {
    id: 103,
    isim: "Koleksiyon Yün Palto",
    slug: "yun-palto",
    satisTutari: 4890,
    listeTutari: 5290,
    firmaMarkaIsim: "Studio",
    firmaKategoriIsim: "Giyim",
    resim: PREVIEW_PRODUCT_IMAGES[2],
    stokMiktari: 2,
  },
  {
    id: 104,
    isim: "Günlük Spor Ayakkabı",
    slug: "spor-ayakkabi",
    satisTutari: 1599,
    firmaMarkaIsim: "Motion",
    firmaKategoriIsim: "Giyim",
    resim: PREVIEW_PRODUCT_IMAGES[3],
    stokMiktari: 18,
  },
];

/** Sentetik vitrin — üretim katalog verisi değildir; tüm temalarda aynı ürünler. */
export const SHARED_DEMO_PALETTE = {
  primary: "#7c3aed",
  secondary: "#5b21b6",
  accent: "#f472b6",
};

export function buildPreviewHomeSections(): HomeSection[] {
  return [
    {
      id: "preview-hero",
      type: "hero",
      baslik: "Öne çıkan koleksiyon",
      altBaslik: "Tema karşılaştırması için sabit örnek metin",
      aktif: true,
      siraNo: 1,
      ayarlar: {
        slides: [
          {
            baslik: "Premium Organik Pamuk Tişört",
            altBaslik: "Geliştirme vitrini — sentetik kampanya metni",
            ctaMetin: "Kataloğu keşfet",
            ctaUrl: "/ara",
            resimUrl: PREVIEW_HERO_IMAGE,
          },
        ],
      },
    },
    {
      id: "preview-featured",
      type: "featured",
      baslik: "Öne çıkan ürünler",
      aktif: true,
      siraNo: 2,
      ayarlar: { source: "featured", limit: 8 },
    },
  ];
}

export function buildPreviewProductPools(): HomeProductPools {
  const featured = sampleProducts;
  return {
    featured,
    newArrivals: featured,
    bestSellers: featured,
    discounted: featured.filter((p) => (p.listeTutari ?? 0) > (p.satisTutari ?? 0)),
    trending: featured,
    recommended: featured,
    flashSale: featured.slice(0, 2),
  };
}

export function buildPreviewConfig(theme: ThemeCode, colors: { primary?: string; secondary?: string; accent?: string }): StoreConfigDto {
  return {
    firmaId: 0,
    firmaIsim: "Sentetik Önizleme Mağazası",
    aktifTemaKodu: theme,
    ucretsizKargoLimiti: 1500,
    kargoUcreti: 89.9,
    ayarlar: {
      siteBaslik: "Önizleme Mağazası",
      siteAciklama: "Geliştirme teması karşılaştırması",
      primaryColor: colors.primary,
      secondaryColor: colors.secondary,
      accentColor: colors.accent,
      iletisimEmail: "ornek@talazan.dev",
      iletisimTelefon: "+90 212 000 00 00",
    },
    header: {
      aramaAktif: true,
      sepetAktif: true,
      hesapAktif: true,
      favoriAktif: true,
      duyuruMetni: "Sentetik duyuru: 1500 TL üzeri kargo bedava (önizleme verisi)",
    },
  };
}