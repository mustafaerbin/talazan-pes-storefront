import type { HomeSection, HomeSectionType, HomepageSectionData } from "@/types/api";
import { applyVariantToAyarlar } from "./variant-mapper";
import { richBrands, richCategories, richReviews, buildRichProductPools, buildRichProducts } from "@/app/dev/theme-preview/sample-fixtures-rich";
import { buildRichPreviewConfig } from "@/app/dev/theme-preview/sample-fixtures-rich";
import { applyThemeComponentPreset } from "@/lib/theme-component-presets/resolve-preset";

const DEMO = "/vitrin-demo/media";

const COMPONENT_SECTION_CODE: Record<string, HomeSectionType> = {
  baslik: "heading",
  "zengin-metin": "rich_text",
  gorsel: "single_image",
  butonlar: "button_group",
  "bilgilendirme-kutusu": "info_box",
  ayirici: "divider",
  bosluk: "spacer",
  slider: "hero",
  kampanyalar: "promotion",
  "gorsel-ve-metin": "image_text",
  "fotograf-galerisi": "photo_gallery",
  video: "video",
  "urun-vitrini": "product_carousel",
  kategoriler: "categories",
  markalar: "brands",
  duyuru: "announcement",
  "magaza-avantajlari": "features",
  "musteri-yorumlari": "reviews",
  sss: "faq",
  "surec-adimlari": "process_steps",
};

export type PreviewContentMode = "sample" | "empty";

function emptySteps() {
  return [1, 2, 3, 4].map((n) => ({
    id: `step-${n}`,
    baslik: "",
    altBaslik: "",
    aciklama: "",
    icon: "",
  }));
}

function applySample(componentId: string, ayarlar: NonNullable<HomeSection["ayarlar"]>): void {
  switch (componentId) {
    case "baslik":
      ayarlar.headingText = "Mağazanıza hoş geldiniz";
      ayarlar.headingLevel = 1;
      ayarlar.textAlign = ayarlar.textAlign ?? "left";
      break;
    case "zengin-metin":
      ayarlar.html =
        "<p><strong>Kaliteli ürünler, güvenilir alışveriş.</strong></p><p>Bu metin bloğunu kampanyalarınız ve mağaza politikalarınız için düzenleyin. <a href=\"/iletisim\">Bize ulaşın</a></p>";
      break;
    case "gorsel":
      ayarlar.resimUrl = `${DEMO}/banner-konfor-her-yerde.webp`;
      ayarlar.altText = "Örnek kampanya görseli";
      break;
    case "butonlar":
      if (ayarlar.buttonMode === "group") {
        ayarlar.buttons = [
          { label: "Koleksiyonu keşfet", url: "/ara" },
          { label: "İletişim", url: "/iletisim" },
        ];
      } else {
        ayarlar.ctaMetin = "Alışverişe başla";
        ayarlar.ctaUrl = "/ara";
        ayarlar.buttonStyle = "primary";
      }
      ayarlar.textAlign = "center";
      break;
    case "bilgilendirme-kutusu":
      ayarlar.infoVariant = "info";
      ayarlar.description = "Sipariş ve teslimat bilgilerinizi mağaza ayarlarınızdan yönetebilirsiniz.";
      break;
    case "slider":
      ayarlar.slides = [
        {
          baslik: "Sezonun öne çıkanları",
          altBaslik: "Profesyonel vitrin düzeni",
          ctaMetin: "Keşfet",
          ctaUrl: "/ara",
          resimUrl: `${DEMO}/hero-ayakkabi-kampanya.webp`,
        },
      ];
      break;
    case "kampanyalar":
      ayarlar.promotions = [
        {
          baslik: "Hafta sonu fırsatları",
          altBaslik: "Seçili ürünlerde avantaj",
          ctaMetin: "İncele",
          url: "/ara",
          resimUrl: `${DEMO}/banner-konfor-her-yerde.webp`,
        },
        {
          baslik: "Yeni koleksiyon",
          resimUrl: `${DEMO}/category-terlik.webp`,
          url: "/ara",
        },
        {
          baslik: "Outlet",
          resimUrl: `${DEMO}/banner-oto-bakim.webp`,
          url: "/ara",
        },
      ];
      break;
    case "gorsel-ve-metin":
      ayarlar.resimUrl = `${DEMO}/banner-oto-bakim.webp`;
      ayarlar.ctaMetin = "Hikayemizi okuyun";
      ayarlar.ctaUrl = "/hakkimizda";
      break;
    case "fotograf-galerisi":
      ayarlar.gallery = [
        { resimUrl: `${DEMO}/product-spor-ayakkabi.webp`, alt: "Ürün 1" },
        { resimUrl: `${DEMO}/product-konfor-terlik.webp`, alt: "Ürün 2" },
        { resimUrl: `${DEMO}/category-ayakkabi.webp`, alt: "Kategori" },
        { resimUrl: `${DEMO}/hero-kamp-koleksiyon.webp`, alt: "Koleksiyon" },
      ];
      break;
    case "video":
      ayarlar.videoUrl = "https://www.youtube.com/watch?v=ysz5S6PUM-U";
      ayarlar.posterResimUrl = `${DEMO}/hero-kamp-koleksiyon.webp`;
      break;
    case "urun-vitrini":
      ayarlar.source = "featured";
      ayarlar.limit = 8;
      break;
    case "kategoriler":
      ayarlar.categoryMode = "all";
      ayarlar.limit = 8;
      break;
    case "markalar":
      ayarlar.limit = 8;
      break;
    case "duyuru":
      ayarlar.announcementText = "Ücretsiz kargo kampanyası — detaylar için tıklayın";
      break;
    case "magaza-avantajlari":
      ayarlar.items = [
        { baslik: "Hızlı kargo", aciklama: "Aynı gün hazırlık" },
        { baslik: "Güvenli ödeme", aciklama: "256-bit SSL" },
        { baslik: "Kolay iade", aciklama: "14 gün içinde" },
      ];
      break;
    case "musteri-yorumlari":
      ayarlar.limit = 4;
      break;
    case "sss":
      ayarlar.faqItems = [
        {
          id: "f1",
          soru: "Siparişim ne zaman kargoya verilir?",
          cevap: "Hafta içi onaylanan siparişler aynı gün hazırlanır.",
        },
        {
          id: "f2",
          soru: "İade nasıl yapılır?",
          cevap: "Hesabınızdan iade talebi oluşturabilirsiniz.",
        },
      ];
      ayarlar.firstOpen = true;
      ayarlar.resimUrl = `${DEMO}/category-ayakkabi.webp`;
      break;
    case "surec-adimlari":
      ayarlar.processSteps = emptySteps().map((s, i) => ({
        ...s,
        id: `sample-step-${i + 1}`,
        baslik: ["Keşfet", "Sepete ekle", "Ödeme", "Teslim al"][i] ?? "Adım",
        aciklama: "Müşteri yolculuğunuzu bu adımlarla anlatın.",
        icon: ["search", "cart", "credit-card", "package"][i],
      }));
      ayarlar.showNumbers = true;
      break;
    default:
      break;
  }
}

