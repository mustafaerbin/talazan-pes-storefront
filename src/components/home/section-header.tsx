"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStorefrontHref } from "@/lib/theme-demo/theme-demo-navigation";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}

export function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel = "Tümünü gör",
  className,
}: SectionHeaderProps) {
  const viewAll = useStorefrontHref(href ?? "/");
  return (
    <div className={cn("flex items-end justify-between gap-4 border-b border-border pb-4", className)}>
      <div>
        <h2 className="text-xl font-semibold tracking-tight md:text-[1.65rem]">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={viewAll.href}
          prefetch={viewAll.prefetch}
          className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          {linkLabel}
          <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
