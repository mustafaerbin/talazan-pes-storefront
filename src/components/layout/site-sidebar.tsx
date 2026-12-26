"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { BedDouble, ChevronDown, Footprints, Car, Gem, Percent, House, LayoutGrid, Search, Shirt, ShoppingBag, SprayCan, Smartphone, Tag } from "lucide-react";
import { categoryIconKey, type CategoryIconKey } from "@/lib/category-icon-key";
import { MerchantLogo } from "@/components/layout/merchant-logo";
import { Input } from "@/components/ui/input";
import { LABELS, ROUTES } from "@/config/constants";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { cn } from "@/lib/utils";
import { insertAboutNavLink, resolveAboutHeaderNav } from "@/lib/about-header-nav";
import type { FirmaKategoriDto, StoreConfigDto } from "@/types/api";

const CATEGORY_ICONS: Record<CategoryIconKey, typeof Tag> = {
  shoe: Footprints,
  bed: BedDouble,
  "car-care": SprayCan,
  car: Car,
  shirt: Shirt,
  bag: ShoppingBag,
  phone: Smartphone,
  gem: Gem,
  tag: Tag,
};

function navIconFor(href: string) {
  if (href === ROUTES.home) return House;
  if (href === ROUTES.search) return LayoutGrid;
  return Percent;
}

const itemBase =
  "group flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-[0.9rem] tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--sidebar-surface,var(--secondary)))]";
const itemActive = "bg-primary font-semibold text-primary-foreground shadow-sm";
const itemIdle = "text-foreground/80 hover:bg-primary/10 hover:text-foreground";

interface SiteSidebarProps {
  config: StoreConfigDto;
  categories: FirmaKategoriDto[];
  onNavigate?: () => void;
  className?: string;
}

export function SiteSidebar({ config, categories, onNavigate, className }: SiteSidebarProps) {
  const demoNav = useThemeDemoNavigation();
  const hrefFor = (href: string) => (demoNav ? demoNav.resolveHref(href) : href);
  const linkPrefetch = demoNav ? false : undefined;
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Record<number, boolean>>({});
  const logoUrl = config.header?.logoUrl?.trim() || config.ayarlar?.logoUrl?.trim() || "";
  const siteTitle = config.ayarlar?.siteBaslik ?? config.firmaIsim;
  const roots = useMemo(() => categories.filter((category) => !category.parent), [categories]);
  const childrenOf = (id: number) => categories.filter((category) => category.parent?.id === id);

  const aboutNav = resolveAboutHeaderNav(config);
  const aboutAtEnd = Boolean(aboutNav) && config.aboutNavKonum === "END";
  const navLinks = insertAboutNavLink(
    [
      { href: ROUTES.home, label: LABELS.home },
      { href: ROUTES.search, label: LABELS.allProducts },
      { href: ROUTES.catalog("indirimli"), label: LABELS.discountedProducts },
    ],
    aboutAtEnd ? null : aboutNav,
    config.aboutNavKonum,
  );

  const isActive = (href: string) => {
    const [path, queryString = ""] = href.split("?");
    if (pathname !== path) return false;
    const expected = new URLSearchParams(queryString);
    if ([...expected.keys()].length > 0) {
      for (const [key, value] of expected.entries()) {
        if (searchParams.get(key) !== value) return false;
      }
      return true;
    }
    if (path === ROUTES.search) return !searchParams.get("liste");
    return true;
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    router.push(`${hrefFor(ROUTES.search)}?q=${encodeURIComponent(query.trim())}`);
    onNavigate?.();
  };

  return (
    <aside
      className={cn("flex h-full min-h-0 w-full flex-col bg-card", className)}
      aria-label="Mağaza menüsü"
      data-chrome-element="sidebar"
    >
      <div className="border-b border-border/70 px-5 pb-4 pt-5">
        <Link href={hrefFor(ROUTES.home)} prefetch={linkPrefetch} className="inline-flex min-w-0 text-lg font-extrabold tracking-tight" aria-label={siteTitle} onClick={onNavigate}>
          <MerchantLogo logoUrl={logoUrl} title={siteTitle} className="max-w-[12rem]" />
        </Link>
        <form onSubmit={handleSearch} className="relative mt-4">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={LABELS.searchPlaceholder}
            className="h-10 pl-9"
            aria-label={LABELS.searchPlaceholder}
          />
        </form>
      </div>

      <nav className="flex flex-col gap-1 px-3 py-3" aria-label="Ana menü">
        {navLinks.map((link) => {
          const active = isActive(link.href);
          const Icon = navIconFor(link.href);
          return (
            <Link
              key={link.href}
              href={hrefFor(link.href)}
              prefetch={linkPrefetch}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(itemBase, active ? itemActive : itemIdle)}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-border/70 px-3 py-4">
        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
          {LABELS.categories}
        </p>
        {roots.length === 0 ? (
          <p className="px-3 text-sm text-muted-foreground">Kategori bulunamadı.</p>
        ) : (
          <ul className="space-y-0.5">
            {roots.map((category) => {
              const children = childrenOf(category.id);
              const href = hrefFor(ROUTES.category(category.slug ?? String(category.id)));
              const expanded = openGroups[category.id] ?? false;
              const active = pathname === href || pathname === ROUTES.category(category.slug ?? String(category.id));
              return (
                <li key={category.id}>
                  <div className="flex items-center gap-1">
                    <Link
                      href={href}
                      prefetch={linkPrefetch}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(itemBase, "flex-1", active ? itemActive : itemIdle)}
                    >
                      {(() => {
                        const CatIcon = CATEGORY_ICONS[categoryIconKey(category.isim)];
                        return <CatIcon className="size-4 shrink-0" aria-hidden />;
                      })()}
                      {category.isim}
                    </Link>
                    {children.length > 0 && (
                      <button
                        type="button"
                        className="inline-flex size-11 items-center justify-center rounded-md hover:bg-secondary"
                        aria-expanded={expanded}
                        aria-label={`${category.isim} alt kategorileri`}
                        onClick={() => setOpenGroups((current) => ({ ...current, [category.id]: !expanded }))}
                      >
                        <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
                      </button>
                    )}
                  </div>
                  {expanded && children.length > 0 && (
                    <ul className="mb-1 ml-3 border-l border-border pl-2">
                      {children.map((child) => {
                        const childHref = hrefFor(ROUTES.category(child.slug ?? String(child.id)));
                        const childActive =
                          pathname === childHref ||
                          pathname === ROUTES.category(child.slug ?? String(child.id));
                        return (
                          <li key={child.id}>
                            <Link
                              href={childHref}
                              prefetch={linkPrefetch}
                              onClick={onNavigate}
                              aria-current={childActive ? "page" : undefined}
                              className={cn(
                                "flex min-h-10 items-center rounded-md px-3 text-sm",
                                childActive ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                              )}
                            >
                              {child.isim}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {aboutAtEnd && aboutNav ? (
        <nav className="shrink-0 border-t border-border px-2 py-3" aria-label={aboutNav.label}>
          <Link
            href={aboutNav.href}
            onClick={onNavigate}
            aria-current={isActive(aboutNav.href) ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center rounded-md px-3 py-2.5 text-sm",
              isActive(aboutNav.href) ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
            )}
          >
            {aboutNav.label}
          </Link>
        </nav>
      ) : null}
    </aside>
  );
}
