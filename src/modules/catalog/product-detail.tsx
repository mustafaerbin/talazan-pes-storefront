"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { LABELS, ROUTES } from "@/config/constants";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useCartStore } from "@/hooks/use-cart-store";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useFavoriteToggle } from "@/hooks/use-favorites";
import { useSidePanelStore } from "@/hooks/use-side-panel-store";
import { useFirmaId } from "@/hooks/use-firma-id";
import { accountService } from "@/services/account.service";
import { storeService } from "@/services/store.service";
import { htmlToPlainText } from "@/lib/plain-text";
import { isFreeShipping, shippingMessage } from "@/lib/shipping";
import { attrMap, buildVariantGroups, findVariantForSelection } from "@/lib/product-variants";
import { cn, formatPrice } from "@/lib/utils";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import type { FirmaUrunDto } from "@/types/api";
import { toast } from "sonner";
import { ProductReviewsSection } from "./product-reviews-section";
import { ProductQuestionsSection } from "./product-questions-section";
import { useThemePresentation } from "@/themes/provider";

interface ProductDetailViewProps {
  product: FirmaUrunDto;
  related?: FirmaUrunDto[];
  embedded?: boolean;
  onDemoAddToCart?: (product: FirmaUrunDto, quantity: number) => void;
  onDemoToggleFavorite?: () => void;
  demoIsFavorite?: boolean;
  demoProductHref?: (slug: string) => string;
  demoRelatedHref?: (slug: string) => string;
}

type DetailTab = "description" | "specs" | "reviews" | "questions";

function discountPercent(list?: number, sale?: number): number {
  if (list == null || sale == null || list <= sale || list <= 0) return 0;
  return Math.round(((list - sale) / list) * 100);
}

function sanitizeProductHtml(html: string): string {
  return html
    .replace(/&nbsp;/gi, " ")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<(object|embed|link|meta)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function buildSpecRows(product: FirmaUrunDto): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  if (product.firmaMarkaIsim) rows.push({ label: "Marka", value: product.firmaMarkaIsim });
  if (product.stokKodu) rows.push({ label: LABELS.sku, value: product.stokKodu });
  else if (product.urunKodu) rows.push({ label: "Ürün Kodu", value: product.urunKodu });
  if (product.barkodNo) rows.push({ label: "Barkod", value: product.barkodNo });
  if (product.firmaKategoriIsim) rows.push({ label: LABELS.category, value: product.firmaKategoriIsim });
  for (const item of product.varyantOzellikleri ?? []) {
    if (item.ozellikIsim && item.degerIsim) {
      rows.push({ label: item.ozellikIsim, value: item.degerIsim });
    }
  }
  return rows;
}

function RatingLink({
  average,
  count,
  onClick,
}: {
  average: number;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex flex-wrap items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
    >
      <span className="inline-flex items-center gap-0.5 text-primary">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "size-4",
              star <= Math.round(average) ? "fill-primary" : "fill-muted/30 text-muted-foreground/40",
            )}
          />
        ))}
      </span>
      <span className="font-semibold text-foreground">{average.toFixed(1)}</span>
      <span>({count} değerlendirme)</span>
    </button>
  );
}

