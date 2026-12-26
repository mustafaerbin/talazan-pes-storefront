import type { CartItem } from "../../types/api";

export type CheckoutCartSnapshot = {
  siparisNo?: string;
  istemAnahtari: string;
  items: Array<{ urunId: number; adet: number }>;
};

export function remainingCartAfterCheckout(
  current: CartItem[],
  snapshot: CheckoutCartSnapshot | null,
  siparisNo: string | undefined,
): CartItem[] | null {
  if (!snapshot || !siparisNo || snapshot.siparisNo !== siparisNo) {
    return null;
  }
  const reserved = new Map(snapshot.items.map((item) => [item.urunId, item.adet]));
  const next: CartItem[] = [];
  for (const item of current) {
    const used = reserved.get(item.urunId) ?? 0;
    const left = (item.adet ?? 0) - used;
    if (left > 0) next.push({ ...item, adet: left });
  }
  return next;
}
