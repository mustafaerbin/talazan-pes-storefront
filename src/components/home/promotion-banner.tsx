"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { promotionGridClass } from "@/lib/promotion-layout";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { useThemeCode } from "@/themes/provider";
import { cn } from "@/lib/utils";
import type { PromotionCard } from "@/types/api";

interface PromotionBannerProps {
  promotions: PromotionCard[];
  layout?: string;
  aspectRatio?: string;
}

function aspectClass(aspectRatio?: string, cinematic?: boolean): string {
  if (cinematic) return "min-h-[200px] md:min-h-[280px]";
  switch (aspectRatio) {
    case "square":
      return "min-h-[220px] aspect-square";
    case "portrait":
      return "min-h-[260px] aspect-[3/4]";
    case "wide":
      return "min-h-[180px] w-full max-w-full md:aspect-[21/9] md:min-h-[260px]";
    default:
      return "min-h-[200px] md:min-h-[240px]";
  }
}

export function PromotionBanner({ promotions, layout = "two_column", aspectRatio }: PromotionBannerProps) {
  const theme = useThemeCode();
  const demoNav = useThemeDemoNavigation();
  const promoHref = (url: string) => (demoNav ? demoNav.resolveHref(url) : url);
  const linkPrefetch = demoNav ? false : undefined;
  const reduceMotion = useReducedMotion();
  if (!promotions.length) return null;
  const cinematicWide = theme === "mega-market" && (layout === "single" || aspectRatio === "wide");
  const isSidebarSlim = theme === "sidebar" && layout === "single";
  const gridClass = promotionGridClass(layout, promotions.length);

  return (
    <div className={gridClass}>
      {promotions.map((promo, index) => {
        const panel = (
          <div
            className={cn(
              "group relative min-h-[180px] w-full min-w-0 max-w-full overflow-hidden rounded-[var(--radius-section)]",
              !cinematicWide && !isSidebarSlim && "border border-border bg-card shadow-[var(--shadow-soft)]",
              cinematicWide && "rounded-[var(--radius-hero)]",
              isSidebarSlim && "rounded-[var(--radius-card)]",
            )}
          >
            {resolveStoreMediaUrl(promo.mobileResimUrl) ? (
              <Image
                src={resolveStoreMediaUrl(promo.mobileResimUrl)!}
                alt={promo.altText || promo.baslik}
                fill
                className="object-cover md:hidden"
                sizes="100vw"
              />
            ) : null}
            {resolveStoreMediaUrl(promo.resimUrl) ? (
              <Image
                src={resolveStoreMediaUrl(promo.resimUrl)!}
                alt={promo.altText || promo.baslik}
                fill
                className={cn(
                  "object-cover transition-transform duration-700 group-hover:scale-[1.02]",
                  (cinematicWide || isSidebarSlim) && "object-[68%_center] md:object-[72%_center]",
                  promo.mobileResimUrl ? "hidden md:block" : "",
                )}
                sizes="(max-width: 768px) 100vw, 100vw"
              />
            ) : (
              <div className="absolute inset-0 bg-muted" />
            )}
            <div
              className={cn(
                "absolute inset-0",
                cinematicWide || isSidebarSlim
                  ? "bg-gradient-to-r from-black/55 via-black/25 to-transparent"
                  : theme === "studio"
                    ? "bg-gradient-to-t from-background/90 via-background/30 to-transparent"
                    : "bg-gradient-to-r from-card/95 via-card/75 to-transparent",
              )}
            />
            <div
              className={cn(
                "relative z-10 flex flex-col justify-center p-6 md:p-10",
                aspectClass(aspectRatio, cinematicWide || isSidebarSlim),
                (cinematicWide || isSidebarSlim) && "text-white",
              )}
            >
              {!cinematicWide && !isSidebarSlim && theme === "mega-market" ? (
                <span className="mb-2 inline-flex w-fit rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-primary">
                  Kampanya
                </span>
              ) : null}
              <h3
                className={cn(
                  "max-w-xl font-semibold tracking-tight",
                  cinematicWide || isSidebarSlim ? "text-2xl md:text-4xl" : "text-xl md:text-2xl",
                  theme === "studio" && "font-[family-name:var(--font-display)] font-normal",
                )}
              >
                {promo.baslik}
              </h3>
              {promo.altBaslik ? (
                <p className={cn("mt-2 max-w-lg text-sm leading-relaxed md:text-base", cinematicWide || isSidebarSlim ? "text-white/85" : "text-muted-foreground")}>
                  {promo.altBaslik}
                </p>
              ) : null}
              {promo.url && (
                <Button
                  asChild
                  className={cn(
                    "mt-5 w-fit",
                    cinematicWide && "rounded-md bg-primary text-primary-foreground hover:bg-primary/90",
                    isSidebarSlim && "rounded-full bg-primary text-primary-foreground",
                  )}
                  variant={cinematicWide || isSidebarSlim ? "default" : "default"}
                >
                  <Link href={promoHref(promo.url)} prefetch={linkPrefetch}>
                    {promo.ctaMetin ?? "Keşfet"}
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        );

        if (reduceMotion) {
          return (
            <div key={`${promo.baslik}-${index}`} className="min-w-0 max-w-full">
              {panel}
            </div>
          );
        }

        return (
          <motion.div
            key={`${promo.baslik}-${index}`}
            className="min-w-0 max-w-full"
            initial={{ opacity: 1, y: 0 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ delay: index * 0.05, duration: 0.35 }}
          >
            {panel}
          </motion.div>
        );
      })}
    </div>
  );
}