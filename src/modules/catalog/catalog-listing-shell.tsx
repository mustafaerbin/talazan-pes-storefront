"use client";

import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { CategoryTreeNav } from "@/components/catalog/category-tree-nav";
import { InfiniteProductGrid } from "@/components/catalog/infinite-product-grid";
import { ListingFilters } from "@/components/catalog/listing-filters";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { LABELS, SORT_OPTIONS } from "@/config/constants";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { useThemePresentation } from "@/themes/provider";
import type { FirmaKategoriDto, FirmaUrunDto } from "@/types/api";
import { cn } from "@/lib/utils";

export interface CatalogListingShellProps {
  categories: FirmaKategoriDto[];
  products: FirmaUrunDto[];
  pageTitle: string;
  pageDescription?: string;
  resultCount: number;
  activeCategoryId?: number;
  sortValue: string;
  activeChips: { label: string; onRemove: () => void }[];
  onSortChange: (value: string) => void;
  onClearFilters: () => void;
  filtersOpen: boolean;
  onFiltersOpenChange: (open: boolean) => void;
  minFiyat?: number;
  maxFiyat?: number;
  discounted?: boolean;
  stoktaVar?: boolean;
  onApplyFilters: (payload: {
    kategoriId?: string;
    minFiyat?: string;
    maxFiyat?: string;
    discounted?: boolean;
    stoktaVar?: boolean;
  }) => void;
  isLoading?: boolean;
  isError?: boolean;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  onLoadMore?: () => void;
  onRetry?: () => void;
  onAddToCart?: (product: FirmaUrunDto) => void;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  subcategoryLinks?: Array<{ href: string; label: string }>;
  categoriesLoading?: boolean;
  categoriesError?: boolean;
}

/**
 * Üretim ProductListing ile önizleme — ortak katalog sunum iskeleti (API/URL mantığı dışarıda).
 */
export function CatalogListingShell({
  categories,
  products,
  pageTitle,
  pageDescription,
  resultCount,
  activeCategoryId,
  sortValue,
  activeChips,
  onSortChange,
  onClearFilters,
  filtersOpen,
  onFiltersOpenChange,
  minFiyat,
  maxFiyat,
  discounted,
  stoktaVar = false,
  onApplyFilters,
  isLoading = false,
  isError = false,
  hasNextPage = false,
  isFetchingNextPage = false,
  onLoadMore,
  onRetry,
  onAddToCart,
  breadcrumbs = [],
  subcategoryLinks = [],
  categoriesLoading = false,
  categoriesError = false,
}: CatalogListingShellProps) {
  const demoNav = useThemeDemoNavigation();
  const linkPrefetch = demoNav ? false : undefined;
  const resolveHref = (href: string) => (demoNav ? demoNav.resolveHref(href) : href);
  const listingLayout = useThemePresentation().listing.layout;
  const hideCategoryTree = listingLayout === "sidebar-shell" || listingLayout === "studio-spacious";
  const showCategoryColumn = !hideCategoryTree;
  return (
    <div className={cn("space-y-6", listingLayout === "studio-spacious" && "space-y-10", listingLayout === "mega-compact" && "space-y-4")}>
      <div
        className={cn(
          "grid items-start gap-6 lg:gap-8",
          "lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)]",
          listingLayout === "mega-compact" && "lg:gap-6",
        )}
      >
        <div className="hidden min-w-0 space-y-4 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          {showCategoryColumn ? (
            <CategoryTreeNav
              categories={categories}
              activeId={activeCategoryId}
              isLoading={categoriesLoading}
              isError={categoriesError}
            />
          ) : null}
        </div>

        <div className="min-w-0 w-full max-w-full space-y-5">
          {breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
          <header className="space-y-1.5 min-w-0">
            <h1
              className={cn(
                "text-xl font-semibold tracking-tight text-balance md:text-2xl",
                listingLayout === "studio-spacious" && "text-2xl font-normal tracking-wide md:text-3xl",
                listingLayout === "boutique-photo" && "text-center font-normal tracking-[0.06em]",
                listingLayout === "mega-compact" && "text-lg md:text-xl",
              )}
            >
              {pageTitle}
            </h1>
            {pageDescription?.trim() ? (
              <p className="text-sm leading-relaxed text-muted-foreground text-pretty max-w-3xl">{pageDescription.trim()}</p>
            ) : null}
          </header>
          {subcategoryLinks.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {subcategoryLinks.map((category) => (
                <li key={category.href}>
                  <Link
                    href={resolveHref(category.href)}
                    prefetch={linkPrefetch}
                    title={category.label}
                    className="inline-flex rounded-md border border-border px-3 py-1.5 text-sm hover:bg-secondary"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
            <p className="shrink-0 text-sm text-muted-foreground">
              {isLoading ? LABELS.loading : `${resultCount} ürün`}
            </p>
            <button
              type="button"
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-border px-3 text-sm lg:hidden"
              onClick={() => onFiltersOpenChange(true)}
            >
              <SlidersHorizontal className="size-4" />
              Filtrele
            </button>
            <select
              aria-label={LABELS.sortBy}
              className="ml-auto h-9 max-w-[min(100%,12rem)] min-w-0 shrink rounded-md border border-border bg-background px-2 text-sm sm:max-w-none sm:px-3"
              value={sortValue}
              onChange={(event) => onSortChange(event.target.value)}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary px-2.5 py-1 text-sm"
                >
                  {chip.label}
                  <X className="size-3.5" />
                </button>
              ))}
              <button
                type="button"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground"
                onClick={onClearFilters}
              >
                Temizle <X className="size-3.5" />
              </button>
            </div>
          )}

          <InfiniteProductGrid
            products={products}
            isLoading={isLoading}
            isError={isError}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={hasNextPage}
            onLoadMore={onLoadMore ?? (() => {})}
            onRetry={onRetry ?? (() => {})}
            onAddToCart={onAddToCart ?? (() => {})}
          />
        </div>
      </div>

      <ListingFilters
        open={filtersOpen}
        onClose={() => onFiltersOpenChange(false)}
        categories={categories}
        activeCategoryId={activeCategoryId}
        minFiyat={minFiyat}
        maxFiyat={maxFiyat}
        discounted={Boolean(discounted)}
        stoktaVar={stoktaVar}
        resultCount={resultCount}
        onClear={onClearFilters}
        onApply={({ kategoriId, minFiyat: min, maxFiyat: max, discounted: disc, stoktaVar: stock }) => {
          onApplyFilters({
            kategoriId,
            minFiyat: min,
            maxFiyat: max,
            discounted: disc,
            stoktaVar: stock,
          });
          onFiltersOpenChange(false);
        }}
      />
    </div>
  );
}