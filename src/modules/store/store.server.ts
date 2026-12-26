import { cache } from "react";
import { unstable_cache } from "next/cache";
import { storeService } from "@/services/store.service";
import { resolveFirmaId } from "@/lib/tenant";
import { resolveHomeSections } from "@/lib/home-sections";
import { boundedLimit, isSupportedProductSource } from "@/lib/home-section-contract";
import type {
  FirmaUrunDto,
  HomeProductPools,
  HomeSection,
  HomepageSectionData,
  StoreConfigDto,
} from "@/types/api";
import { STORE_CONFIG_CACHE_POLICY } from "@/modules/store/store-config-cache-policy";

const STORE_CACHE_TTL_SECONDS = 60;

export { STORE_CONFIG_CACHE_POLICY };

function withDiscount(products: FirmaUrunDto[]): FirmaUrunDto[] {
  return products.filter(
    (p) =>
      p.listeTutari != null &&
      p.satisTutari != null &&
      p.listeTutari > p.satisTutari,
  );
}

function buildProductPools(
  featured: FirmaUrunDto[],
  catalog: FirmaUrunDto[],
): HomeProductPools {
  const discounted = withDiscount([...featured, ...catalog]);
  const unique = (items: FirmaUrunDto[]) =>
    Array.from(new Map(items.map((item) => [item.id, item])).values());

  return {
    featured: unique(featured),
    newArrivals: unique(catalog),
    bestSellers: [],
    discounted: unique(discounted),
    trending: [],
    recommended: [],
    flashSale: [],
  };
}

function fallbackConfig(firmaId: number): StoreConfigDto {
  return {
    firmaId,
    firmaIsim: "Mağaza",
    aktifTemaKodu: "modern",
  };
}

const loadStoreCategories = unstable_cache(
  async (firmaId: number) => storeService.getCategories(firmaId),
  ["store-categories"],
  { revalidate: STORE_CACHE_TTL_SECONDS },
);

const loadStoreBrands = unstable_cache(
  async (firmaId: number) => storeService.getBrands(firmaId),
  ["store-brands"],
  { revalidate: STORE_CACHE_TTL_SECONDS },
);

const loadFeaturedProducts = unstable_cache(
  async (firmaId: number, limit: number) => storeService.getFeaturedProducts(firmaId, limit),
  ["store-featured"],
  { revalidate: STORE_CACHE_TTL_SECONDS },
);

const loadHomeCatalog = unstable_cache(
  async (firmaId: number) =>
    storeService
      .getProducts(firmaId, { page: 0, size: 24, siralama: "id,desc" })
      .then((result) => result.items),
  ["store-home-catalog"],
  { revalidate: STORE_CACHE_TTL_SECONDS },
);

const loadProductBySlug = unstable_cache(
  async (firmaId: number, slug: string) => storeService.getProductBySlug(firmaId, slug),
  ["store-product-slug"],
  { revalidate: STORE_CACHE_TTL_SECONDS },
);

const loadFaviconDataUrl = unstable_cache(
  async (src: string) => {
    const response = await fetch(src);
    if (!response.ok) return null;

    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i] ?? 0);
    const type = response.headers.get("content-type")?.split(";")[0]?.trim() || "image/png";
    return `data:${type};base64,${btoa(binary)}`;
  },
  ["store-favicon"],
  { revalidate: STORE_CACHE_TTL_SECONDS },
);

export const getStoreConfig = cache(async (firmaId?: number) => {
  const id = firmaId ?? (await resolveFirmaId());
  return storeService.getConfig(id);
});

export const getStoreCategories = cache(async (firmaId?: number) => {
  const id = firmaId ?? (await resolveFirmaId());
  return loadStoreCategories(id);
});

export const getStoreBrands = cache(async (firmaId?: number) => {
  const id = firmaId ?? (await resolveFirmaId());
  return loadStoreBrands(id);
});

export const getFeaturedProducts = cache(async (firmaId: number, limit = 16) => {
  return loadFeaturedProducts(firmaId, limit);
});

export const getHomeCatalog = cache(async (firmaId: number) => {
  return loadHomeCatalog(firmaId);
});

export const getProductBySlug = cache(async (firmaId: number, slug: string) => {
  return loadProductBySlug(firmaId, slug);
});

export const getFaviconDataUrl = cache(async (src: string) => {
  return loadFaviconDataUrl(src);
});

export const getStoreData = cache(async (firmaId?: number) => {
  const id = firmaId ?? (await resolveFirmaId());
  const [config, categories, brands, featured, catalog] = await Promise.all([
    getStoreConfig(id).catch(() => fallbackConfig(id)),
    getStoreCategories(id).catch(() => []),
    getStoreBrands(id).catch(() => []),
    getFeaturedProducts(id, 16).catch(() => []),
    getHomeCatalog(id).catch(() => []),
  ]);

  const productPools = buildProductPools(featured, catalog);
  const { sections } = resolveHomeSections(config);
  const sectionData = await loadHomepageSectionData(id, sections).catch(() => emptySectionData());

  return { config, categories, brands, featured, productPools, firmaId: id, sectionData };
});

function emptySectionData(): HomepageSectionData {
  return { reviews: [], productsBySection: {} };
}

export async function loadHomepageSectionData(
  firmaId: number,
  sections: HomeSection[],
): Promise<HomepageSectionData> {
  const productsBySection: Record<string, FirmaUrunDto[]> = {};
  const tasks: Promise<void>[] = [];
  let reviews: HomepageSectionData["reviews"] = [];

  if (sections.some((section) => section.aktif && section.type === "reviews")) {
    const limit = Math.max(
      ...sections.filter((s) => s.type === "reviews").map((s) => boundedLimit(s, 6)),
      6,
    );
    tasks.push(
      storeService
        .getHomepageReviews(firmaId, Math.min(24, limit))
        .then((rows) => {
          reviews = rows;
        })
        .catch(() => {
          reviews = [];
        }),
    );
  }

  for (const section of sections) {
    if (!section.aktif || (section.type !== "product_carousel" && section.type !== "featured")) {
      continue;
    }
    const source = (section.ayarlar?.source as string | undefined) ?? "featured";
    const limit = boundedLimit(section, 8);
    if (source === "manual") {
      const ids = Array.isArray(section.ayarlar?.productIds)
        ? (section.ayarlar?.productIds as unknown[]).map(Number).filter((id) => Number.isFinite(id))
        : [];
      tasks.push(
        storeService
          .getProductsByIds(firmaId, ids.slice(0, 24))
          .then((items) => {
            productsBySection[section.id] = items.slice(0, limit);
          })
          .catch(() => {
            productsBySection[section.id] = [];
          }),
      );
    } else if (source === "category") {
      const kategoriId = Number(section.ayarlar?.kategoriId);
      if (Number.isFinite(kategoriId)) {
        tasks.push(
          storeService
            .getProducts(firmaId, { kategoriId, page: 0, size: limit })
            .then((result) => {
              productsBySection[section.id] = result.items.slice(0, limit);
            })
            .catch(() => {
              productsBySection[section.id] = [];
            }),
        );
      }
    } else if (!isSupportedProductSource(source) && source !== "featured") {
      productsBySection[section.id] = [];
    }
  }

  await Promise.all(tasks);
  return { reviews, productsBySection };
}
