"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type HeroSlideMediaProps = {
  src: string | null | undefined;
  mobileSrc?: string | null;
  layout: string;
  priority?: boolean;
};

function objectPositionClass(layout: string): string | undefined {
  if (layout === "mega-market-campaign" || layout === "studio-editorial") {
    return "object-[72%_center] md:object-[68%_center]";
  }
  if (layout === "sidebar-promo" || layout === "boutique-dual") {
    return "object-[70%_center]";
  }
  return undefined;
}

export function HeroSlideMedia({ src, mobileSrc, layout, priority }: HeroSlideMediaProps) {
  const resolved = src;
  const [mode, setMode] = useState<"optimizer" | "native" | "failed">(resolved ? "optimizer" : "failed");

  if (!resolved || mode === "failed") {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center gap-3 bg-[hsl(var(--hero-bg))]",
          "bg-[radial-gradient(ellipse_at_30%_20%,hsl(var(--hero-bg)/0.85),hsl(var(--hero-bg))_55%),linear-gradient(135deg,hsl(var(--border)/0.35),transparent)]",
          layout === "editorial-overlay" && "bg-[hsl(222_47%_8%)]",
          layout === "product-compact" && "p-8",
        )}
        role="img"
        aria-label="Görsel yüklenemedi"
      >
        <span className="flex size-14 items-center justify-center rounded-full border border-[hsl(var(--hero-subtle-fg)/0.25)] text-[hsl(var(--hero-muted-fg))]">
          <ImageIcon className="size-7" aria-hidden />
        </span>
        <span className="text-xs uppercase tracking-[0.14em] text-[hsl(var(--hero-subtle-fg))]">Görsel yok</span>
      </div>
    );
  }

  if (mode === "native") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolved}
        alt=""
        className={cn(
          "absolute inset-0 size-full object-cover",
          objectPositionClass(layout),
          layout === "product-compact" && "object-contain p-6",
        )}
        onError={() => setMode("failed")}
      />
    );
  }

  const unoptimized = resolved.startsWith("data:");

  return (
    <>
      {mobileSrc ? (
        <Image
          src={mobileSrc}
          alt=""
          fill
          unoptimized={mobileSrc.startsWith("data:")}
          className={cn(
            "object-cover md:hidden",
            objectPositionClass(layout),
            layout === "product-compact" && "object-contain p-6",
          )}
          sizes="100vw"
          priority={priority}
        />
      ) : null}
      <Image
        src={resolved}
        alt=""
        fill
        unoptimized={unoptimized}
        className={cn(
          "object-cover",
          mobileSrc && "hidden md:block",
          objectPositionClass(layout),
          layout === "product-compact" && "object-contain p-6",
        )}
        sizes="(max-width: 768px) 100vw, 50vw"
        priority={priority}
        onError={() => setMode("native")}
      />
    </>
  );
}