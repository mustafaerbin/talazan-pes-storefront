import type { PreviewFixtureValue } from "@/lib/preview-fixture/preview-fixture-context";
import {
  CHECKOUT_CART_SNAPSHOT_KEY,
  CHECKOUT_GUEST_KEY,
  CHECKOUT_IDEMPOTENCY_KEY,
  previewSessionGet,
  previewSessionRemove,
  previewSessionSet,
} from "@/lib/preview-fixture/checkout-session";
import type { CartItem } from "@/types/api";
import type { ConfirmationCartDecision } from "@/components/commerce/order-payment-status";
import {
  remainingCartAfterCheckout,
  type CheckoutCartSnapshot,
} from "@/modules/checkout/checkout-cart-snapshot";

export type { CheckoutCartSnapshot };
export { remainingCartAfterCheckout };

export function saveCheckoutCartSnapshot(
  preview: PreviewFixtureValue | null,
  snapshot: CheckoutCartSnapshot,
) {
  previewSessionSet(preview, CHECKOUT_CART_SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export function readCheckoutCartSnapshot(
  preview: PreviewFixtureValue | null,
): CheckoutCartSnapshot | null {
  const raw = previewSessionGet(preview, CHECKOUT_CART_SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CheckoutCartSnapshot;
  } catch {
    return null;
  }
}

export function bindCheckoutCartSnapshot(
  preview: PreviewFixtureValue | null,
  siparisNo: string | undefined,
) {
  const snapshot = readCheckoutCartSnapshot(preview);
  if (!snapshot || !siparisNo) return;
  saveCheckoutCartSnapshot(preview, { ...snapshot, siparisNo });
}

export function applyConfirmationCartDecision(args: {
  preview: PreviewFixtureValue | null;
  decision: ConfirmationCartDecision;
  siparisNo?: string;
  currentItems: CartItem[];
  replaceCart: (items: CartItem[]) => void;
}) {
  const { preview, decision, siparisNo, currentItems, replaceCart } = args;
  if (decision === "keep-pending" || decision === "keep-review" || decision === "keep-uncertain") {
    return;
  }
  const snapshot = readCheckoutCartSnapshot(preview);
  if (!snapshot || !siparisNo || snapshot.siparisNo !== siparisNo) {
    return;
  }
  if (decision === "keep-retry") {
    previewSessionRemove(preview, CHECKOUT_IDEMPOTENCY_KEY);
    return;
  }
  const remaining = remainingCartAfterCheckout(currentItems, snapshot, siparisNo);
  if (remaining) {
    replaceCart(remaining);
  }
  previewSessionRemove(preview, CHECKOUT_IDEMPOTENCY_KEY);
  previewSessionRemove(preview, CHECKOUT_GUEST_KEY);
  previewSessionRemove(preview, CHECKOUT_CART_SNAPSHOT_KEY);
}
