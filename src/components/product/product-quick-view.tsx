"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LABELS, ROUTES } from "@/config/constants";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useFirmaId } from "@/hooks/use-firma-id";
import { storeService } from "@/services/store.service";
import { attrMap, buildVariantGroups, findVariantForSelection } from "@/lib/product-variants";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import type { FirmaUrunDto } from "@/types/api";

interface ProductQuickViewProps {
  product: FirmaUrunDto;
  onClose: () => void;
}

export function ProductQuickView({ product, onClose }: ProductQuickViewProps) {
  const firmaId = useFirmaId();
  const slug = product.slug ?? String(product.id);
  const { data } = useQuery({
    queryKey: ["product", firmaId, slug],
    queryFn: () => storeService.getProductBySlug(firmaId, slug),
    placeholderData: product,
  });

  const [current, setCurrent] = useState(product);
  useEffect(() => {
    if (data) setCurrent(data);
  }, [data]);

  const images = useMemo(() => {
    const list = (current.resimler?.filter(Boolean) ?? []).length
      ? current.resimler!.filter(Boolean)
      : current.resim
        ? [current.resim]
        : [];
    return list;
  }, [current]);

  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const { addPayload } = useAddToCart();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const { data: variants = [] } = useQuery({
    queryKey: ["product-variants", firmaId, product.id],
    queryFn: () => storeService.getProductVariants(firmaId, product.id),
    enabled: !!firmaId && !!product.id,
  });

  const allVariants = useMemo(() => {
    if (variants.length === 0) return [];
    return variants.some((v) => v.id === current.id) ? variants : [current, ...variants];
  }, [variants, current]);

  const variantGroups = useMemo(() => buildVariantGroups(allVariants), [allVariants]);
  const selectedAttrs = useMemo(() => attrMap(current), [current]);

  const selectVariant = (key: string, value: string) => {
    const next = findVariantForSelection(allVariants, selectedAttrs, key, value);
    if (!next || next.id === current.id) return;
    setCurrent(next);
    setImageIndex(0);
    setQuantity(1);
  };

  const stock = current.stokMiktari ?? 0;
  const inStock = stock > 0;
  const sale = current.satisTutari ?? 0;
  const list = current.listeTutari;
  const activeImage = images[imageIndex] ?? images[0];
  const productHref = ROUTES.product(current.slug ?? String(current.id));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleAdd = async () => {
    if (!inStock) return;
    setAdding(true);
    try {
      addPayload(
        {
          urunId: current.id,
          isim: current.isim,
          slug: current.slug,
          resim: activeImage ?? current.resim,
          birimFiyat: sale,
          stokMiktari: current.stokMiktari,
          listeTutari: current.listeTutari,
          renk: current.renk,
          beden: current.beden,
        },
        quantity,
      );
      closeRef.current();
    } finally {
      window.setTimeout(() => setAdding(false), 300);
    }
  };

  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:gap-5">
      <div className="product-media-surface relative aspect-[4/5] max-h-[min(52vh,22rem)] overflow-hidden rounded-[var(--radius-card)] sm:max-h-none">
        {activeImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={activeImage} alt={current.isim} className="size-full object-contain p-3" />
        ) : (
          <div className="flex size-full items-center justify-center text-sm text-muted-foreground">Görsel yok</div>
        )}
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="absolute left-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90"
              aria-label="Önceki görsel"
              onClick={() => setImageIndex((i) => (i - 1 + images.length) % images.length)}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90"
              aria-label="Sonraki görsel"
              onClick={() => setImageIndex((i) => (i + 1) % images.length)}
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        {current.firmaMarkaIsim && (
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{current.firmaMarkaIsim}</p>
        )}
        <h2 className="text-lg font-semibold leading-snug text-foreground">{current.isim}</h2>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-semibold tabular-nums text-foreground">{formatPrice(sale)}</span>
          {list != null && list > sale && (
            <span className="text-sm text-muted-foreground line-through tabular-nums">{formatPrice(list)}</span>
          )}
        </div>
        <p className={cn("text-sm font-medium", inStock ? "text-success" : "text-destructive")}>
          {inStock ? "Stokta" : "Tükendi"}
        </p>

        {variantGroups.map((group) => (
          <div key={group.key}>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">{group.label}</p>
            <div className="flex flex-wrap gap-2">
              {group.values.map((value) => {
                const sample =
                  group.key === "id"
                    ? allVariants.find((variant) => String(variant.id) === value)
                    : allVariants.find((variant) => attrMap(variant)[group.key] === value);
                const unavailable = (sample?.stokMiktari ?? 0) <= 0;
                const active =
                  group.key === "id" ? String(current.id) === value : selectedAttrs[group.key] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={unavailable}
                    onClick={() => {
                      if (unavailable) return;
                      selectVariant(group.key, value);
                    }}
                    className={cn(
                      "min-h-10 rounded-[var(--radius-btn)] border px-3 text-sm transition-colors",
                      active ? "border-foreground bg-secondary font-medium" : "border-border hover:border-foreground/40",
                      unavailable && "cursor-not-allowed opacity-45 line-through",
                    )}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-[var(--radius-btn)] border border-border">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Adet azalt"
            >
              <Minus className="size-4" />
            </Button>
            <span className="w-10 text-center text-sm font-medium tabular-nums">{quantity}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-10"
              disabled={!inStock || quantity >= stock}
              onClick={() => setQuantity((q) => Math.min(stock || q + 1, q + 1))}
              aria-label="Adet artır"
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>

        <Button type="button" size="lg" className="min-h-11 w-full" disabled={!inStock || adding} onClick={handleAdd}>
          {adding ? LABELS.loading : LABELS.addToCart}
        </Button>
        <Button type="button" variant="outline" className="min-h-11 w-full" asChild>
          <Link href={productHref} onClick={onClose}>
            Ürün detayına git
          </Link>
        </Button>
      </div>

      <button
        type="button"
        className="absolute right-3 top-3 z-10 inline-flex size-10 items-center justify-center rounded-full border border-border bg-background shadow-sm"
        aria-label="Kapat"
        onClick={onClose}
      >
        <X className="size-5" />
      </button>
    </div>
  );
}