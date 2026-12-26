import type { HomeSection, HomeSectionType, SiteAnasayfaBolumDto, StoreConfigDto } from "@/types/api";

export const DEFAULT_HOME_SECTIONS: HomeSection[] = [
  { id: "hero", type: "hero", aktif: true, siraNo: 1 },
  { id: "categories", type: "categories", aktif: true, siraNo: 2 },
  {
    id: "featured",
    type: "product_carousel",
    baslik: "Ürünleri keşfedin",
    altBaslik: "Mağaza seçkisi.",
    aktif: true,
    siraNo: 3,
    ayarlar: { source: "featured", limit: 8 },
  },
  { id: "features", type: "features", aktif: true, siraNo: 4 },
];

const BOLUM_TYPE_MAP: Record<string, HomeSectionType> = {
  hero: "hero",
  categories: "categories",
  kategoriler: "categories",
  category: "categories",
  featured: "featured",
  one_cikan: "featured",
  "one-cikan": "featured",
  product_carousel: "product_carousel",
  productcarousel: "product_carousel",
  urun_karusel: "product_carousel",
  brands: "brands",
  markalar: "brands",
  banner: "banner",
  promotion: "promotion",
  promosyon: "promotion",
  newsletter: "newsletter",
  bulten: "newsletter",
  features: "features",
  ozellikler: "features",
  reviews: "reviews",
  yorumlar: "reviews",
  image_text: "image_text",
  gorsel_metin: "image_text",
  announcement: "announcement",
  duyuru: "announcement",
  spacer: "spacer",
  bosluk: "spacer",
  divider: "divider",
  ayirici: "divider",
  faq: "faq",
  sss: "faq",
  sikca_sorulan_sorular: "faq",
  process_steps: "process_steps",
  dort_adim: "process_steps",
  process: "process_steps",
  kolay_adim: "process_steps",
  heading: "heading",
  baslik: "heading",
  rich_text: "rich_text",
  zengin_metin: "rich_text",
  single_image: "single_image",
  tek_gorsel: "single_image",
  button: "button",
  buton: "button",
  button_group: "button_group",
  buton_grubu: "button_group",
  info_box: "info_box",
  bilgilendirme: "info_box",
  video: "video",
  photo_gallery: "photo_gallery",
  foto_galeri: "photo_gallery",
};

function normalizeBolumKodu(code: string): string {
  return code.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

export function mapBolumKoduToType(bolumKodu: string): HomeSectionType | null {
  const key = normalizeBolumKodu(bolumKodu);
  return BOLUM_TYPE_MAP[key] ?? null;
}

function parseAyarlar(raw?: string): HomeSection["ayarlar"] | undefined {
  if (!raw?.trim()) return undefined;
  try {
    const parsed = JSON.parse(raw) as HomeSection["ayarlar"];
    return parsed && typeof parsed === "object" ? parsed : undefined;
  } catch {
    return undefined;
  }
}

export function mapApiHomeSection(dto: SiteAnasayfaBolumDto, index = 0): HomeSection | null {
  const code = dto.bolumKodu?.trim();
  if (!code) return null;
  const type = mapBolumKoduToType(code);
  if (!type) return null;

  const ayarlar = parseAyarlar(dto.ayarlar);
  const altFromSettings =
    ayarlar && typeof (ayarlar as { altBaslik?: unknown }).altBaslik === "string"
      ? (ayarlar as { altBaslik: string }).altBaslik
      : undefined;

  return {
    id: dto.id != null ? String(dto.id) : `${normalizeBolumKodu(code)}-${dto.siraNo ?? index + 1}`,
    type,
    baslik: dto.baslik,
    altBaslik: altFromSettings,
    aktif: dto.aktif !== false,
    siraNo: dto.siraNo ?? 0,
    ayarlar,
  };
}

function sortSections(sections: HomeSection[]): HomeSection[] {
  return [...sections].sort((a, b) => a.siraNo - b.siraNo);
}

function parseLegacyEkAyarlar(ekAyarlar?: string): HomeSection[] | null {
  if (!ekAyarlar?.trim()) return null;
  try {
    const parsed = JSON.parse(ekAyarlar) as { anasayfaBolumleri?: unknown };
    if (!parsed || !("anasayfaBolumleri" in parsed)) return null;
    const list = parsed.anasayfaBolumleri;
    if (!Array.isArray(list)) return null;
    return sortSections(list as HomeSection[]);
  } catch {
    return null;
  }
}

export type HomeSectionsResolution = {
  sections: HomeSection[];
  /** Merchant tüm bölümleri bilinçli olarak kapattı / boş liste */
  explicitlyEmpty: boolean;
  source: "api" | "legacy" | "default";
};

/**
 * Öncelik: 1) config.anasayfaBolumleri (boş dizi = bilinçli boş),
 * 2) header.ekAyarlar JSON, 3) varsayılan bölümler (yalnızca yapılandırma yoksa).
 */
export function resolveHomeSections(config: StoreConfigDto): HomeSectionsResolution {
  if (config.anasayfaBolumleri != null) {
    if (config.anasayfaBolumleri.length === 0) {
      return { sections: [], explicitlyEmpty: true, source: "api" };
    }
    const mapped = config.anasayfaBolumleri
      .map((dto, index) => mapApiHomeSection(dto, index))
      .filter((section): section is HomeSection => section != null);
    if (mapped.length > 0) {
      return { sections: sortSections(mapped), explicitlyEmpty: false, source: "api" };
    }
    return { sections: [], explicitlyEmpty: true, source: "api" };
  }

  const legacy = parseLegacyEkAyarlar(config.header?.ekAyarlar);
  if (legacy != null) {
    return {
      sections: legacy,
      explicitlyEmpty: legacy.length === 0,
      source: "legacy",
    };
  }

  return {
    sections: DEFAULT_HOME_SECTIONS,
    explicitlyEmpty: false,
    source: "default",
  };
}