import type { CartItem } from "@/types/api";

export interface CommerceCartApi {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "adet">, adet?: number) => void;
  removeItem: (urunId: number) => void;
  updateQuantity: (urunId: number, adet: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
}

export function createInMemoryCart(initial: CartItem[] = []): CommerceCartApi {
  let items = [...initial];

  return {
    get items() {
      return items;
    },
    addItem(item, adet = 1) {
      const existing = items.find((i) => i.urunId === item.urunId);
      if (existing) {
        const newAdet = Math.min((existing.adet ?? 0) + adet, item.stokMiktari ?? existing.stokMiktari ?? 999);
        items = items.map((i) => (i.urunId === item.urunId ? { ...i, adet: newAdet } : i));
      } else {
        items = [...items, { ...item, adet }];
      }
    },
    removeItem(urunId) {
      items = items.filter((i) => i.urunId !== urunId);
    },
    updateQuantity(urunId, adet) {
      if (adet <= 0) {
        items = items.filter((i) => i.urunId !== urunId);
        return;
      }
      items = items.map((i) => {
        if (i.urunId !== urunId) return i;
        const max = i.stokMiktari ?? 999;
        return { ...i, adet: Math.min(adet, max) };
      });
    },
    clearCart() {
      items = [];
    },
    getItemCount() {
      return items.reduce((sum, i) => sum + i.adet, 0);
    },
    getSubtotal() {
      return items.reduce((sum, i) => sum + i.birimFiyat * i.adet, 0);
    },
  };
}