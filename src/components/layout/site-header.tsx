"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CategoryDrilldown } from "@/components/layout/category-drilldown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LABELS, ROUTES } from "@/config/constants";
import { useAuthStore } from "@/hooks/use-auth-store";
import { useCartStore } from "@/hooks/use-cart-store";
import { useSidePanelStore } from "@/hooks/use-side-panel-store";
import { parseAnnouncementTexts } from "@/lib/announcements";
import { shippingPolicyText } from "@/lib/shipping";
import type { FirmaKategoriDto, StoreConfigDto } from "@/types/api";
import { cn } from "@/lib/utils";
import { HeaderChrome } from "@/components/layout/header-chrome";
import { parseHeaderVisual } from "@/lib/header-visual";
import { insertAboutNavLink, resolveAboutHeaderNav } from "@/lib/about-header-nav";
import { useStoreTheme } from "@/themes/provider";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { rewriteHrefForThemeDemo, themeDemoListingHref } from "@/lib/theme-demo/demo-routes";

interface SiteHeaderProps {
  config: StoreConfigDto;
  categories?: FirmaKategoriDto[];
}

export function SiteHeader({ config, categories = [] }: SiteHeaderProps) {
  const { theme } = useStoreTheme();
  const presentation = theme.presentation;
  const header = config.header;
  const visual = parseHeaderVisual(header?.ekAyarlar);
  const pathname = usePathname();
  const currentSearch = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [clientReady, setClientReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const cartCount = useCartStore((s) => s.items.reduce((sum, item) => sum + item.adet, 0));
  const user = useAuthStore((s) => s.user);
  const visibleCartCount = clientReady ? cartCount : 0;
  const visibleUser = clientReady ? user : null;

  useEffect(() => {
    setClientReady(true);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [mobileOpen]);
  const logout = useAuthStore((s) => s.logout);
  const openCart = useSidePanelStore((s) => s.openCart);
  const openFavorites = useSidePanelStore((s) => s.openFavorites);
  const openLogin = useSidePanelStore((s) => s.openLogin);

  const logoUrl = header?.logoUrl?.trim() || config.ayarlar?.logoUrl?.trim() || "";
  const siteTitle = config.ayarlar?.siteBaslik ?? config.firmaIsim;
  const tagline = config.ayarlar?.siteAciklama?.trim();
  const shortTagline = tagline && tagline.length <= 48 ? tagline : null;
  const brandKicker = useMemo(() => {
    const name = config.firmaIsim?.trim();
    const title = config.ayarlar?.siteBaslik?.trim();
    if (name && title && name.toLocaleLowerCase("tr") !== title.toLocaleLowerCase("tr")) {
      return `${name} · ${title}`;
    }
    return name || title || siteTitle;
  }, [config.firmaIsim, config.ayarlar?.siteBaslik, siteTitle]);
  const announcements = visual.duyuruAktif
    ? parseAnnouncementTexts(
        header?.duyuruMetni,
        shippingPolicyText(config.ucretsizKargoLimiti, config.kargoUcreti),
      )
    : [];
  const rootCategories = visual.kategoriNavAktif
    ? categories.filter((category) => !category.parent).slice(0, 4)
    : [];

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [accountOpen]);

  const demoNav = useThemeDemoNavigation();
  const demoCtx = demoNav
    ? { themeCode: demoNav.themeCode, scenario: demoNav.scenario }
    : null;

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    const target = demoCtx
      ? themeDemoListingHref(demoCtx, { q: query.trim() })
      : `${ROUTES.search}?q=${encodeURIComponent(query.trim())}`;
    router.push(target);
    setMobileOpen(false);
  };

  const aboutNav = resolveAboutHeaderNav(config);
  const coreNavLinks = insertAboutNavLink(
    [
      { href: ROUTES.home, label: LABELS.home },
      { href: ROUTES.search, label: LABELS.allProducts },
      { href: ROUTES.catalog("indirimli"), label: LABELS.discountedProducts },
    ],
    aboutNav,
    config.aboutNavKonum,
  );
  const navLinks = insertAboutNavLink(
    [
      { href: ROUTES.home, label: LABELS.home },
      { href: ROUTES.search, label: LABELS.allProducts },
      { href: ROUTES.catalog("indirimli"), label: LABELS.discountedProducts },
      ...rootCategories.map((category) => ({
        href: ROUTES.category(category.slug ?? String(category.id)),
        label: category.isim,
      })),
    ],
    aboutNav,
    config.aboutNavKonum,
  ).map((link) => ({
    ...link,
    href: rewriteHrefForThemeDemo(link.href, demoCtx),
  }));

  const isNavActive = (href: string) => {
    const [path, query = ""] = href.split("?");
    if (pathname !== path) return false;
    const expected = new URLSearchParams(query);
    if ([...expected.keys()].length > 0) {
      for (const [key, value] of expected.entries()) {
        if (currentSearch.get(key) !== value) return false;
      }
      return true;
    }
    if (path === ROUTES.search) return !currentSearch.get("liste");
    return true;
  };

  const searchField = (className?: string) => (
    <form onSubmit={handleSearch} className={cn("relative min-w-0 flex-1", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={visual.aramaPlaceholder || LABELS.searchPlaceholder}
        className={cn(
          "border-border bg-background pl-9 pr-11 text-sm shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
          visual.aramaGorunum === "compact" && "h-8",
          visual.aramaGorunum === "prominent" && "h-12",
          (visual.aramaGorunum === "standard" || visual.aramaGorunum === "theme") && "h-10",
        )}
        aria-label={visual.aramaPlaceholder || LABELS.searchPlaceholder}
      />
      <button
        type="submit"
        className="touch-target absolute right-0.5 top-1/2 inline-flex -translate-y-1/2 items-center justify-center text-foreground hover:opacity-80"
        aria-label={LABELS.search}
      >
        <ArrowRight className="size-4" />
      </button>
    </form>
  );

  const iconButtonClass =
    "group inline-flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 px-1 text-foreground transition-opacity hover:opacity-80 sm:min-h-[2.75rem] sm:min-w-[2.75rem] sm:px-2";

  const actionCluster = (
    <div className="flex min-w-0 max-w-[46%] shrink items-center justify-end gap-0.5 sm:max-w-none sm:gap-1">
      {(header?.favoriAktif ?? true) && (
        <button type="button" className={iconButtonClass} onClick={openFavorites} aria-label={LABELS.favorites}>
          <Heart className="size-5" />
          {visual.mobilSunum !== "icons" && (
            <span className="hidden text-[11px] text-muted-foreground lg:block">{LABELS.favorites}</span>
          )}
        </button>
      )}
      {visibleUser ? (
          <div ref={accountRef} className="relative">
            <button
              type="button"
              className={iconButtonClass}
              onClick={() => setAccountOpen((value) => !value)}
              aria-expanded={accountOpen}
            >
              <span className="inline-flex items-center">
                <User className="size-5" />
                <ChevronDown className="hidden size-3 lg:inline" />
              </span>
              {visual.hesapGorunum !== "icon" && visual.mobilSunum !== "icons" && (
                <span className="hidden text-[11px] text-muted-foreground lg:block">{LABELS.account}</span>
              )}
            </button>
            {accountOpen && (
              <div className="absolute right-0 top-full z-50 mt-1 w-48 overflow-hidden rounded-md border border-border bg-background py-1">
                <p className="truncate px-3 py-2 text-xs text-muted-foreground">{visibleUser.ad}</p>
                <Link href={ROUTES.account} onClick={() => setAccountOpen(false)} className="block px-3 py-2 text-sm hover:bg-secondary">
                  {LABELS.account}
                </Link>
                <Link href={ROUTES.orders} onClick={() => setAccountOpen(false)} className="block px-3 py-2 text-sm hover:bg-secondary">
                  {LABELS.orders}
                </Link>
                <Link href={ROUTES.addresses} onClick={() => setAccountOpen(false)} className="block px-3 py-2 text-sm hover:bg-secondary">
                  {LABELS.addresses}
                </Link>
                <button
                  type="button"
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-secondary"
                  onClick={() => {
                    setAccountOpen(false);
                    logout();
                  }}
                >
                  {LABELS.logout}
                </button>
              </div>
            )}
          </div>
        ) : (
          <button type="button" className={iconButtonClass} onClick={openLogin} aria-label={LABELS.login}>
            <User className="size-5" />
            {visual.hesapGorunum !== "icon" && visual.mobilSunum !== "icons" && (
              <span className="hidden text-[11px] text-muted-foreground lg:block">{LABELS.account}</span>
            )}
          </button>
        )}
      <button type="button" className={cn(iconButtonClass, "relative")} onClick={openCart} aria-label={LABELS.cart}>
          <ShoppingBag className="size-5" />
          {visibleCartCount > 0 && (
            <span className="absolute right-0.5 top-0 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
              {visibleCartCount}
            </span>
          )}
          {visual.sepetGorunum !== "icon" && visual.mobilSunum !== "icons" && (
            <span className="hidden text-[11px] text-muted-foreground lg:block">{LABELS.cart}</span>
          )}
        </button>
    </div>
  );

  return (
    <>
      <HeaderChrome
        presentation={presentation}
        siteTitle={siteTitle}
        logoUrl={logoUrl}
        shortTagline={shortTagline}
        brandKicker={brandKicker}
        announcements={announcements}
        categories={categories}
        navLinks={navLinks}
        isNavActive={isNavActive}
        searchField={searchField}
        actionCluster={actionCluster}
        headerSearchEnabled={header?.aramaAktif ?? true}
        containerClass={presentation.shell.containerClass}
        visual={visual}
        announcementHref={visual.duyuruLink}
        mobileMenuButton={
          presentation.shell.nav === "sidebar" ? (
            <span className="lg:hidden" />
          ) : (
          <Button
            variant="ghost"
            size="icon"
            className="size-11 shrink-0 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Menüyü aç"
          >
            <Menu className="size-5" />
          </Button>
          )
        }
      />

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent
          className="fixed inset-y-0 left-0 top-0 flex h-full max-h-dvh w-[min(100vw,28rem)] max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto overflow-x-hidden border-r p-0 safe-area-bottom sm:rounded-none lg:hidden"
          aria-describedby={undefined}
        >
          <DialogHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3 text-left">
            <DialogTitle className="truncate pr-2 text-base">{siteTitle}</DialogTitle>
            <Button variant="ghost" size="icon" type="button" onClick={() => setMobileOpen(false)} aria-label="Menüyü kapat">
              <X className="size-5" />
            </Button>
          </DialogHeader>

          <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
            <Button type="button" variant="outline" size="sm" onClick={() => { setMobileOpen(false); openCart(); }}>
              {LABELS.cart}
              {visibleCartCount > 0 ? ` (${visibleCartCount})` : ""}
            </Button>
            {(header?.favoriAktif ?? true) && (
              <Button type="button" variant="outline" size="sm" onClick={() => { setMobileOpen(false); openFavorites(); }}>
                {LABELS.favorites}
              </Button>
            )}
            {!visibleUser && (
              <Button type="button" variant="outline" size="sm" onClick={() => { setMobileOpen(false); openLogin(); }}>
                {LABELS.login}
              </Button>
            )}
          </div>

          {(header?.aramaAktif ?? true) && <div className="px-4 py-3">{searchField()}</div>}

          <nav className="flex flex-col gap-0.5 px-2 pb-2" aria-label="Mobil menü">
            {coreNavLinks.map((link) => (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-11 rounded-[var(--radius-btn)] px-3 py-2.5 text-sm hover:bg-secondary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto border-t border-border px-4 py-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {LABELS.categories}
            </p>
            <CategoryDrilldown categories={categories} onNavigate={() => setMobileOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
