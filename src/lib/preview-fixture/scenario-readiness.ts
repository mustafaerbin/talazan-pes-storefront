/** Deterministic harness markers — set only when UI scenario is intentionally ready. */
export const PREVIEW_READY_ATTR = "data-preview-ready";
export const PREVIEW_READY_VALUE = "true";
export const COMMERCE_READY_ATTR = "data-commerce-ready";

export type CommerceReadyScenario =
  | "cart"
  | "checkout-gate"
  | "checkout-delivery"
  | "checkout-payment"
  | "order-confirmation";