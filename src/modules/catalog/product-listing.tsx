"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CatalogPageFrame } from "@/components/layout/catalog-page-frame";
import { CatalogListingShell } from "@/modules/catalog/catalog-listing-shell";
import { ProductGridSkeleton } from "@/components/ui/skeleton-loaders";
import Link from "next/link";
import { DEFAULT_PAGE_SIZE, LABELS, ROUTES } from "@/config/constants";
import { useFirmaId } from "@/hooks/use-firma-id";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useInfiniteProducts, type ProductListMode } from "@/hooks/use-infinite-products";
import { ancestorPath, buildCategoryIndex, childCategories, withListingQuery } from "@/lib/category-tree";
import { storeService } from "@/services/store.service";
import type { FirmaKategoriDto, ProductFilters } from "@/types/api";

interface ProductListingProps {
  initialFilters?: ProductFilters;
  initialCategories?: FirmaKategoriDto[];
  title?: string;
}

export function ProductListing({ initialFilters = {}, initialCategories, title }: ProductListingProps) {
  const firmaId = useFirmaId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { addProduct } = useAddToCart();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const liste = searchParams.get("liste");
  const showBrands = liste === "markalar";
  const searchQuery = searchParams.get("q")?.trim();
  const pageTitle =
    liste === "yeni"
      ? LABELS.newArrivals
      : liste === "cok-satan"
        ? LABELS.bestSellers
        : liste === "indirimli"
          ? LABELS.discountedProducts
          : liste === "markalar"
            ? LABELS.brands
            : searchQuery
              ? `"${searchQuery}" için sonuçlar`
              : title ?? (pathname === ROUTES.search ? LABELS.allProducts : undefined);

  const listMode: ProductListMode =
    liste === "indirimli" ? "discounted" : liste === "yeni" ? "newest" : "default";

  const filters: Omit<ProductFilters, "page"> = {
    ...initialFilters,
    arama: searchParams.get("q") ?? initialFilters.arama,
    kategoriId: searchParams.get("kategoriId")
      ? Number(searchParams.get("kategoriId"))
      : initialFilters.kategoriId,
    markaId: searchParams.get("markaId")
      ? Number(searchParams.get("markaId"))
      : initialFilters.markaId,
    siralama:
      liste === "yeni"
        ? "id,desc"
        : (searchParams.get("siralama") ?? initialFilters.siralama ?? "satisTutari,desc"),
    stoktaVar:
      searchParams.get("stoktaVar") === "true"
        ? true
        : searchParams.get("stoktaVar") === "false"
          ? false
          : initialFilters.stoktaVar,
    minFiyat: searchParams.get("minFiyat")
      ? Number(searchParams.get("minFiyat"))
      : initialFilters.minFiyat,
    maxFiyat: searchParams.get("maxFiyat")
      ? Number(searchParams.get("maxFiyat"))
      : initialFilters.maxFiyat,
    size: DEFAULT_PAGE_SIZE,
  };

  const productsQuery = useInfiniteProducts(firmaId, filters, {
    mode: listMode,
    enabled: !showBrands,
  });

  const loadMore = useCallback(() => {
    if (!productsQuery.hasNextPage || productsQuery.isFetching) return;
    void productsQuery.fetchNextPage();
  }, [productsQuery.hasNextPage, productsQuery.isFetching, productsQuery.fetchNextPage]);

  const markaIdFilter = filters.markaId;
  const { data: brands = [], isLoading: brandsLoading } = useQuery({
    queryKey: ["brands", firmaId],
    queryFn: () => storeService.getBrands(firmaId),
    enabled: showBrands || markaIdFilter != null,
  });

  const products = productsQuery.products;

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ["categories", firmaId],
    queryFn: () => storeService.getCategories(firmaId),
    enabled: !showBrands,
    initialData: initialCategories,
    staleTime: 5 * 60 * 1000,
  });
  const categoryIndex = useMemo(() => buildCategoryIndex(categories), [categories]);
  const activeCategory = filters.kategoriId != null ? categoryIndex.byId.get(filters.kategoriId) : undefined;
  const categoryCrumbs = activeCategory ? ancestorPath(activeCategory.id, categoryIndex) : [];
  const subcategories = activeCategory ? childCategories(categoryIndex, activeCategory.id) : [];
  const resultCount = listMode === "default" ? productsQuery.totalElements ?? products.length : products.length;

  const replaceParams = (mutate: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const updateParam = (key: string, value: string) => {
    replaceParams((params) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
  };

  const clearFilters = () => {
    if (pathname.startsWith("/kategori/")) {
      router.push(pathname);
      return;
    }
    router.push(ROUTES.search);
  };

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (activeCategory) {
    activeChips.push({
      label: activeCategory.isim,
      onRemove: () => {
        if (pathname.startsWith("/kategori/")) router.push(ROUTES.search);
        else updateParam("kategoriId", "");
      },
    });
  }
  if (filters.minFiyat != null) {
    activeChips.push({ label: `En az ₺${filters.minFiyat}`, onRemove: () => updateParam("minFiyat", "") });
  }
  if (filters.maxFiyat != null) {
    activeChips.push({ label: `En çok ₺${filters.maxFiyat}`, onRemove: () => updateParam("maxFiyat", "") });
  }
  if (liste === "indirimli" && !title?.includes("İndirim")) {
    activeChips.push({ label: "İndirimli", onRemove: () => updateParam("liste", "") });
  }
  if (filters.stoktaVar) {
    activeChips.push({ label: LABELS.inStock, onRemove: () => updateParam("stoktaVar", "") });
  }
  if (markaIdFilter != null) {
    const markaName = brands.find((brand) => brand.id === markaIdFilter)?.isim ?? `Marka #${markaIdFilter}`;
    activeChips.push({ label: markaName, onRemove: () => updateParam("markaId", "") });
  }

  return (
    <CatalogPageFrame>
    <div className="min-w-0 max-w-full space-y-6">
      {showBrands && pageTitle && <h1 className="text-2xl font-semibold tracking-tight">{pageTitle}</h1>}

      {showBrands ? (
        brandsLoading ? (
          <ProductGridSkeleton />
        ) : brands.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">{LABELS.noResults}</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 py-4">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`${ROUTES.search}?markaId=${brand.id}`}
                className="text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground"
              >
                {brand.isim}
              </Link>
            ))}
          </div>
        )
      ) : (
      <CatalogListingShell
        categories={categories}
        products={products}
        pageTitle={pageTitle ?? LABELS.allProducts}
        pageDescription={activeCategory?.aciklama}
        resultCount={resultCount}
        activeCategoryId={filters.kategoriId}
        sortValue={filters.siralama ?? "satisTutari,desc"}
        activeChips={activeChips}
        onSortChange={(value) => updateParam("siralama", value)}
        onClearFilters={clearFilters}
        filtersOpen={filtersOpen}
        onFiltersOpenChange={setFiltersOpen}
        minFiyat={filters.minFiyat}
        maxFiyat={filters.maxFiyat}
        discounted={liste === "indirimli"}
        stoktaVar={Boolean(filters.stoktaVar)}
        onApplyFilters={({ kategoriId, minFiyat, maxFiyat, discounted, stoktaVar }) => {
          replaceParams((params) => {
            if (kategoriId) params.set("kategoriId", kategoriId);
            else params.delete("kategoriId");
            if (minFiyat) params.set("minFiyat", minFiyat);
            else params.delete("minFiyat");
            if (maxFiyat) params.set("maxFiyat", maxFiyat);
            else params.delete("maxFiyat");
            if (stoktaVar) params.set("stoktaVar", "true");
            else params.delete("stoktaVar");
            if (discounted) params.set("liste", "indirimli");
            else if (params.get("liste") === "indirimli") params.delete("liste");
          });
        }}
        isLoading={productsQuery.isLoading}
        isError={productsQuery.isError}
        isFetchingNextPage={productsQuery.isFetchingNextPage}
        hasNextPage={productsQuery.hasNextPage}
        onLoadMore={loadMore}
        onRetry={() => void productsQuery.refetch()}
        onAddToCart={(product) => addProduct(product)}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        breadcrumbs={categoryCrumbs.map((category, index) => ({
          label: category.isim,
          href:
            index < categoryCrumbs.length - 1
              ? withListingQuery(ROUTES.category(category.slug || String(category.id)), searchParams)
              : undefined,
        }))}
        subcategoryLinks={subcategories.map((category) => ({
          href: withListingQuery(ROUTES.category(category.slug || String(category.id)), searchParams),
          label: category.isim,
        }))}
      />
      )}
    </div>
    </CatalogPageFrame>
  );
}