export function buildComponentPreviewSection(params: {
  componentId: string;
  variant?: string;
  contentMode?: PreviewContentMode;
  themeCode?: string;
}): HomeSection {
  const componentId = params.componentId;
  const sectionCode = COMPONENT_SECTION_CODE[componentId];
  if (!sectionCode) {
    throw new Error(`Bilinmeyen bileşen: ${componentId}`);
  }
  const variant = params.variant ?? "default";
  const ayarlar: NonNullable<HomeSection["ayarlar"]> = applyVariantToAyarlar(
    sectionCode,
    variant === "default" ? (sectionCode === "photo_gallery" ? "three" : sectionCode === "spacer" ? "md" : variant) : variant,
    {},
  );

  if (sectionCode === "heading" && variant === "default") {
    ayarlar.textAlign = "left";
  }
  if (sectionCode === "button_group" && !params.variant) {
    ayarlar.buttonMode = "single";
  }
  if (sectionCode === "video" && variant === "default") {
    ayarlar.layout = "16x9";
  }

  const explicitLayout =
    componentId === "sss" && variant && variant !== "default" ? variant : undefined;

  if (params.contentMode !== "empty") {
    const preset = applyThemeComponentPreset(componentId, params.themeCode ?? "modern", ayarlar, {
      explicitLayout,
    });
    Object.assign(ayarlar, preset);
  }
  const baslik =
    sectionCode === "announcement"
      ? "Ücretsiz kargo kampanyası"
      : sectionCode === "product_carousel"
        ? "Öne çıkan ürünler"
        : sectionCode === "categories"
          ? "Kategoriler"
          : sectionCode === "features"
            ? "Neden biz?"
            : sectionCode === "faq"
              ? "Sıkça sorulan sorular"
              : undefined;
  const altBaslik =
    sectionCode === "announcement"
      ? "1500 TL üzeri siparişlerde geçerlidir"
      : sectionCode === "product_carousel" && params.contentMode !== "empty"
        ? "Mağazanızdan seçilen ürünler"
        : sectionCode === "reviews"
          ? "Önizleme — örnek yorumlar"
          : sectionCode === "faq"
            ? "Sipariş ve teslimat"
            : undefined;

  return {
    id: `preview-${componentId}`,
    type: sectionCode,
    siraNo: 0,
    aktif: true,
    baslik,
    altBaslik,
    ayarlar,
  };
}

export function buildComponentPreviewPools() {
  const products = buildRichProducts();
  return buildRichProductPools(products);
}

export function buildComponentPreviewContext(themeCode: string) {
  return {
    config: buildRichPreviewConfig(themeCode as "mega-market", {}),
    categories: richCategories,
    brands: richBrands,
    productPools: buildComponentPreviewPools(),
    sectionData: {
      reviews: richReviews.map((r) => ({ ...r, _ornek: true })),
      productsBySection: {},
    } satisfies HomepageSectionData,
  };
}