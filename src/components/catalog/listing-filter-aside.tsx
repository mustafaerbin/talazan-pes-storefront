"use client";

import { ListingFilterPanel } from "@/components/catalog/listing-filter-panel";
import type { FirmaKategoriDto } from "@/types/api";

interface ListingFilterAsideProps {
  categories: FirmaKategoriDto[];
  activeCategoryId?: number;
  minFiyat?: number;
  maxFiyat?: number;
  discounted: boolean;
  stoktaVar: boolean;
  onApply: (values: {
    kategoriId?: string;
    minFiyat?: string;
    maxFiyat?: string;
    discounted?: boolean;
    stoktaVar?: boolean;
  }) => void;
  onClear: () => void;
}

export function ListingFilterAside({
  categories,
  activeCategoryId,
  minFiyat,
  maxFiyat,
  discounted,
  stoktaVar,
  onApply,
  onClear,
}: ListingFilterAsideProps) {
  return (
    <aside className="min-w-0 w-full">
      <div className="rounded-[var(--radius-card)] border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Filtreler</h2>
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-foreground"
            onClick={onClear}
          >
            Temizle
          </button>
        </div>
        <ListingFilterPanel
          categories={categories}
          activeCategoryId={activeCategoryId}
          minFiyat={minFiyat}
          maxFiyat={maxFiyat}
          discounted={discounted}
          stoktaVar={stoktaVar}
          priceApplyMode="blur"
          onApply={(values) =>
            onApply({
              kategoriId: values.kategoriId,
              minFiyat: values.minFiyat,
              maxFiyat: values.maxFiyat,
              discounted: values.discounted,
              stoktaVar: values.stoktaVar,
            })
          }
          onPriceApply={(values) =>
            onApply({
              minFiyat: values.minFiyat,
              maxFiyat: values.maxFiyat,
              discounted,
              stoktaVar,
            })
          }
        />
      </div>
    </aside>
  );
}