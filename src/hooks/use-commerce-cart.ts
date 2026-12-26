"use client";

import { usePreviewFixture } from "@/lib/preview-fixture/preview-fixture-context";
import { useCartStore } from "@/hooks/use-cart-store";

/** Production cart or isolated preview fixture cart. */
export function useCommerceCart() {
  const preview = usePreviewFixture();
  const store = useCartStore();
  void preview?.cartRevision;
  if (preview) return preview.cart;
  return store;
}