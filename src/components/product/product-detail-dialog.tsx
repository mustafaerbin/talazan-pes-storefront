"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ProductQuickView } from "@/components/product/product-quick-view";
import type { FirmaUrunDto } from "@/types/api";

interface ProductDetailDialogProps {
  product: FirmaUrunDto;
  onClose: () => void;
}

export function ProductDetailDialog({ product, onClose }: ProductDetailDialogProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.isim}
        className="relative max-h-[min(94vh,40rem)] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-2xl bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-card sm:rounded-2xl sm:p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <ProductQuickView product={product} onClose={onClose} />
      </div>
    </div>,
    document.body,
  );
}