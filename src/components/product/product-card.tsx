"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart, ImageOff, Search, ShoppingBag } from "lucide-react";
import { ProductDetailDialog } from "@/components/product/product-detail-dialog";
import { LABELS, ROUTES } from "@/config/constants";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useFavoriteToggle } from "@/hooks/use-favorites";
import { accountService } from "@/services/account.service";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { normalizePlainText } from "@/lib/plain-text";
import { formatPrice } from "@/lib/utils";
import type { FirmaUrunDto } from "@/types/api";
import { cn } from "@/lib/utils";
import { useThemePresentation } from "@/themes/provider";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { useDemoCartStore } from "@/lib/theme-demo/demo-cart-store";

function CardImage({
  src,
  className,
  onFailed,
}: {
  src: string;
  className?: string;
  onFailed?: () => void;
}) {
  const [mode, setMode] = useState<"optimizer" | "native" | "failed">("optimizer");

  if (mode === "failed") return null;

  if (mode === "native") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        className={cn("absolute inset-0 size-full", className)}
        onError={() => {
          setMode("failed");
          onFailed?.();
        }}
      />
    );
  }

  return (
    <Image
      src={src}
      alt=""
      fill
      className={className}
      sizes="(max-width: 768px) 50vw, 25vw"
      onError={() => setMode("native")}
    />
  );
}

interface ProductCardProps {
  product: FirmaUrunDto;
  onAddToCart?: (product: FirmaUrunDto) => void;
  onToggleFavorite?: (product: FirmaUrunDto) => void;
  isFavorite?: boolean;
  showQuickActions?: boolean;
  highlight?: boolean;
  productHrefOverride?: string;
}

