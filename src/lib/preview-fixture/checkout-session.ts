import {
  CHECKOUT_CART_SNAPSHOT_KEY,
  CHECKOUT_GUEST_KEY,
  CHECKOUT_IDEMPOTENCY_KEY,
  CHECKOUT_RESULT_KEY,
} from "@/config/constants";
import type { PreviewFixtureValue } from "@/lib/preview-fixture/preview-fixture-context";

export function previewSessionGet(preview: PreviewFixtureValue | null, key: string): string | null {
  if (preview) return preview.session.get(key) ?? null;
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(key);
}

export function previewSessionSet(preview: PreviewFixtureValue | null, key: string, value: string) {
  if (preview) {
    preview.session.set(key, value);
    return;
  }
  if (typeof window !== "undefined") sessionStorage.setItem(key, value);
}

export function previewSessionRemove(preview: PreviewFixtureValue | null, key: string) {
  if (preview) {
    preview.session.delete(key);
    return;
  }
  if (typeof window !== "undefined") sessionStorage.removeItem(key);
}

export { CHECKOUT_CART_SNAPSHOT_KEY, CHECKOUT_GUEST_KEY, CHECKOUT_IDEMPOTENCY_KEY, CHECKOUT_RESULT_KEY };