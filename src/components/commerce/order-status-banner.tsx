import type { StoreSiparisSonucDto } from "@/types/api";
import { cn } from "@/lib/utils";
import { classifyOrderPayment, type OrderPaymentPresentation } from "@/components/commerce/order-payment-status";

const COPY: Record<OrderPaymentPresentation, { title: string; tone: "default" | "success" | "warning" | "danger" }> = {
  received: { title: "Siparişiniz alındı", tone: "default" },
  "payment-pending": { title: "Kart ödemesi bekleniyor", tone: "warning" },
  "bank-pending": { title: "Havale ödemesi bekleniyor", tone: "warning" },
  cod: { title: "Kapıda ödeme — teslimatta tahsil", tone: "default" },
  paid: { title: "Ödemeniz onaylandı", tone: "success" },
  "payment-failed": { title: "Ödeme tamamlanamadı", tone: "danger" },
  "payment-expired": { title: "Ödeme süresi doldu", tone: "danger" },
  "payment-review": { title: "Ödeme sonucu inceleniyor", tone: "warning" },
  unknown: { title: "Ödeme durumu doğrulanıyor", tone: "warning" },
};

export function OrderStatusBanner({
  order,
  paytrFail,
}: {
  order: StoreSiparisSonucDto;
  paytrFail: boolean;
}) {
  const kind = classifyOrderPayment(order, paytrFail);
  const { title, tone } = COPY[kind];
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border px-4 py-3 text-sm font-semibold",
        tone === "success" && "border-primary/30 bg-primary/10 text-foreground",
        tone === "warning" && "border-accent/30 bg-accent/10 text-foreground",
        tone === "danger" && "border-destructive/40 bg-destructive/10 text-destructive",
        tone === "default" && "border-border bg-muted text-foreground",
      )}
      role="status"
    >
      {title}
      {kind === "bank-pending" && (
        <p className="mt-1 text-xs font-normal text-muted-foreground">
          Havale talimatları mağaza tarafından iletilir. Ödeme onayından önce sipariş ödenmiş sayılmaz.
        </p>
      )}
    </div>
  );
}
