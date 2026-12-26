"use client";

import { useMemo, useState } from "react";
import { CatalogPageFrame } from "@/components/layout/catalog-page-frame";
import { CatalogListingShell } from "@/modules/catalog/catalog-listing-shell";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { useDemoCartStore } from "@/lib/theme-demo/demo-cart-store";
import type { FirmaKategoriDto, FirmaUrunDto } from "@/types/api";
import type { ThemeCode } from "@/types/api";
import type { ThemeDemoScenario } from "@/lib/theme-demo/theme-demo-data";
import { themeDemoListingPath } from "@/lib/theme-demo/paths";

export function ThemeDemoCatalogListing({
  themeCode,
  scenario,
  categories,
  products,
}: {
  themeCode: ThemeCode;
  scenario: ThemeDemoScenario;
  categories: FirmaKategoriDto[];
  products: FirmaUrunDto[];
}) {
  const demoNav = useThemeDemoNavigation();
  const add = useDemoCartStore((s) => s.add);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortValue, setSortValue] = useState("satisTutari,desc");
  const [activeCategoryId, setActiveCategoryId] = useState<number | undefined>();
  const [minFiyat, setMinFiyat] = useState<number | undefined>();
  const [maxFiyat, setMaxFiyat] = useState<number | undefined>();
  const [discounted, setDiscounted] = useState(false);
  const [stoktaVar, setStoktaVar] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = [...products];
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((p) => p.isim.toLowerCase().includes(q));
    }
    if (activeCategoryId != null) {
      const cat = categories.find((c) => c.id === activeCategoryId);
      const name = cat?.isim;
      if (name) list = list.filter((p) => p.firmaKategoriIsim === name);
    }
    if (discounted) list = list.filter((p) => (p.listeTutari ?? 0) > (p.satisTutari ?? 0));
    if (minFiyat != null) list = list.filter((p) => (p.satisTutari ?? 0) >= minFiyat);
    if (maxFiyat != null) list = list.filter((p) => (p.satisTutari ?? 0) <= maxFiyat);
    if (stoktaVar) list = list.filter((p) => (p.stokMiktari ?? 0) > 0);
    if (sortValue.startsWith("satisTutari")) {
      const desc = sortValue.endsWith("desc");
      list.sort((a, b) =>
        desc ? (b.satisTutari ?? 0) - (a.satisTutari ?? 0) : (a.satisTutari ?? 0) - (b.satisTutari ?? 0),
      );
    }
    if (sortValue.startsWith("isim")) {
      const desc = sortValue.endsWith("desc");
      list.sort((a, b) => {
        const cmp = a.isim.localeCompare(b.isim, "tr");
        return desc ? -cmp : cmp;
      });
    }
    return list;
  }, [products, categories, activeCategoryId, discounted, stoktaVar, minFiyat, maxFiyat, sortValue, search]);

  const chips: { label: string; onRemove: () => void }[] = [];
  if (activeCategoryId != null) {
    const cat = categories.find((c) => c.id === activeCategoryId);
    if (cat) chips.push({ label: cat.isim, onRemove: () => setActiveCategoryId(undefined) });
  }
  if (minFiyat != null) chips.push({ label: `En az ₺${minFiyat}`, onRemove: () => setMinFiyat(undefined) });
  if (maxFiyat != null) chips.push({ label: `En çok ₺${maxFiyat}`, onRemove: () => setMaxFiyat(undefined) });
  if (discounted) chips.push({ label: "İndirimli", onRemove: () => setDiscounted(false) });
  if (stoktaVar) chips.push({ label: "Stokta", onRemove: () => setStoktaVar(false) });
  if (search.trim()) chips.push({ label: `“${search.trim()}”`, onRemove: () => setSearch("") });

  const listingHref = demoNav?.listingHref ?? themeDemoListingPath(themeCode, scenario);
  const showInlineCatalogSearch = themeCode !== "sidebar";

  return (
    <CatalogPageFrame className="min-w-0 max-w-full py-8">
      {showInlineCatalogSearch ? (
        <label className="mb-4 block min-w-0 px-1">
          <span className="sr-only">Ürün ara</span>
          <input
            type="search"
            className="w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm"
            placeholder="Örnek katalogda ara"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      ) : null}
      <CatalogListingShell
        categories={categories}
        products={filtered}
        pageTitle="Örnek ürün kataloğu"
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
          setStoktaVar(false);
          setSearch("");
        }}
        filtersOpen={filtersOpen}
        onFiltersOpenChange={setFiltersOpen}
        minFiyat={minFiyat}
        maxFiyat={maxFiyat}
        discounted={discounted}
        stoktaVar={stoktaVar}
        onApplyFilters={({ kategoriId, minFiyat: min, maxFiyat: max, discounted: disc, stoktaVar: stock }) => {
          setActiveCategoryId(kategoriId ? Number(kategoriId) : undefined);
          setMinFiyat(min ? Number(min) : undefined);
          setMaxFiyat(max ? Number(max) : undefined);
          setDiscounted(Boolean(disc));
          setStoktaVar(Boolean(stock));
        }}
        onAddToCart={(product) => add(product)}
        subcategoryLinks={categories
          .filter((c) => !c.parent)
          .slice(0, 4)
          .map((c) => ({
            href: listingHref,
            label: c.isim,
          }))}
      />
    </CatalogPageFrame>
  );
}