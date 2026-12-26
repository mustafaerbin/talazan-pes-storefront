import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "warning" | "danger";

const toneClass: Record<Tone, string> = {
  neutral: "border-border bg-muted text-foreground",
  success: "border-primary/30 bg-primary/10 text-foreground",
  warning: "border-accent/30 bg-accent/10 text-foreground",
  danger: "border-destructive/40 bg-destructive/10 text-destructive",
};

export function OrderStatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        toneClass[tone],
      )}
    >
      {label}
    </span>
  );
}

export function orderFulfillmentTone(status?: string): Tone {
  switch (status) {
    case "TESLIM_EDILDI":
      return "success";
    case "IPTAL_EDILDI":
    case "IADE_EDILDI":
      return "danger";
    case "KARGODA":
    case "HAZIRLANIYOR":
      return "warning";
    default:
      return "neutral";
  }
}

export function orderFulfillmentLabel(status?: string): string {
  switch (status) {
    case "TESLIM_EDILDI":
      return "Teslim edildi";
    case "IPTAL_EDILDI":
      return "İptal edildi";
    case "IADE_EDILDI":
      return "İade edildi";
    case "KARGODA":
      return "Kargoda";
    case "HAZIRLANIYOR":
      return "Hazırlanıyor";
    case "OLUSTURULDU":
      return "Sipariş alındı";
    default:
      return status ? String(status).replaceAll("_", " ") : "Sipariş durumu";
  }
}