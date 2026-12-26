"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import type { PromotionCard } from "@/types/api";

export function StudioEditorialFeatures({ promotions }: { promotions: PromotionCard[] }) {
  const demoNav = useThemeDemoNavigation();
  const promoHref = (url: string) => (demoNav ? demoNav.resolveHref(url) : url);
  const linkPrefetch = demoNav ? false : undefined;
  const cards = promotions.filter((p) => p.baslik || p.resimUrl).slice(0, 2);
  if (!cards.length) return null;

  return (
    <div className="studio-editorial-features container mx-auto grid gap-4 px-4 md:grid-cols-[1.5fr_1fr] md:gap-5">
      {cards.map((promo, index) => {
        const src = resolveStoreMediaUrl(promo.resimUrl);
        const href = promo.url ? promoHref(promo.url) : "#";
        return (
          <Link
            key={`${promo.baslik}-${index}`}
            href={href}
            prefetch={promo.url ? linkPrefetch : undefined}
            className="group block overflow-hidden"
          >
            <div
              className={`relative overflow-hidden bg-secondary/40 ${index === 0 ? "min-h-[280px] md:min-h-[420px]" : "min-h-[220px] md:min-h-[420px]"}`}
            >
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt={promo.altText || promo.baslik} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
              ) : null}
            </div>
            <div className="mt-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-xl font-normal tracking-tight text-foreground md:text-2xl">
                  {promo.baslik}
                </h3>
                {promo.altBaslik ? <p className="mt-1 text-sm text-muted-foreground">{promo.altBaslik}</p> : null}
              </div>
              <span className="inline-flex items-center gap-1 text-sm text-foreground underline-offset-4 group-hover:underline">
                {promo.ctaMetin ?? "Keşfet"}
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}