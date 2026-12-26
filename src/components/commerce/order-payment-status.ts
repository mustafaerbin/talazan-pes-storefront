import type { StoreSiparisSonucDto } from "@/types/api";

export type OrderPaymentPresentation =
  | "received"
  | "payment-pending"
  | "bank-pending"
  | "cod"
  | "paid"
  | "payment-failed"
  | "payment-expired"
  | "payment-review"
  | "unknown";

const TERMINAL_PAYTR = new Set(["ODENDI", "BASARISIZ", "SURESI_DOLDU", "INCELEME"]);

/**
 * Classify order payment for customer-facing copy.
 * Backend odemeDurum / odendi is authoritative. The PayTR fail URL is not a payment result.
 */
export function classifyOrderPayment(order: StoreSiparisSonucDto, paytrFailUrl = false): OrderPaymentPresentation {
  void paytrFailUrl;
  if (order.odendi || order.odemeDurum === "ODENDI") return "paid";

  const method = order.odemeYontemi;
  const status = order.odemeDurum;

  if (status === "KAPIDA_BEKLIYOR" || method === "KAPIDA_ODEME") return "cod";

  if (method === "PAYTR") {
    if (status === "BASARISIZ") return "payment-failed";
    if (status === "SURESI_DOLDU") return "payment-expired";
    if (status === "INCELEME") return "payment-review";
    if (!status || status === "BEKLEMEDE") return "payment-pending";
    return "unknown";
  }

  if (method === "HAVALE_EFT") return "bank-pending";

  if (!method && !status) return "received";
  if (status === "BEKLEMEDE" && !method) return "received";
  if (status === "ODENDI" && !order.odendi) return "unknown";

  return "received";
}

export function isTerminalPaytrStatus(order: StoreSiparisSonucDto): boolean {
  if (order.odendi) return true;
  return Boolean(order.odemeDurum && TERMINAL_PAYTR.has(order.odemeDurum));
}

export function shouldPollPaytrStatus(order: StoreSiparisSonucDto | null): boolean {
  if (!order || order.odemeYontemi !== "PAYTR") return false;
  return !isTerminalPaytrStatus(order);
}

export type CheckoutPaytrAction =
  | "show-iframe"
  | "keep-pending"
  | "paid"
  | "failed-retry"
  | "expired-retry"
  | "review";

/**
 * Checkout sonrası PayTR yönlendirmesi. Backend odemeDurum otoritedir.
 * İptal/iade edilmiş sipariş yeniden tahsilata açılmaz; yeni deneme yeni checkout ister.
 */
export function checkoutPaytrAction(order: StoreSiparisSonucDto): CheckoutPaytrAction {
  if (order.odendi || order.odemeDurum === "ODENDI") return "paid";
  if (order.odemeDurum === "INCELEME") return "review";
  if (order.odemeDurum === "SURESI_DOLDU") return "expired-retry";
  if (order.odemeDurum === "BASARISIZ" || order.siparisDurum === "IPTAL_EDILDI") return "failed-retry";
  if (order.paytrIframeUrl) return "show-iframe";
  return "keep-pending";
}

export type ConfirmationCartDecision =
  | "clear-paid"
  | "keep-pending"
  | "keep-retry"
  | "keep-review"
  | "keep-uncertain"
  | "clear-offline";

/**
 * Onay sayfası sepet/anahtar kararı. PayTR fail URL kanıt değildir.
 * Havale/EFT ve kapıda ödeme sipariş oluşunca mevcut temizleme davranışını korur.
 */
export function confirmationCartDecision(
  order: StoreSiparisSonucDto | null,
  backendReachable: boolean,
): ConfirmationCartDecision {
  if (!order || !backendReachable) return "keep-uncertain";
  if (order.odemeYontemi === "HAVALE_EFT" || order.odemeYontemi === "KAPIDA_ODEME") {
    return "clear-offline";
  }
  if (order.odemeYontemi !== "PAYTR") return "keep-uncertain";
  const action = checkoutPaytrAction(order);
  if (action === "paid") return "clear-paid";
  if (action === "failed-retry" || action === "expired-retry") return "keep-retry";
  if (action === "review") return "keep-review";
  if (action === "keep-pending" || action === "show-iframe") return "keep-pending";
  return "keep-uncertain";
}
