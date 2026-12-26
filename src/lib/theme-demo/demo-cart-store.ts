"use client";

import { create } from "zustand";
import type { FirmaUrunDto } from "@/types/api";

type Line = { product: FirmaUrunDto; quantity: number };

type DemoCartState = {
  lines: Line[];
  favorites: number[];
  add: (product: FirmaUrunDto, qty?: number) => void;
  setQty: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  toggleFavorite: (productId: number) => void;
  clear: () => void;
};

export const useDemoCartStore = create<DemoCartState>((set, get) => ({
  lines: [],
  favorites: [],
  add: (product, qty = 1) => {
    const lines = [...get().lines];
    const idx = lines.findIndex((l) => l.product.id === product.id);
    if (idx >= 0) lines[idx]!.quantity += qty;
    else lines.push({ product, quantity: qty });
    set({ lines });
  },
  setQty: (productId, quantity) => {
    set({
      lines: get()
        .lines.map((l) => (l.product.id === productId ? { ...l, quantity: Math.max(1, quantity) } : l))
        .filter((l) => l.quantity > 0),
    });
  },
  remove: (productId) => set({ lines: get().lines.filter((l) => l.product.id !== productId) }),
  toggleFavorite: (productId) => {
    const fav = new Set(get().favorites);
    if (fav.has(productId)) fav.delete(productId);
    else fav.add(productId);
    set({ favorites: [...fav] });
  },
  clear: () => set({ lines: [], favorites: [] }),
}));