export function ProductCard({
  product,
  onAddToCart,
  onToggleFavorite,
  isFavorite: isFavoriteProp,
  productHrefOverride,
}: ProductCardProps) {
  const demoNav = useThemeDemoNavigation();
  const demoFavoriteIds = useDemoCartStore((s) => s.favorites);
  const demoToggleFavorite = useDemoCartStore((s) => s.toggleFavorite);
  const cardPresentation = useThemePresentation().productCard;
  const inStock = (product.stokMiktari ?? 0) > 0;
  const sale = product.satisTutari;
  const list = product.listeTutari;
  const hasDiscount = list != null && sale != null && list > sale && list > 0;
  const discountPercent = hasDiscount ? Math.round(((list - sale) / list) * 100) : 0;
  const images = useMemo(() => {
    const listImages = product.resimler?.filter(Boolean) ?? [];
    const raw = listImages.length > 0 ? listImages : product.resim ? [product.resim] : [];
    return raw
      .map((src) => resolveStoreMediaUrl(src))
      .filter((src): src is string => Boolean(src));
  }, [product.resim, product.resimler]);
  const displayName = normalizePlainText(product.isim) || product.isim;
  const cover = images[0];
  const hoverImage = images[1];
  const href =
    productHrefOverride ??
    (demoNav ? demoNav.productHref(product.slug ?? String(product.id)) : ROUTES.product(product.slug ?? String(product.id)));
  const [detailOpen, setDetailOpen] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [hoverFailed, setHoverFailed] = useState(false);
  const user = useAuthStore((s) => s.user);
  const { toggle } = useFavoriteToggle();
  const { data: favoriteIds = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: accountService.getFavorites,
    enabled: !!user && !demoNav,
  });
  const isFavorite =
    isFavoriteProp ?? (demoNav ? demoFavoriteIds.includes(product.id) : favoriteIds.includes(product.id));

  useEffect(() => {
    setCoverFailed(false);
    setHoverFailed(false);
  }, [cover, hoverImage]);

  const isSidebarHorizontal = cardPresentation.layout === "sidebar-compact";
  const isMegaDense = cardPresentation.layout === "mega-dense";
  const aspectClass = isSidebarHorizontal
    ? "aspect-square w-[5.25rem] shrink-0 sm:w-28"
    : cardPresentation.mediaAspect === "tall-portrait"
      ? "aspect-[3/4] sm:aspect-[4/5]"
      : cardPresentation.mediaAspect === "portrait"
        ? "aspect-[4/5] sm:aspect-[4/5]"
        : "aspect-[4/5] sm:aspect-square";

  return (
    <article
      className={cn(
        "product-card group flex h-full w-full min-w-0 max-w-full",
        isSidebarHorizontal ? "flex-row items-center gap-3 p-3 shadow-[var(--shadow-soft)]" : "flex-col",
        cardPresentation.layout === "minimal-flat" && "border-b border-border pb-4",
        cardPresentation.layout === "electronics-dense" && "rounded-md border border-border bg-card",
        cardPresentation.layout === "cosmetics-soft" && "rounded-2xl bg-card p-2 shadow-[var(--shadow-soft)]",
        cardPresentation.layout === "fashion-editorial" && "text-center",
        cardPresentation.layout === "mega-dense" && "rounded-[var(--radius-card)] border border-border bg-card p-3 shadow-[var(--shadow-soft)]",
        cardPresentation.layout === "studio-large" && "gap-3",
        cardPresentation.layout === "sidebar-compact" && "rounded-md border border-border bg-card",
        cardPresentation.layout === "tech-spec" && "rounded-lg border border-border bg-card p-2",
        cardPresentation.layout === "boutique-photo" && "overflow-hidden rounded-2xl bg-card",
      )}
    >
      <div className={cn("product-card__media relative overflow-hidden", isSidebarHorizontal ? aspectClass : cn("w-full", aspectClass))}>
        <button
          type="button"
          aria-label={`${LABELS.quickView}: ${displayName}`}
          className="absolute inset-0"
          onClick={() => setDetailOpen(true)}
        >
          {cover && !coverFailed ? (
            <>
              <CardImage
                key={cover}
                src={cover}
                className={cn(
                  cardPresentation.layout === "boutique-photo" ||
                    cardPresentation.layout === "studio-large" ||
                    isMegaDense ||
                    isSidebarHorizontal
                    ? "object-cover transition-opacity duration-300"
                    : "object-contain p-3 transition-opacity duration-300 sm:p-4",
                  hoverImage && !hoverFailed && !isMegaDense && "group-hover:opacity-0",
                )}
                onFailed={() => setCoverFailed(true)}
              />
              {hoverImage && !hoverFailed && (
                <CardImage
                  key={hoverImage}
                  src={hoverImage}
                  className={cn(
                    "opacity-0 transition-opacity duration-300 group-hover:opacity-100",
                    cardPresentation.layout === "boutique-photo" || cardPresentation.layout === "studio-large"
                      ? "object-cover"
                      : "object-contain p-4",
                  )}
                  onFailed={() => setHoverFailed(true)}
                />
              )}
            </>
          ) : (
            <span className="flex h-full items-center justify-center bg-[hsl(var(--product-media-background))] text-muted-foreground">
              <ImageOff className="size-8 opacity-50" aria-hidden />
            </span>
          )}
        </button>

        {hasDiscount && (
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 bg-brand-accent px-2 py-1 text-[11px] font-medium text-brand-accent-foreground">
            %{discountPercent} indirim
          </span>
        )}
        {!inStock && (
          <span className="pointer-events-none absolute bottom-3 left-3 z-10 bg-background/95 px-2 py-1 text-[11px] font-medium text-foreground">
            {LABELS.outOfStock}
          </span>
        )}

        <div
          className={cn(
            "absolute z-10 flex gap-2",
            isMegaDense ? "right-2 top-2" : "right-3 top-3 flex-col",
            isSidebarHorizontal && "right-2 top-2",
          )}
        >
          <button
            type="button"
            className="product-card__action"
            onClick={() => {
              if (onToggleFavorite) onToggleFavorite(product);
              else if (demoNav) demoToggleFavorite(product.id);
              else toggle(product.id, isFavorite);
            }}
            aria-label={LABELS.favorites}
            aria-pressed={isFavorite}
          >
            <Heart className={cn("size-4", isFavorite && "fill-current")} />
          </button>
          {!isMegaDense && !isSidebarHorizontal ? (
            <button
              type="button"
              className="product-card__action"
              onClick={() => setDetailOpen(true)}
              aria-label={LABELS.quickView}
            >
              <Search className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1",
          isSidebarHorizontal ? "flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3" : "flex-col",
        )}
      >
      <Link
        href={href}
        title={displayName}
        className={cn(
          "product-card__body flex min-h-0 flex-1 flex-col gap-1 px-0.5",
          !isSidebarHorizontal && "pt-3",
          cardPresentation.layout === "fashion-editorial" && "items-center px-2",
          cardPresentation.layout === "cosmetics-soft" && "px-2",
        )}
      >
        {cardPresentation.showBrandLine && (product.firmaMarkaIsim || product.firmaKategoriIsim) && (
          <p className="truncate text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {[product.firmaMarkaIsim, product.firmaKategoriIsim].filter(Boolean).join(" · ")}
          </p>
        )}
        <span
          className={cn(
            "line-clamp-2 min-h-10 text-sm font-medium leading-5 group-hover:text-primary",
            cardPresentation.layout === "fashion-editorial" && "text-xs uppercase tracking-[0.08em]",
          )}
        >
          {displayName}
        </span>
        {cardPresentation.layout === "tech-spec" && (
          <ul className="space-y-0.5 text-[11px] text-muted-foreground">
            {[product.firmaKategoriIsim, product.renk, product.beden, product.urunKodu]
              .filter((value): value is string => Boolean(value))
              .slice(0, 3)
              .map((value) => (
                <li key={value} className="truncate">{value}</li>
              ))}
            {(product.varyantOzellikleri ?? [])
              .filter((item) => item.ozellikIsim && item.degerIsim)
              .slice(0, 2)
              .map((item) => (
                <li key={`${item.ozellikIsim}-${item.degerIsim}`} className="truncate">
                  {item.ozellikIsim}: {item.degerIsim}
                </li>
              ))}
            <li>{inStock ? "Stokta" : LABELS.outOfStock}</li>
          </ul>
        )}
        {!isMegaDense ? (
          <div className={cn("mt-auto pt-2 flex flex-wrap items-baseline gap-2", cardPresentation.layout === "fashion-editorial" && "justify-center")}>
            {sale != null ? (
              <>
                <span
                  className={cn(
                    "text-[15px] font-semibold tracking-tight",
                    cardPresentation.emphasizePrice && "text-base font-bold text-primary",
                  )}
                >
                  {formatPrice(sale)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">{formatPrice(list!)}</span>
                )}
              </>
            ) : (
              <span className="text-sm text-muted-foreground">Fiyat sorunuz</span>
            )}
          </div>
        ) : null}
      </Link>
      {isMegaDense ? (
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="flex min-w-0 flex-wrap items-baseline gap-2">
            {sale != null ? (
              <>
                <span className="text-base font-bold tracking-tight text-foreground">{formatPrice(sale)}</span>
                {hasDiscount ? (
                  <span className="text-sm text-muted-foreground line-through">{formatPrice(list!)}</span>
                ) : null}
              </>
            ) : (
              <span className="text-sm text-muted-foreground">Fiyat sorunuz</span>
            )}
          </div>
          {inStock ? (
            <button
              type="button"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => (onAddToCart ? onAddToCart(product) : setDetailOpen(true))}
              aria-label={LABELS.addToCart}
            >
              <ShoppingBag className="size-4" aria-hidden />
            </button>
          ) : null}
        </div>
      ) : (isSidebarHorizontal && inStock) ? (
        <button
          type="button"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => (onAddToCart ? onAddToCart(product) : setDetailOpen(true))}
          aria-label={LABELS.addToCart}
        >
          <ShoppingBag className="size-4" aria-hidden />
        </button>
      ) : null}
      </div>

      {detailOpen && <ProductDetailDialog product={product} onClose={() => setDetailOpen(false)} />}
    </article>
  );
}
