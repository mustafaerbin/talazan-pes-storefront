"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { LABELS, ROUTES } from "@/config/constants";
import { useCommerceCart } from "@/hooks/use-commerce-cart";
import { usePreviewFixture } from "@/lib/preview-fixture/preview-fixture-context";
import { COMMERCE_READY_ATTR } from "@/lib/preview-fixture/scenario-readiness";
import { useCartStore } from "@/hooks/use-cart-store";
import { useFirmaId } from "@/hooks/use-firma-id";
import { storeService } from "@/services/store.service";
import { shippingAmount, shippingMessage, shippingPolicyText } from "@/lib/shipping";
import { formatPrice } from "@/lib/utils";

export function CartView() {
  const preview = usePreviewFixture();
  const { items, updateQuantity, removeItem, getSubtotal, clearCart } = useCommerceCart();
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    if (preview) {
      setStorageReady(true);
      return;
    }
    const finish = useCartStore.persist.onFinishHydration(() => setStorageReady(true));
    if (useCartStore.persist.hasHydrated()) setStorageReady(true);
    return finish;
  }, [preview]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => {
      document.documentElement.classList.toggle(
        "layout-has-mobile-bottom-cta",
        mq.matches && items.length > 0,
      );
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      document.documentElement.classList.remove("layout-has-mobile-bottom-cta");
    };
  }, [items.length]);

  const subtotal = getSubtotal();
  const firmaId = useFirmaId();
  const { data: config } = useQuery({
    queryKey: ["store-config", firmaId],
    queryFn: () => storeService.getConfig(firmaId),
  });
  const shipping = config ? shippingAmount(subtotal, config.ucretsizKargoLimiti, config.kargoUcreti) : null;
  const total = shipping == null ? null : subtotal + shipping;
  const threshold = config?.ucretsizKargoLimiti ?? 0;
  const belowFreeShipping = threshold > 0 && subtotal < threshold;

  if (!storageReady) {
    return (
      <div className="py-16 text-center text-sm text-muted-foreground" aria-live="polite">
        {LABELS.loading}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className="py-16 text-center"
        {...(preview || storageReady ? { [COMMERCE_READY_ATTR]: "cart-empty" } : {})}
      >
        <h1 className="text-2xl font-bold">{LABELS.cart}</h1>
        <p className="mt-4 text-muted-foreground">{LABELS.emptyCart}</p>
        <Button className="mt-6" asChild>
          <Link href={ROUTES.home}>{LABELS.continueShopping}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div
      className="grid min-w-0 gap-8 overflow-x-hidden lg:grid-cols-[1fr_360px]"
      {...(preview || storageReady ? { [COMMERCE_READY_ATTR]: "cart" } : {})}
    >
      <div className="min-w-0 space-y-4">
        <h1 className="text-2xl font-bold sm:text-3xl">{LABELS.cart}</h1>
        {items.map((item) => (
          <Card key={item.urunId} className="overflow-hidden">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:gap-4">
              <div className="product-media-surface relative mx-auto size-24 shrink-0 overflow-hidden rounded-lg sm:mx-0">
                {item.resim ? (
                  <Image src={item.resim} alt={item.isim} fill className="object-cover" />
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={ROUTES.product(item.slug ?? String(item.urunId))}
                    className="line-clamp-2 font-medium hover:text-primary"
                  >
                    {item.isim}
                  </Link>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">{formatPrice(item.birimFiyat)}</p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center rounded-md border border-border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 shrink-0"
                      onClick={() => updateQuantity(item.urunId, item.adet - 1)}
                      aria-label="Azalt"
                    >
                      <Minus className="size-4" />
                    </Button>
                    <span className="w-10 text-center text-sm tabular-nums">{item.adet}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 shrink-0"
                      onClick={() => updateQuantity(item.urunId, item.adet + 1)}
                      aria-label="Artır"
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tabular-nums sm:hidden">
                      {formatPrice(item.birimFiyat * item.adet)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 shrink-0"
                      onClick={() => removeItem(item.urunId)}
                      aria-label="Ürünü kaldır"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
              <div className="hidden shrink-0 font-semibold tabular-nums sm:block">{formatPrice(item.birimFiyat * item.adet)}</div>
            </CardContent>
          </Card>
        ))}
        <Button variant="outline" onClick={clearCart} className="hidden sm:inline-flex">
          Sepeti Temizle
        </Button>
      </div>

      <Card className="h-fit min-w-0 max-lg:hidden lg:sticky lg:top-24">
        <CardContent className="space-y-4 p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <h2 className="text-lg font-semibold">Sipariş Özeti</h2>
          <div className="flex justify-between text-sm">
            <span>{LABELS.subtotal}</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>{LABELS.shipping}</span>
            <span>
              {shipping == null
                ? "Hesaplanıyor"
                : belowFreeShipping
                  ? shippingMessage(subtotal, threshold, config?.kargoUcreti)
                  : shipping === 0
                    ? LABELS.freeShipping
                    : formatPrice(shipping)}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {shippingPolicyText(config?.ucretsizKargoLimiti, config?.kargoUcreti)}
          </p>
          <Separator />
          <div className="flex justify-between text-lg font-semibold">
            <span>{LABELS.total}</span>
            <span>{total == null ? "—" : formatPrice(total)}</span>
          </div>
          <Button className="w-full" size="lg" asChild>
            <Link href={ROUTES.checkout}>{LABELS.proceedToCheckout}</Link>
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <Link href={ROUTES.home}>{LABELS.continueShopping}</Link>
          </Button>
        </CardContent>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card p-3 shadow-card sm:hidden">
        <div className="flex items-center justify-between gap-3 pb-1">
          <span className="text-sm text-muted-foreground">{LABELS.total}</span>
          <span className="text-lg font-semibold tabular-nums">{total == null ? formatPrice(subtotal) : formatPrice(total)}</span>
        </div>
        <Button className="h-12 w-full" size="lg" asChild>
          <Link href={ROUTES.checkout}>{LABELS.proceedToCheckout}</Link>
        </Button>
      </div>
    </div>
  );
}