export function ProductDetailView({
  product,
  related = [],
  embedded = false,
  onDemoAddToCart,
  onDemoToggleFavorite,
  demoIsFavorite,
  demoRelatedHref,
}: ProductDetailViewProps) {
  const isDemoCatalog = Boolean(onDemoAddToCart);
  const { pdp: pdpLayoutConfig, productCard } = useThemePresentation();
  const pdpLayout = pdpLayoutConfig.layout;
  const relatedUsesCompactCards = productCard.layout === "sidebar-compact";
  const router = useRouter();
  const [current, setCurrent] = useState(product);
  const images = useMemo(() => {
    const list = (current.resimler?.filter(Boolean) ?? []).length
      ? current.resimler!.filter(Boolean)
      : current.resim
        ? [current.resim]
        : [];
    return list;
  }, [current.resim, current.resimler]);

  const specRows = useMemo(() => buildSpecRows(current), [current]);

  const [imageIndex, setImageIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>("description");
  const tabListRef = useRef<HTMLDivElement>(null);
  const zoomCloseRef = useRef<HTMLButtonElement>(null);
  const galleryTouchStartX = useRef<number | null>(null);
  const addItem = useCartStore((s) => s.addItem);

  const { addPayload, addProduct } = useAddToCart();
  const firmaId = useFirmaId();
  const demoNav = useThemeDemoNavigation();
  const allowStoreApi = !!firmaId && firmaId > 0 && !embedded && !demoNav;
  const user = useAuthStore((s) => s.user);
  const { toggle } = useFavoriteToggle();
  const openFavorites = useSidePanelStore((s) => s.openFavorites);
  const { data: favoriteIds = [] } = useQuery({
    queryKey: ["favorites"],
    queryFn: accountService.getFavorites,
    enabled: !!user,
  });
  const { data: storeConfig } = useQuery({
    queryKey: ["store-config", firmaId],
    queryFn: () => storeService.getConfig(firmaId),
    enabled: allowStoreApi,
  });
  useEffect(() => {
    if (embedded) return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => {
      document.documentElement.classList.toggle("layout-has-mobile-sticky-purchase", mq.matches);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      document.documentElement.classList.remove("layout-has-mobile-sticky-purchase");
    };
  }, [embedded]);

  const { data: variants = [] } = useQuery({
    queryKey: ["product-variants", firmaId, product.id],
    queryFn: () => storeService.getProductVariants(firmaId, product.id),
    enabled: allowStoreApi && !isDemoCatalog && !!product.id,
  });
  const { data: reviewSummary } = useQuery({
    queryKey: ["product-reviews", firmaId, current.id],
    queryFn: () => storeService.getProductReviews(firmaId, current.id),
    enabled: allowStoreApi && !isDemoCatalog && !!current.id,
  });
  const reviewCount = reviewSummary?.yorumSayisi ?? current.yorumSayisi ?? 0;
  const reviewAverage = reviewSummary?.ortalamaPuan ?? current.ortalamaPuan ?? 0;

  useEffect(() => {
    setCurrent((prev) => (prev.id === product.id ? product : prev));
  }, [product]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash === "#degerlendirmeler") {
      setActiveTab("reviews");
    }
  }, [current.id]);

  useEffect(() => {
    if (!zoomed) return;
    zoomCloseRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomed(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed]);

  const allVariants = useMemo(() => {
    if (variants.length === 0) return [];
    return variants.some((variant) => variant.id === current.id) ? variants : [current, ...variants];
  }, [variants, current]);
  const variantGroups = useMemo(() => buildVariantGroups(allVariants), [allVariants]);
  const selectedAttrs = useMemo(() => attrMap(current), [current]);

  const selectVariant = (key: string, value: string) => {
    const next = findVariantForSelection(allVariants, selectedAttrs, key, value);
    if (!next || next.id === current.id) return;
    setCurrent(next);
    setImageIndex(0);
    setQuantity(1);
    if (!embedded) {
      const slug = next.slug ?? String(next.id);
      router.replace(`${ROUTES.product(slug)}${window.location.search}`, { scroll: false });
    }
  };

  const stock = current.stokMiktari ?? 0;
  const inStock = stock > 0;
  const sale = current.satisTutari ?? 0;
  const list = current.listeTutari;
  const percent = discountPercent(list, sale);
  const hasDiscount = percent > 0;
  const activeImage = images[imageIndex] ?? images[0];
  const isFavorite = isDemoCatalog ? Boolean(demoIsFavorite) : favoriteIds.includes(current.id);
  const description = current.aciklama?.trim();
  const sku = current.stokKodu ?? current.urunKodu;
  const shippingNote = shippingMessage(sale, storeConfig?.ucretsizKargoLimiti, storeConfig?.kargoUcreti);
  const productHasFreeShipping = isFreeShipping(
    sale,
    storeConfig?.ucretsizKargoLimiti,
    storeConfig?.kargoUcreti,
  );

  const showPrev = () => setImageIndex((i) => (i - 1 + images.length) % images.length);
  const showNext = () => setImageIndex((i) => (i + 1) % images.length);

  const scrollToReviews = () => {
    setActiveTab("reviews");
    requestAnimationFrame(() => {
      document.getElementById("urun-detay-sekmeler")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const cartPayload = () => ({
    urunId: current.id,
    isim: current.isim,
    slug: current.slug,
    resim: activeImage ?? current.resim,
    birimFiyat: sale,
    stokMiktari: current.stokMiktari,
    listeTutari: current.listeTutari,
    renk: current.renk,
    beden: current.beden,
  });

  const handleAddToCart = async () => {
    if (!inStock) return;
    setAdding(true);
    try {
      if (isDemoCatalog && onDemoAddToCart) {
        onDemoAddToCart(current, quantity);
        toast.success("Örnek sepete eklendi");
        return;
      }
      addPayload(cartPayload(), quantity);
    } finally {
      window.setTimeout(() => setAdding(false), 400);
    }
  };

  const handleBuyNow = async () => {
    if (!inStock || embedded) return;
    if (isDemoCatalog && onDemoAddToCart) {
      onDemoAddToCart(current, quantity);
      router.push(ROUTES.checkout);
      return;
    }
    setAdding(true);
    try {
      addItem(cartPayload(), quantity);
      router.push(ROUTES.checkout);
    } finally {
      window.setTimeout(() => setAdding(false), 400);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: current.isim, url });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Bağlantı kopyalandı");
  };

  const tabs: { id: DetailTab; label: string; show: boolean }[] = [
    { id: "description", label: "Ürün Açıklaması", show: Boolean(description) },
    { id: "specs", label: "Ürün Özellikleri", show: specRows.length > 0 },
    { id: "reviews", label: "Değerlendirmeler", show: !isDemoCatalog },
    { id: "questions", label: "Sorular", show: !isDemoCatalog },
  ].filter((t): t is { id: DetailTab; label: string; show: boolean } => t.show);

  const defaultTab = tabs[0]?.id ?? "reviews";
  const currentTab = tabs.some((t) => t.id === activeTab) ? activeTab : defaultTab;

  useEffect(() => {
    const root = tabListRef.current;
    if (!root) return;
    const active = root.querySelector<HTMLElement>(`[data-tab-id="${currentTab}"]`);
    active?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }, [currentTab]);

  const stockLabel = !inStock ? "Tükendi" : "Stokta";

  const addToCartButton = (
    <Button
      type="button"
      size="lg"
      className="h-12 w-full"
      data-product-purchase-cta
      disabled={!inStock || adding}
      onClick={handleAddToCart}
    >
      {adding ? LABELS.loading : inStock ? LABELS.addToCart : "Tükendi"}
    </Button>
  );

  return (
    <div
      className={cn(
        "min-w-0 max-w-full space-y-10",
        embedded ? "pb-4" : "pb-24 md:pb-10",
      )}
    >
      {!embedded && (
        <Breadcrumbs
          items={[
            ...(current.firmaKategoriIsim
              ? [{ label: current.firmaKategoriIsim, href: ROUTES.search }]
              : []),
            { label: current.isim },
          ]}
        />
      )}

      <div
        className={cn(
          "grid min-w-0 max-w-full items-stretch gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-5",
          pdpLayout === "studio-gallery" && "gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-16",
          pdpLayout === "mega-efficient" && "gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
          pdpLayout === "boutique-elegant" && "gap-8 lg:gap-12",
          pdpLayout === "tech-structured" && "rounded-xl border border-border bg-card p-3 lg:p-5",
          pdpLayout === "sidebar-shell" && "lg:gap-8",
        )}
      >
        <div className="flex min-w-0 max-w-full flex-col gap-3 sm:flex-row">
          {images.length > 1 && (
            <div
              className="order-2 flex w-full max-w-full gap-2 overflow-x-auto overscroll-x-contain scrollbar-hide sm:order-1 sm:max-h-[640px] sm:w-[72px] sm:max-w-[72px] sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:overflow-x-hidden"
              role="tablist"
              aria-label="Ürün görselleri"
            >
              {images.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  role="tab"
                  id={`pdp-thumb-${index}`}
                  aria-selected={index === imageIndex}
                  aria-controls="pdp-main-image"
                  onClick={() => setImageIndex(index)}
                  className={cn(
                    "product-media-surface relative aspect-square w-16 shrink-0 overflow-hidden border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:aspect-[3/4] sm:w-full",
                    index === imageIndex
                      ? "border-primary ring-1 ring-primary"
                      : "border-border hover:border-primary/40",
                  )}
                  aria-label={`Görsel ${index + 1} / ${images.length}${index === imageIndex ? " (seçili)" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-contain p-1" aria-hidden />
                </button>
              ))}
            </div>
          )}

          <div
            id="pdp-main-image"
            role="tabpanel"
            aria-label={activeImage ? `Seçili ürün görseli: ${current.isim}` : undefined}
            className={cn(
              "product-media-surface relative order-1 min-h-[280px] w-full min-w-0 max-w-full flex-1 overflow-hidden touch-pan-y sm:order-2 sm:min-h-full",
              activeImage && "group",
            )}
            onTouchStart={(event) => {
              galleryTouchStartX.current = event.changedTouches[0]?.clientX ?? null;
            }}
            onTouchEnd={(event) => {
              if (images.length <= 1) return;
              const start = galleryTouchStartX.current;
              const end = event.changedTouches[0]?.clientX;
              galleryTouchStartX.current = null;
              if (start == null || end == null) return;
              const delta = end - start;
              if (Math.abs(delta) < 48) return;
              if (delta < 0) showNext();
              else showPrev();
            }}
          >
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage}
                alt={current.isim}
                className="mx-auto h-full max-h-[min(720px,70vh)] w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="product-media-surface flex h-[420px] items-center justify-center text-muted-foreground">
                <ShoppingBag className="size-16 opacity-40" aria-hidden />
              </div>
            )}

            {activeImage && (
              <button
                type="button"
                onClick={() => setZoomed(true)}
                className="product-card__action absolute right-4 top-4"
                aria-label="Büyüt"
              >
                <Search className="size-4" />
              </button>
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPrev}
                  className="product-card__action absolute left-3 top-1/2 -translate-y-1/2"
                  aria-label="Önceki görsel"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  className="product-card__action absolute right-3 top-1/2 -translate-y-1/2"
                  aria-label="Sonraki görsel"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}

            {hasDiscount && (
              <span className="absolute bottom-4 left-4 bg-brand-accent px-2 py-1 text-[11px] font-medium text-brand-accent-foreground">
                %{percent} indirim
              </span>
            )}
          </div>
        </div>

        {/* Satın alma */}
        <section className="flex h-full min-h-0 min-w-0 max-w-full">
          <div className="flex h-full w-full min-w-0 flex-col md:pt-2">
            {current.firmaMarkaIsim && (
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                {current.firmaMarkaIsim}
              </p>
            )}

            <h1 className="mt-2 break-words text-xl font-semibold leading-snug tracking-tight [overflow-wrap:anywhere] md:text-2xl">
              {current.isim}
            </h1>

            {reviewCount > 0 && (
              <div className="mt-3">
                <RatingLink average={reviewAverage} count={reviewCount} onClick={scrollToReviews} />
              </div>
            )}

            {sku && (
              <p className="mt-2 text-sm text-muted-foreground">
                Ürün kodu: {sku}
              </p>
            )}
            {description && (
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {htmlToPlainText(description)}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <p className="text-2xl font-semibold tracking-tight" data-product-price>
                {formatPrice(sale)}
              </p>
              {hasDiscount && list != null && (
                <p className="text-base text-muted-foreground line-through">{formatPrice(list)}</p>
              )}
            </div>

            {variantGroups.length > 0 && (
              <div className="mt-6 space-y-4">
                {variantGroups.map((group) => (
                  <div key={group.key}>
                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      {group.label}
                      {group.key !== "id" && selectedAttrs[group.key] ? (
                        <span className="ml-2 font-medium normal-case tracking-normal text-foreground">
                          {selectedAttrs[group.key]}
                        </span>
                      ) : null}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {group.values.map((value) => {
                        const sample = group.key === "id"
                          ? allVariants.find((variant) => String(variant.id) === value)
                          : allVariants.find((variant) => attrMap(variant)[group.key] === value);
                        const selected = group.key === "id"
                          ? String(current.id) === value
                          : selectedAttrs[group.key] === value;
                        const sampleStock = sample?.stokMiktari ?? 0;
                        const unavailable = sampleStock <= 0;
                        const label = group.key === "id"
                          ? sample?.varyantBilgisi || sample?.isim || value
                          : value;
                        return (
                          <button
                            key={value}
                            type="button"
                            disabled={unavailable}
                            aria-disabled={unavailable}
                            onClick={() => {
                              if (unavailable) return;
                              selectVariant(group.key, value);
                            }}
                            className={cn(
                              "inline-flex items-center gap-2 border px-3 py-1.5 text-sm transition-colors",
                              selected
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-background text-foreground hover:border-foreground",
                              unavailable && "cursor-not-allowed opacity-45 line-through decoration-muted-foreground",
                            )}
                          >
                            {sample?.resim ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={sample.resim} alt="" className="size-6 rounded-full object-cover" />
                            ) : null}
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p
              className={cn(
                "mt-6 inline-flex items-center gap-2 text-sm font-medium",
                inStock ? "text-success" : "text-destructive",
              )}
            >
              {inStock ? <Check className="size-4" /> : <X className="size-4" />}
              {stockLabel}
            </p>

            <div className="mt-6 border-t border-border pt-5 text-sm text-muted-foreground">
              <p>{productHasFreeShipping ? LABELS.freeShipping : shippingNote}</p>
            </div>

            <div className={cn("mt-5 items-stretch gap-3", embedded ? "flex flex-col" : "hidden sm:flex sm:flex-col")}>
              <div className="flex gap-3">
                <div className="flex h-12 shrink-0 items-center rounded-[var(--radius-btn)] border border-border bg-background px-1">
                  <button
                    type="button"
                    className="flex size-10 items-center justify-center rounded-lg hover:bg-secondary"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Azalt"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <button
                    type="button"
                    className="flex size-10 items-center justify-center rounded-lg hover:bg-secondary"
                    onClick={() => setQuantity((q) => Math.min(q + 1, Math.max(stock || 99, 1)))}
                    aria-label="Artır"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
                <div className="min-w-0 flex-1">{addToCartButton}</div>
              </div>
              {!embedded ? (
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  className="h-12 w-full"
                  disabled={!inStock || adding}
                  onClick={handleBuyNow}
                >
                  {LABELS.buyNow}
                </Button>
              ) : null}
            </div>

            <div className="mt-5 hidden gap-6 sm:flex">
              <button
                type="button"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                onClick={() =>
                  isDemoCatalog
                    ? onDemoToggleFavorite?.()
                    : isFavorite
                      ? openFavorites()
                      : toggle(current.id, false)
                }
              >
                <Heart className={cn("size-4", isFavorite && "fill-foreground")} />
                Favorilere ekle
              </button>
              <button type="button" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" onClick={handleShare}>
                <Share2 className="size-4" />
                Paylaş
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Sekmeler */}
      <section id="urun-detay-sekmeler" className="min-w-0 max-w-full scroll-mt-24">
        <div className="border-t border-border">
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Ürün detay sekmeleri"
            className="flex w-full max-w-full gap-1 overflow-x-auto overscroll-x-contain border-b border-border/70 px-1 scrollbar-hide sm:px-4"
          >
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={currentTab === tab.id}
                data-tab-id={tab.id}
                onClick={() => setActiveTab(tab.id)}
                onFocus={(event) => {
                  event.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" });
                }}
                className={cn(
                  "shrink-0 border-b-2 px-3 py-3 text-sm font-semibold transition-colors sm:px-4 sm:py-4",
                  currentTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 md:p-8">
            {currentTab === "description" && description && (
              <div
                className="product-description mx-auto max-w-3xl"
                dangerouslySetInnerHTML={{ __html: sanitizeProductHtml(description) }}
              />
            )}

            {currentTab === "specs" && (
              <dl className="grid max-w-3xl gap-3 sm:grid-cols-2">
                {specRows.map((row) => (
                  <div
                    key={`${row.label}-${row.value}`}
                    className="grid grid-cols-1 gap-1 rounded-xl border border-border/60 bg-secondary/20 px-4 py-3 sm:grid-cols-[140px_1fr] sm:gap-4"
                  >
                    <dt className="text-sm font-medium text-muted-foreground">{row.label}</dt>
                    <dd className="text-sm font-semibold text-foreground">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {currentTab === "reviews" && (
              <div id="degerlendirmeler">
                <ProductReviewsSection productId={current.id} />
              </div>
            )}

            {currentTab === "questions" && (
              <ProductQuestionsSection productId={current.id} productName={current.isim} />
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (!embedded || isDemoCatalog) && (
        <section className="min-w-0 max-w-full space-y-6">
          <h2 className="text-xl font-semibold tracking-tight">Benzer ürünler</h2>
          <div
            className={cn(
              "theme-related-products grid min-w-0 max-w-full gap-3",
              relatedUsesCompactCards
                ? "grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 [&_.product-card]:min-w-0"
                : "grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6",
            )}
          >
            {related.slice(0, 4).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAddToCart={isDemoCatalog && onDemoAddToCart ? (item) => onDemoAddToCart(item, 1) : addProduct}
                productHrefOverride={
                  demoRelatedHref ? demoRelatedHref(p.slug ?? String(p.id)) : undefined
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* Mobil sticky CTA */}
      {!embedded && (
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:hidden" data-mobile-sticky-purchase>
        <div className="mx-auto flex w-full max-w-full items-center gap-2 px-1">
          <div className="min-w-0 shrink basis-[38%]">
            <p className="truncate text-xs text-muted-foreground">{formatPrice(sale)}</p>
            <div className="flex h-10 items-center rounded-[var(--radius-btn)] border border-border px-1">
              <button
                type="button"
                className="flex size-8 items-center justify-center"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Azalt"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                className="flex size-8 items-center justify-center"
                onClick={() => setQuantity((q) => Math.min(q + 1, Math.max(stock || 99, 1)))}
                aria-label="Artır"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
          <div className="min-w-0 flex-1">{addToCartButton}</div>
        </div>
      </div>
      )}

      {zoomed && activeImage && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-6"
          onClick={() => setZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${current.isim} — büyük görsel`}
        >
          <button
            ref={zoomCloseRef}
            type="button"
            className="absolute right-5 top-5 flex size-10 items-center justify-center rounded-full bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Kapat"
            onClick={() => setZoomed(false)}
          >
            <X className="size-5" />
          </button>
          <div
            className="product-media-surface max-h-[90vh] max-w-[min(96vw,1200px)] rounded-2xl p-3 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeImage} alt={current.isim} className="max-h-[84vh] w-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
