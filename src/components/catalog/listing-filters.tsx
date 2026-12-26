"use client";

import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ListingFilterPanel } from "@/components/catalog/listing-filter-panel";
import type { FirmaKategoriDto } from "@/types/api";

interface ListingFiltersProps {
  open: boolean;
  onClose: () => void;
  categories: FirmaKategoriDto[];
  activeCategoryId?: number;
  minFiyat?: number;
  maxFiyat?: number;
  discounted: boolean;
  stoktaVar: boolean;
  resultCount?: number;
  onApply: (values: {
    kategoriId?: string;
    minFiyat: string;
    maxFiyat: string;
    discounted: boolean;
    stoktaVar: boolean;
  }) => void;
  onClear: () => void;
}

export function ListingFilters({
  open,
  onClose,
  categories,
  activeCategoryId,
  minFiyat,
  maxFiyat,
  discounted,
  stoktaVar,
  resultCount,
  onApply,
  onClear,
}: ListingFiltersProps) {
  const roots = categories.filter((category) => !category.parent);
  const activeCategoryLabel = roots.find((c) => c.id === activeCategoryId)?.isim;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        aria-describedby="listing-filters-desc"
        className="fixed inset-y-0 left-0 top-0 flex h-full max-h-dvh w-[min(100vw,28rem)] max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden border-r p-0 shadow-card sm:rounded-none"
      >
        <DialogHeader className="flex flex-row items-start justify-between gap-3 border-b border-border px-5 py-4 text-left">
          <div>
            <DialogTitle>Filtreler</DialogTitle>
            <DialogDescription id="listing-filters-desc">
              {resultCount != null ? `${resultCount} ürün listeleniyor` : "Ürünleri daraltın"}
            </DialogDescription>
            {(activeCategoryLabel || minFiyat != null || maxFiyat != null || discounted || stoktaVar) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {activeCategoryLabel && (
                  <span className="rounded-md bg-secondary px-2 py-1 text-xs">{activeCategoryLabel}</span>
                )}
                {minFiyat != null && (
                  <span className="rounded-md bg-secondary px-2 py-1 text-xs">Min ₺{minFiyat}</span>
                )}
                {maxFiyat != null && (
                  <span className="rounded-md bg-secondary px-2 py-1 text-xs">Max ₺{maxFiyat}</span>
                )}
                {stoktaVar && <span className="rounded-md bg-secondary px-2 py-1 text-xs">Stokta</span>}
                {discounted && (
                  <span className="rounded-md bg-secondary px-2 py-1 text-xs">İndirimli</span>
                )}
              </div>
            )}
          </div>
          <Button type="button" variant="ghost" size="icon" className="size-10 shrink-0" onClick={onClose} aria-label="Filtreleri kapat">
            <X className="size-5" />
          </Button>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <ListingFilterPanel
              categories={categories}
              activeCategoryId={activeCategoryId}
              minFiyat={minFiyat}
              maxFiyat={maxFiyat}
              discounted={discounted}
              stoktaVar={stoktaVar}
              showCategoryPicker
              priceApplyMode="submit"
              formId="listing-mobile-filters"
              onApply={(values) =>
                onApply({
                  kategoriId: values.kategoriId,
                  minFiyat: values.minFiyat,
                  maxFiyat: values.maxFiyat,
                  discounted: values.discounted,
                  stoktaVar: values.stoktaVar,
                })
              }
            />
          </div>

          <div className="space-y-3 border-t border-border bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
              onClick={() => {
                onClear();
                onClose();
              }}
            >
              Filtreleri temizle <X className="size-3.5" />
            </button>
            <Button type="submit" form="listing-mobile-filters" className="h-12 w-full">
              {resultCount != null ? `${resultCount} ürünü göster` : "Ürünleri göster"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}