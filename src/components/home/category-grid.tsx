"use client";

import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { getCategoryIcon } from "@/lib/category-icons";
import { LABELS, ROUTES } from "@/config/constants";
import { useThemePresentation } from "@/themes/provider";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import type { CategoryCover, FirmaKategoriDto } from "@/types/api";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { cn } from "@/lib/utils";

interface CategoryGridProps {
  categories: FirmaKategoriDto[];
  title?: string;
  subtitle?: string;
  layoutOverride?: string;
  limit?: number;
  covers?: CategoryCover[];
}

function resolveCategoryLayout(themeLayout: string, override?: string): string {
  switch (override) {
    case "circular":
      return "soft-cards";
    case "editorial":
      return "collection-tiles";
    case "compact":
      return "compact-chips";
    case "grid":
      return "commercial-strip";
    default:
      return themeLayout;
  }
}

export function CategoryGrid({ categories, title, subtitle, layoutOverride, limit, covers = [] }: CategoryGridProps) {
  const demoNav = useThemeDemoNavigation();
  const toHref = (href: string) => (demoNav ? demoNav.resolveHref(href) : href);
  const linkPrefetch = demoNav ? false : undefined;
  const presentation = useThemePresentation();
  const layout = resolveCategoryLayout(presentation.category.layout, layoutOverride);
  const roots = categories.filter((category) => !category.parent).slice(0, limit ?? (layout === "collection-tiles" ? 6 : 8));
  if (!roots.length) return null;
  const coverFor = (id: number) => resolveStoreMediaUrl(covers.find((item) => item.categoryId === id)?.resimUrl);

  const skipViewAllTile = layout === "mega-icon-rail" || layout === "sidebar-showcase" || layout === "studio-collection";
  const items = [
    ...roots.map((category) => ({
      href: toHref(ROUTES.category(category.slug ?? String(category.id))),
      label: category.isim,
      Icon: getCategoryIcon(category.isim),
      cover: coverFor(category.id),
    })),
    ...(layout !== "compact-chips" && !skipViewAllTile
      ? [
          {
            href: toHref(ROUTES.search),
            label: LABELS.allProducts,
            Icon: LayoutGrid,
            cover: undefined as string | undefined,
          },
        ]
      : []),
  ];

  const heading =
    title || subtitle ? (
      <div className="container mx-auto px-4 pb-4 pt-10">
        {title ? <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2> : null}
        {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
    ) : null;

  if (layout === "minimal-links") {
    return (
      <section className="border-b border-border">
        {heading}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 text-sm">
          {items.map((item) => (
            <Link key={item.href} href={item.href} prefetch={linkPrefetch} className="text-muted-foreground transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (layout === "compact-chips") {
    return (
      <section className="border-b border-border bg-muted/30">
        {heading}
        <div className="container mx-auto flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:border-primary/50"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (layout === "collection-tiles") {
    return (
      <section className="container mx-auto px-4 py-10">
        {heading}
        <div
          className={cn(
            "grid auto-rows-fr grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4",
            items.length % 3 === 2 && "md:[&>*:last-child]:col-span-2 md:[&>*:last-child]:max-w-md md:[&>*:last-child]:justify-self-center",
          )}
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="theme-category-card group flex min-h-[140px] flex-col justify-between border border-border bg-secondary/40 p-5 transition-colors hover:bg-secondary/70"
            >
              {item.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.cover} alt="" className="h-24 w-full object-cover" />
              ) : (
                <item.Icon className="size-5 text-primary opacity-80" />
              )}
              <span className="text-sm font-medium uppercase tracking-[0.12em] text-foreground">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (layout === "soft-cards") {
    const circular = layoutOverride === "circular";
    return (
      <section className="container mx-auto px-4 py-12">
        {heading}
        <div className={circular ? "flex flex-wrap justify-center gap-6" : "grid grid-cols-2 gap-4 md:grid-cols-3"}>
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                circular
                  ? "flex w-24 flex-col items-center gap-2 text-center"
                  : "theme-category-card flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-soft)] transition-transform hover:-translate-y-0.5"
              }
            >
              <span className={circular ? "flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-card" : undefined}>
                {item.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.cover} alt="" className="size-full object-cover" />
                ) : (
                  <item.Icon className="size-5 text-primary" />
                )}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (layout === "mega-icon-rail") {
    const tiles = items.filter((item) => item.href !== ROUTES.search).slice(0, 4);
    const tints = ["bg-blue-50", "bg-orange-50", "bg-violet-50", "bg-emerald-50"];
    return (
      <section className="mega-category-tiles bg-background py-1 md:py-2">
        {heading}
        <div className="container mx-auto grid grid-cols-2 gap-3 px-4 md:grid-cols-4 lg:gap-4">
          {tiles.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "theme-category-card group flex min-h-[7.5rem] items-center gap-4 rounded-[var(--radius-card)] border border-border/60 p-4 transition-shadow hover:shadow-[var(--shadow-card)]",
                tints[index % tints.length],
              )}
            >
              <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/80 bg-white shadow-sm">
                {item.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.cover} alt="" className="size-full object-cover" />
                ) : (
                  <item.Icon className="size-6 text-primary" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">{item.label}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary">
                  Keşfet
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </span>
            </Link>
          ))}
        </div>
        <p className="container mx-auto mt-4 px-4 text-right">
          <Link href={toHref(ROUTES.search)} prefetch={linkPrefetch} className="text-sm font-medium text-primary hover:underline">
            {LABELS.allProducts}
          </Link>
        </p>
      </section>
    );
  }

  if (layout === "studio-collection") {
    const links = items.filter((item) => item.href !== ROUTES.search).slice(0, 8);
    return (
      <section className="studio-category-nav min-w-0 max-w-full border-b border-border/70 py-5 md:py-6">
        {heading}
        <div className="container mx-auto min-w-0 max-w-full px-4">
          <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch] scrollbar-hide md:flex-wrap md:justify-center md:overflow-visible">
            {links.map((item, index) => (
              <span key={item.href} className="inline-flex shrink-0 items-center gap-2">
                {index > 0 ? <span className="hidden text-muted-foreground/50 md:inline" aria-hidden>|</span> : null}
                <Link
                  href={item.href}
                  prefetch={linkPrefetch}
                  className="whitespace-nowrap text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (layout === "sidebar-showcase") {
    const tiles = items.filter((item) => item.href !== ROUTES.search).slice(0, 4);
    return (
      <section className="sidebar-category-mosaic px-4 py-2 md:py-3">
        {!title && !subtitle ? (
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Rotanı seç
            <ArrowRight className="ml-2 inline size-6 text-primary" aria-hidden />
          </h2>
        ) : null}
        {heading}
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {tiles.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative flex min-h-[9.5rem] overflow-hidden rounded-[var(--radius-card)] md:min-h-[12rem]"
            >
              {item.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.cover} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              ) : (
                <span className="absolute inset-0 bg-secondary" aria-hidden />
              )}
              <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" aria-hidden />
              <span className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-white/95 text-foreground shadow-sm">
                <ArrowRight className="size-4" aria-hidden />
              </span>
              <span className="relative z-10 mt-auto p-4 text-lg font-bold text-white">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (layout === "tech-icon-tiles") {
    return (
      <section className="container mx-auto px-4 py-6">
        {heading}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {items.map((item) => (
            <Link key={item.href} href={item.href} prefetch={linkPrefetch} className="flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card px-2 text-center">
              <item.Icon className="size-5 text-primary" />
              <span className="line-clamp-2 text-xs font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (layout === "boutique-circles") {
    return (
      <section className="container mx-auto px-4 py-12">
        {heading}
        <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-hide md:justify-center">
          {items.map((item) => (
            <Link key={item.href} href={item.href} prefetch={linkPrefetch} className="flex w-24 shrink-0 flex-col items-center gap-2 text-center">
              <span className="flex size-20 items-center justify-center overflow-hidden rounded-full border border-border bg-card">
                {item.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.cover} alt="" className="size-full object-cover" />
                ) : (
                  <item.Icon className="size-5" />
                )}
              </span>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  // commercial-strip (modern default)
  return (
    <section className="border-y border-border bg-background">
      {heading}
      <div
        className={cn(
          items.length > 2 ? "grid sm:grid-cols-3" : items.length === 2 ? "grid sm:grid-cols-2" : "grid",
        )}
      >
        {items.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center justify-between gap-3 px-6 py-4 text-sm text-foreground transition-colors hover:bg-secondary ${
              index > 0 ? "border-t border-border sm:border-t-0 sm:border-l" : ""
            }`}
          >
            <span className="inline-flex items-center gap-3">
              <item.Icon className="size-4 text-primary" />
              <span>{item.label}</span>
            </span>
            <ArrowRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </section>
  );
}