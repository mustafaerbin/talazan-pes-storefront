"use client";

import { ProductCard } from "@/components/product/product-card";
import { useThemePresentation } from "@/themes/provider";
import { cn } from "@/lib/utils";
import type { FirmaUrunDto } from "@/types/api";

interface ThemedProductGridProps {
  products: FirmaUrunDto[];
  className?: string;
  onAddToCart?: (product: FirmaUrunDto) => void;
  showQuickActions?: boolean;
  highlight?: boolean;
}

/** Üretim katalog ve önizleme — aynı tema koleksiyon ızgarası sözleşmesi. */
export function ThemedProductGrid({
  products,
  className,
  onAddToCart,
  showQuickActions,
  highlight,
}: ThemedProductGridProps) {
  const gridClass = useThemePresentation().collection.gridClass;

  return (
    <div className={cn("theme-product-grid min-w-0 max-w-full auto-rows-fr items-stretch", gridClass, className)}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          showQuickActions={showQuickActions}
          highlight={highlight}
        />
      ))}
    </div>
  );
}