"use client";

import { useMemo, useState } from "react";
import { CatalogPageFrame } from "@/components/layout/catalog-page-frame";
import { CatalogListingShell } from "@/modules/catalog/catalog-listing-shell";
import { ROUTES } from "@/config/constants";
import type { FirmaKategoriDto, FirmaUrunDto } from "@/types/api";

export function PreviewCatalogListing({
  categories,
  products,
}: {
  categories: FirmaKategoriDto[];
  products: FirmaUrunDto[];
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortValue, setSortValue] = useState("satisTutari,desc");
  const [activeCategoryId, setActiveCategoryId] = useState<number | undefined>();
  const [minFiyat, setMinFiyat] = useState<number | undefined>();
  const [maxFiyat, setMaxFiyat] = useState<number | undefined>();
  const [discounted, setDiscounted] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCategoryId != null) {
      const cat = categories.find((c) => c.id === activeCategoryId);
      const name = cat?.isim;
      if (name) list = list.filter((p) => p.firmaKategoriIsim === name);
    }
    if (discounted) list = list.filter((p) => (p.listeTutari ?? 0) > (p.satisTutari ?? 0));
    if (minFiyat != null) list = list.filter((p) => (p.satisTutari ?? 0) >= minFiyat);
    if (maxFiyat != null) list = list.filter((p) => (p.satisTutari ?? 0) <= maxFiyat);
    if (sortValue.startsWith("satisTutari")) {
      list.sort((a, b) => (b.satisTutari ?? 0) - (a.satisTutari ?? 0));
    }
    return list;
  }, [products, categories, activeCategoryId, discounted, minFiyat, maxFiyat, sortValue]);

  const chips: { label: string; onRemove: () => void }[] = [];
  if (activeCategoryId != null) {
    const cat = categories.find((c) => c.id === activeCategoryId);
    if (cat) chips.push({ label: cat.isim, onRemove: () => setActiveCategoryId(undefined) });
  }
  if (minFiyat != null) chips.push({ label: `En az ₺${minFiyat}`, onRemove: () => setMinFiyat(undefined) });
  if (maxFiyat != null) chips.push({ label: `En çok ₺${maxFiyat}`, onRemove: () => setMaxFiyat(undefined) });
  if (discounted) chips.push({ label: "İndirimli", onRemove: () => setDiscounted(false) });

  return (
    <CatalogPageFrame className="py-8">
      <CatalogListingShell
        categories={categories}
        products={filtered}
        pageTitle="Ürün kataloğu"
        resultCount={filtered.length}
        activeCategoryId={activeCategoryId}
        sortValue={sortValue}
        activeChips={chips}
        onSortChange={setSortValue}
        onClearFilters={() => {
          setActiveCategoryId(undefined);
          setMinFiyat(undefined);
          setMaxFiyat(undefined);
          setDiscounted(false);
        }}
        filtersOpen={filtersOpen}
        onFiltersOpenChange={setFiltersOpen}
        minFiyat={minFiyat}
        maxFiyat={maxFiyat}
        discounted={discounted}
        onApplyFilters={({ kategoriId, minFiyat: min, maxFiyat: max, discounted: disc }) => {
          setActiveCategoryId(kategoriId ? Number(kategoriId) : undefined);
          setMinFiyat(min ? Number(min) : undefined);
          setMaxFiyat(max ? Number(max) : undefined);
          setDiscounted(Boolean(disc));
        }}
        subcategoryLinks={categories
          .filter((c) => !c.parent)
          .slice(0, 4)
          .map((c) => ({
            href: ROUTES.category(c.slug ?? String(c.id)),
            label: c.isim,
          }))}
      />
    </CatalogPageFrame>
  );
}