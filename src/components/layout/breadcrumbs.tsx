"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LABELS, ROUTES } from "@/config/constants";
import { useStorefrontHref } from "@/lib/theme-demo/theme-demo-navigation";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

function CrumbLink({ href, children }: { href: string; children: React.ReactNode }) {
  const link = useStorefrontHref(href);
  return (
    <Link href={link.href} prefetch={link.prefetch} className="hover:text-foreground">
      {children}
    </Link>
  );
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const home = useStorefrontHref(ROUTES.home);
  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap items-center gap-1 text-sm text-muted-foreground", className)}>
      <Link href={home.href} prefetch={home.prefetch} className="hover:text-foreground">
        {LABELS.home}
      </Link>
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1">
          <ChevronRight className="size-4 opacity-50" />
          {item.href ? <CrumbLink href={item.href}>{item.label}</CrumbLink> : (
            <span className="font-medium text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}