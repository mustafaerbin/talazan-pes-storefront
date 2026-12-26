"use client";

import type { Path, UseFormRegister } from "react-hook-form";
import { cn } from "@/lib/utils";

export type PaymentMethodCode = "HAVALE_EFT" | "KAPIDA_ODEME" | "PAYTR";

const METHODS: {
  value: PaymentMethodCode;
  title: string;
  description: string;
}[] = [
  {
    value: "HAVALE_EFT",
    title: "Havale / EFT",
    description:
      "Sipariş ödeme onayına alınır. Ödeme gelene kadar ödenmiş sayılmaz. Kart bilgisi istenmez.",
  },
  {
    value: "KAPIDA_ODEME",
    title: "Kapıda ödeme",
    description: "Tutar teslimatta tahsil edilir. Sipariş şimdi ödenmiş olarak işaretlenmez.",
  },
  {
    value: "PAYTR",
    title: "Kredi / banka kartı",
    description: "PayTR altyapısı ile güvenli ödeme. Kart bilgisi bu sitede saklanmaz.",
  },
];

export function PaymentMethodOptions<T extends { odemeYontemi: PaymentMethodCode }>({
  register,
  paytrAktif,
  selected,
}: {
  register: UseFormRegister<T>;
  paytrAktif: boolean;
  selected: PaymentMethodCode;
}) {
  return (
    <div className="space-y-3" role="radiogroup" aria-label="Ödeme yöntemi">
      {METHODS.filter((m) => m.value !== "PAYTR" || paytrAktif).map((method) => (
        <label
          key={method.value}
          className={cn(
            "flex cursor-pointer gap-3 rounded-[var(--radius-card)] border p-4 transition-colors",
            selected === method.value ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border",
          )}
        >
          <input
            type="radio"
            className="mt-1 size-4 shrink-0 accent-primary"
            value={method.value}
            {...register("odemeYontemi" as Path<T>)}
          />
          <span>
            <span className="block font-semibold text-foreground">{method.title}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{method.description}</span>
          </span>
        </label>
      ))}
    </div>
  );
}