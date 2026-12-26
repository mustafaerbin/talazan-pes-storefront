"use client";

import { ShieldCheck, Truck, Headphones, RefreshCcw } from "lucide-react";
import type { TrustItem } from "@/types/api";

const ICONS = [Truck, ShieldCheck, Headphones, RefreshCcw];

export function FeaturesSection({
  title,
  subtitle,
  items,
}: {
  title?: string;
  subtitle?: string;
  items: TrustItem[];
}) {
  if (!items.length) return null;

  return (
    <section className="border-t border-border bg-muted" aria-labelledby={title ? "home-trust-title" : undefined}>
      <div className="container mx-auto px-4">
        {title ? (
          <div className="pt-10">
            <h2 id="home-trust-title" className="text-xl font-semibold tracking-tight">
              {title}
            </h2>
            {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
          </div>
        ) : null}
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((feature, index) => {
            const Icon = ICONS[index % ICONS.length]!;
            return (
              <div key={`${feature.baslik}-${index}`} className="flex gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <h3 className="text-sm font-medium">{feature.baslik}</h3>
                  {feature.aciklama ? (
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{feature.aciklama}</p>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
