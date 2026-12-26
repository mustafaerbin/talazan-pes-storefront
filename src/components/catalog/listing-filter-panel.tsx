"use client";

import { FormEvent, ReactNode, useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { FirmaKategoriDto } from "@/types/api";
import { cn } from "@/lib/utils";

export interface ListingFilterFormValues {
  kategoriId: string;
  minFiyat: string;
  maxFiyat: string;
  discounted: boolean;
  stoktaVar: boolean;
}

export const EMPTY_LISTING_FILTER_VALUES: ListingFilterFormValues = {
  kategoriId: "",
  minFiyat: "",
  maxFiyat: "",
  discounted: false,
  stoktaVar: false,
};

function FilterCollapsible({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  return (
    <fieldset className="border-t border-border pt-4 first:border-t-0 first:pt-0">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-2 text-left text-sm font-medium"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {title}
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <div id={panelId} className="mt-3 space-y-2">
          {children}
        </div>
      ) : null}
    </fieldset>
  );
}

interface ListingFilterPanelProps {
  categories: FirmaKategoriDto[];
  activeCategoryId?: number;
  minFiyat?: number;
  maxFiyat?: number;
  discounted: boolean;
  stoktaVar: boolean;
  showCategoryPicker?: boolean;
  priceApplyMode?: "submit" | "blur";
  onApply: (values: ListingFilterFormValues) => void;
  onPriceApply?: (values: Pick<ListingFilterFormValues, "minFiyat" | "maxFiyat">) => void;
  formId?: string;
  className?: string;
}

export function ListingFilterPanel({
  categories,
  activeCategoryId,
  minFiyat,
  maxFiyat,
  discounted,
  stoktaVar,
  showCategoryPicker = false,
  priceApplyMode = "submit",
  onApply,
  onPriceApply,
  formId,
  className,
}: ListingFilterPanelProps) {
  const roots = categories.filter((category) => !category.parent);
  const [values, setValues] = useState<ListingFilterFormValues>(() => ({
    ...EMPTY_LISTING_FILTER_VALUES,
    kategoriId: activeCategoryId != null ? String(activeCategoryId) : "",
    minFiyat: minFiyat != null ? String(minFiyat) : "",
    maxFiyat: maxFiyat != null ? String(maxFiyat) : "",
    discounted,
    stoktaVar,
  }));

  useEffect(() => {
    setValues({
      kategoriId: activeCategoryId != null ? String(activeCategoryId) : "",
      minFiyat: minFiyat != null ? String(minFiyat) : "",
      maxFiyat: maxFiyat != null ? String(maxFiyat) : "",
      discounted,
      stoktaVar,
    });
  }, [activeCategoryId, minFiyat, maxFiyat, discounted, stoktaVar]);

  const patch = (next: Partial<ListingFilterFormValues>) => {
    const merged = { ...values, ...next };
    setValues(merged);
    if (
      priceApplyMode === "blur" &&
      (next.discounted != null || next.stoktaVar != null || next.kategoriId != null)
    ) {
      onApply(merged);
    }
  };

  const applyPrice = () => {
    if (priceApplyMode === "blur" && onPriceApply) {
      onPriceApply({ minFiyat: values.minFiyat, maxFiyat: values.maxFiyat });
      return;
    }
    onApply(values);
  };

  const onSubmit = (event?: FormEvent) => {
    event?.preventDefault();
    onApply(values);
  };

  return (
    <form id={formId} className={cn("space-y-1", className)} onSubmit={onSubmit}>
      {showCategoryPicker && roots.length > 0 ? (
        <FilterCollapsible title="Kategori" defaultOpen>
          <div className="space-y-1">
            {roots.map((category) => {
              const checked = values.kategoriId === String(category.id);
              return (
                <label
                  key={category.id}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-btn)] px-3 text-sm",
                    checked ? "bg-secondary font-medium" : "hover:bg-muted/80",
                  )}
                >
                  <input
                    type="radio"
                    name="filter-kategori"
                    className="size-4 border-border"
                    checked={checked}
                    onChange={() => patch({ kategoriId: checked ? "" : String(category.id) })}
                  />
                  {category.isim}
                </label>
              );
            })}
          </div>
        </FilterCollapsible>
      ) : null}

      <FilterCollapsible title="Fiyat aralığı" defaultOpen>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            inputMode="numeric"
            placeholder="En az ₺"
            value={values.minFiyat}
            onChange={(event) => setValues((prev) => ({ ...prev, minFiyat: event.target.value }))}
            onBlur={() => {
              if (priceApplyMode === "blur") applyPrice();
            }}
            aria-label="En az fiyat"
            className="h-11"
          />
          <Input
            type="number"
            inputMode="numeric"
            placeholder="En çok ₺"
            value={values.maxFiyat}
            onChange={(event) => setValues((prev) => ({ ...prev, maxFiyat: event.target.value }))}
            onBlur={() => {
              if (priceApplyMode === "blur") applyPrice();
            }}
            aria-label="En çok fiyat"
            className="h-11"
          />
        </div>
        {priceApplyMode === "submit" ? (
          <button
            type="button"
            className="mt-2 text-sm font-medium text-primary hover:underline"
            onClick={applyPrice}
          >
            Fiyatı uygula
          </button>
        ) : null}
      </FilterCollapsible>
    </form>
  );
}