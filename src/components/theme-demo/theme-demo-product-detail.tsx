"use client";

import { CatalogPageFrame } from "@/components/layout/catalog-page-frame";
import { ProductDetailView } from "@/modules/catalog/product-detail";
import { useDemoCartStore } from "@/lib/theme-demo/demo-cart-store";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import type { FirmaUrunDto } from "@/types/api";

export function ThemeDemoProductDetail({
  product,
  related,
}: {
  product: FirmaUrunDto;
  related: FirmaUrunDto[];
}) {
  const demoNav = useThemeDemoNavigation();
  const add = useDemoCartStore((s) => s.add);
  const toggleFavorite = useDemoCartStore((s) => s.toggleFavorite);
  const favorites = useDemoCartStore((s) => s.favorites);

  return (
    <CatalogPageFrame className="min-w-0 max-w-full">
      <ProductDetailView
        product={product}
        related={related}
        embedded
        demoProductHref={demoNav?.productHref}
        demoRelatedHref={demoNav?.productHref}
        onDemoAddToCart={(p, qty) => add(p, qty)}
        onDemoToggleFavorite={() => toggleFavorite(product.id)}
        demoIsFavorite={favorites.includes(product.id)}
      />
    </CatalogPageFrame>
  );
}