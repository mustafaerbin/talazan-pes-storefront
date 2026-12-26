"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MegaMenu } from "@/components/layout/mega-menu";
import { MerchantLogo } from "@/components/layout/merchant-logo";
import { AnnouncementTicker } from "@/components/layout/announcement-ticker";
import { getCategoryIcon } from "@/lib/category-icons";
import { ROUTES } from "@/config/constants";
import type { FirmaKategoriDto } from "@/types/api";
import type { ThemePresentation } from "@/themes/theme-presentation";
import { DEFAULT_HEADER_VISUAL, type HeaderVisualSettings } from "@/lib/header-visual";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { StudioHeaderNav } from "@/components/layout/studio-header-nav";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { rewriteHrefForThemeDemo } from "@/lib/theme-demo/demo-routes";

export interface HeaderChromeProps {
  presentation: ThemePresentation;
  siteTitle: string;
  logoUrl: string;
  shortTagline: string | null;
  brandKicker: string;
  announcements: string[];
  categories: FirmaKategoriDto[];
  navLinks: Array<{ href: string; label: string }>;
  isNavActive: (href: string) => boolean;
  searchField: (className?: string) => ReactNode;
  actionCluster: ReactNode;
  mobileMenuButton: ReactNode;
  headerSearchEnabled: boolean;
  containerClass: string;
  visual?: HeaderVisualSettings;
  announcementHref?: string | null;
}

export function HeaderChrome({
  presentation,
  siteTitle,
  logoUrl,
  shortTagline,
  brandKicker,
  announcements,
  categories,
  navLinks,
  isNavActive,
  searchField,
  actionCluster,
  mobileMenuButton,
  headerSearchEnabled,
  containerClass,
  visual = DEFAULT_HEADER_VISUAL,
  announcementHref,
}: HeaderChromeProps) {
  const demoNav = useThemeDemoNavigation();
  const demoCtx = demoNav
    ? { themeCode: demoNav.themeCode, scenario: demoNav.scenario }
    : null;
  const demoPrefetch = demoCtx ? false : undefined;
  const layout = presentation.header.layout;
  /** Mağaza duyuruları tema tarafından kapatılmaz; yalnızca yapılandırma boşsa gizlenir. */
  const showAnnouncement = announcements.length > 0;
  const stickyClass = visual.yapiskan ? "sticky top-0 z-50" : "relative z-50";
  const borderClass = visual.headerKenarlik ? "border-b border-border" : "";
  const heightPad =
    visual.headerYukseklik === "compact" ? "py-2" : visual.headerYukseklik === "spacious" ? "py-5" : "";
  const headerStyle = {
    backgroundColor: visual.headerArkaPlan ?? undefined,
    color: visual.headerYazi ?? undefined,
  };
  const announcementStyle = {
    backgroundColor: visual.duyuruArkaPlan ?? undefined,
    color: visual.duyuruYazi ?? undefined,
  };
  const logoHeightStyle = visual.logoYukseklik ? { height: visual.logoYukseklik, width: "auto" as const } : undefined;

  const logoLink = (
    <Link
      href={rewriteHrefForThemeDemo(ROUTES.home, demoCtx)}
      prefetch={demoPrefetch}
      className={cn(
        "flex min-w-0 flex-col items-start overflow-hidden",
        visual.logoYerlesim === "center" && "items-center",
      )}
      aria-label={siteTitle}
      data-chrome-element="logo"
      style={logoHeightStyle ? { maxHeight: visual.logoYukseklik ?? undefined } : undefined}
    >
      <MerchantLogo
        logoUrl={logoUrl}
        title={siteTitle}
        priority
        multilineTitle={layout === "fashion-centered"}
        className={cn(
          "max-w-[9.5rem] min-w-0 sm:max-w-[13rem] md:max-w-[15rem]",
          (layout === "fashion-centered" || layout === "studio-centered" || layout === "boutique-wordmark") &&
            "mx-auto max-w-[min(100%,18rem)] items-center sm:max-w-[20rem] md:max-w-[22rem]",
          layout === "electronics-search-first" && "max-w-[8rem] sm:max-w-[10rem] md:max-w-[11rem]",
        )}
        textClassName={cn(
          "text-[18px] leading-snug sm:text-[20px] md:text-[22px]",
          layout !== "fashion-centered" && "truncate leading-none",
          layout === "fashion-centered" && "text-center text-[17px] tracking-[0.1em] uppercase sm:text-[19px] md:text-[21px]",
        )}
        imageClassName={logoHeightStyle ? "object-contain max-h-none" : undefined}
        imageStyle={logoHeightStyle}
      />
      {shortTagline && layout !== "fashion-centered" && (
        <span className="mt-1 hidden max-w-[12rem] truncate text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:block">
          {shortTagline}
        </span>
      )}
    </Link>
  );

  const navRow = (
    <nav
      className={cn(
        "flex items-center gap-5 overflow-x-auto scrollbar-hide",
        (layout === "fashion-centered" || layout === "boutique-wordmark" || layout === "studio-centered") && "justify-center",
        layout === "electronics-search-first" && "flex-1 gap-2",
      )}
      aria-label="Ana menü"
    >
      {navLinks.map((link) => {
        const active = isNavActive(link.href);
        return (
          <Link
            key={`${link.href}-${link.label}`}
            href={link.href}
            className={cn(
              "whitespace-nowrap text-sm transition-colors",
              layout === "electronics-search-first"
                ? cn(
                    "rounded-full border border-border px-3 py-1.5 text-xs font-medium",
                    active ? "border-primary bg-primary/10 text-foreground" : "text-muted-foreground hover:border-primary/40",
                  )
                : layout === "fashion-centered"
                  ? cn(
                      "pb-1 text-[11px] uppercase tracking-[0.14em]",
                      active ? "border-b border-foreground text-foreground" : "text-muted-foreground hover:text-foreground",
                    )
                  : layout === "minimal-inline"
                    ? cn("text-[13px]", active ? "font-medium text-foreground underline underline-offset-4" : "text-muted-foreground")
                    : cn(
                        "pb-1",
                        active ? "border-b-2 border-foreground font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
                      ),
            )}
            aria-current={active ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );

  const announcementBar = showAnnouncement ? (
    <div
      data-chrome-element="announcement"
      className="border-b border-border bg-[hsl(var(--announcement-bg,var(--muted)))] text-[11px] text-[hsl(var(--announcement-fg,var(--foreground)))]"
      style={announcementStyle}
    >
      <div className={cn("container mx-auto px-4 py-2", containerClass)}>
        {announcementHref ? (
          <a href={announcementHref} className="block hover:opacity-90">
            <AnnouncementTicker texts={announcements} />
          </a>
        ) : (
          <AnnouncementTicker texts={announcements} />
        )}
      </div>
    </div>
  ) : null;

  if (layout === "minimal-inline") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto px-4 py-4", containerClass, heightPad)} data-chrome-element="logo">
          <div className="flex min-w-0 items-center gap-4">
            {mobileMenuButton}
            {logoLink}
            <div className="hidden min-w-0 flex-1 lg:block">{navRow}</div>
            {headerSearchEnabled && searchField("hidden max-w-xs lg:block")}
            {actionCluster}
          </div>
          {headerSearchEnabled && searchField("mt-3 lg:hidden")}
        </div>
      </header>
    );
  }

  if (layout === "fashion-centered") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background/95 backdrop-blur")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto px-4 py-4", containerClass, heightPad)}>
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
            <div className="lg:hidden">{mobileMenuButton}</div>
            <div className="min-w-0 justify-self-center px-1 lg:col-start-2 lg:col-end-3">{logoLink}</div>
            <div className="justify-self-end">{actionCluster}</div>
          </div>
          <div className="mt-4 hidden items-center gap-4 border-t border-border pt-3 lg:flex">
            <div className="min-w-0 flex-1">{navRow}</div>
            {headerSearchEnabled && searchField("hidden max-w-sm shrink-0 lg:block xl:max-w-md")}
          </div>
          {headerSearchEnabled && searchField("mx-auto mt-3 max-w-md lg:hidden")}
        </div>
      </header>
    );
  }

  if (layout === "electronics-search-first") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background/98")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto space-y-2 px-4 py-2", containerClass, heightPad)}>
          <div className="flex items-center gap-2">
            {mobileMenuButton}
            {headerSearchEnabled && searchField("flex-1")}
            <div className="hidden shrink-0 sm:block">{actionCluster}</div>
          </div>
          <div className="flex min-w-0 items-center gap-3 pb-1">
            {logoLink}
            <div className="min-w-0 flex-1 overflow-hidden">{navRow}</div>
          </div>
          <div className="flex shrink-0 sm:hidden">{actionCluster}</div>
        </div>
      </header>
    );
  }

  if (layout === "cosmetics-spacious") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background/90 backdrop-blur")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto px-4 py-5", containerClass, heightPad)}>
          <div className="grid min-w-0 grid-cols-[auto_1fr_auto] items-center gap-3 lg:grid-cols-[auto_minmax(0,28rem)_1fr]">
            {mobileMenuButton}
            {logoLink}
            {headerSearchEnabled &&
              searchField(
                "hidden sm:block [&_input]:h-11 [&_input]:rounded-full [&_input]:border-border/70 [&_input]:bg-muted/40",
              )}
            {actionCluster}
          </div>
          {headerSearchEnabled && searchField("mt-4 sm:hidden [&_input]:rounded-full")}
          <div className="mt-4 hidden items-center gap-6 border-t border-border/70 pt-3 lg:flex">
            {presentation.header.showMegaMenu && <MegaMenu categories={categories} />}
            {navRow}
          </div>
        </div>
      </header>
    );
  }

  if (layout === "mega-market-utility") {
    const megaTrigger =
      "inline-flex min-h-10 items-center gap-2 rounded-md bg-[hsl(222,47%,11%)] px-4 text-sm font-medium text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto px-4 py-3", containerClass, heightPad)}>
          <div className="flex min-w-0 items-center gap-3 md:gap-4">
            {mobileMenuButton}
            <div className="shrink-0">{logoLink}</div>
            {headerSearchEnabled &&
              searchField(
                "hidden min-w-0 flex-1 md:block [&_input]:h-11 [&_input]:rounded-full [&_input]:border-border [&_input]:bg-muted/40 [&_input]:pl-10 [&_input]:pr-12",
              )}
            {actionCluster}
          </div>
          {headerSearchEnabled && searchField("mt-3 md:hidden")}
          <div className="mt-3 hidden items-center gap-4 border-t border-border pt-2.5 lg:flex">
            {presentation.header.showMegaMenu && (
              <MegaMenu categories={categories} triggerClassName={megaTrigger} />
            )}
            {navRow}
          </div>
        </div>
      </header>
    );
  }

  if (layout === "studio-centered") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background/95")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto px-4 py-4 md:py-5", containerClass, heightPad)}>
          <div className="hidden min-w-0 items-center lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(8rem,14rem)_minmax(0,1fr)] lg:gap-3">
            <div className="min-w-0 justify-self-start overflow-hidden pr-2">
              <StudioHeaderNav navLinks={navLinks} isNavActive={isNavActive} />
            </div>
            <div className="min-w-0 justify-self-center px-1">{logoLink}</div>
            <div className="flex min-w-0 items-center justify-end gap-1">
              {headerSearchEnabled && (
                <Link
                  href={rewriteHrefForThemeDemo(ROUTES.search, demoCtx)}
                  prefetch={demoPrefetch}
                  className="hidden size-11 items-center justify-center rounded-md text-foreground hover:bg-muted lg:inline-flex"
                  aria-label="Ara"
                >
                  <Search className="size-5" aria-hidden />
                </Link>
              )}
              {actionCluster}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 lg:hidden">
            {mobileMenuButton}
            <div className="min-w-0 flex-1 justify-center">{logoLink}</div>
            {actionCluster}
          </div>
          {headerSearchEnabled && searchField("mt-3 lg:hidden")}
        </div>
      </header>
    );
  }

  if (layout === "sidebar-utility") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background")} style={headerStyle}>
        {announcementBar}
        <div className={cn("flex min-w-0 items-center gap-3 px-4 py-3", heightPad)}>
          {headerSearchEnabled && searchField("min-w-0 flex-1 lg:hidden")}
          {actionCluster}
        </div>
      </header>
    );
  }

  if (layout === "tech-hub-search") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto space-y-3 px-4 py-3", containerClass, heightPad)}>
          <div className="flex min-w-0 items-center gap-3">
            {mobileMenuButton}
            {logoLink}
            {headerSearchEnabled && searchField("hidden min-w-0 flex-1 md:block")}
            {actionCluster}
          </div>
          {headerSearchEnabled && searchField("md:hidden")}
          <div className="hidden gap-2 overflow-x-auto pb-1 lg:flex">
            {navLinks[0]?.href === ROUTES.home && navLinks[1]?.href === ROUTES.about ? (
              <Link
                href={ROUTES.about}
                aria-current={isNavActive(ROUTES.about) ? "page" : undefined}
                className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium hover:border-primary/50"
              >
                {navLinks[1]?.label}
              </Link>
            ) : null}
            {categories.filter((category) => !category.parent).slice(0, 8).map((category) => {
              const Icon = getCategoryIcon(category.isim);
              return (
                <Link
                  key={category.id}
                  href={rewriteHrefForThemeDemo(ROUTES.category(category.slug ?? String(category.id)), demoCtx)}
                  prefetch={demoPrefetch}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-medium hover:border-primary/50"
                >
                  <Icon className="size-4 text-primary" aria-hidden />
                  {category.isim}
                </Link>
              );
            })}
            {navLinks.at(-1)?.href === ROUTES.about && navLinks[1]?.href !== ROUTES.about ? (
              <Link
                href={ROUTES.about}
                aria-current={isNavActive(ROUTES.about) ? "page" : undefined}
                className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium hover:border-primary/50"
              >
                {navLinks.at(-1)?.label}
              </Link>
            ) : null}
          </div>
        </div>
      </header>
    );
  }

  if (layout === "boutique-wordmark") {
    return (
      <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background/95")} style={headerStyle}>
        {announcementBar}
        <div className={cn("container mx-auto px-4 py-5", containerClass, heightPad)}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div className="min-w-0 justify-self-start">{mobileMenuButton}</div>
            <div className="justify-self-center">{logoLink}</div>
            <div className="flex min-w-0 items-center justify-end gap-1">
              {headerSearchEnabled && (
                <Link
                  href={rewriteHrefForThemeDemo(ROUTES.search, demoCtx)}
                  prefetch={demoPrefetch}
                  className="hidden size-11 items-center justify-center rounded-md text-foreground hover:bg-muted lg:inline-flex"
                  aria-label="Ara"
                >
                  <Search className="size-5" aria-hidden />
                </Link>
              )}
              {actionCluster}
            </div>
          </div>
          <div className="mt-4 hidden items-center justify-center gap-8 lg:flex">{navRow}</div>
          {headerSearchEnabled && searchField("mt-3 lg:hidden")}
        </div>
      </header>
    );
  }

  // modern-commercial (default)
  return (
    <header data-chrome-element="header" className={cn(stickyClass, borderClass, "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/90")} style={headerStyle}>
      {showAnnouncement && (
        <div
          data-chrome-element="announcement"
          className="border-b border-border bg-[hsl(var(--announcement-bg,var(--topbar-bg)))] text-[11px] text-[hsl(var(--announcement-fg,var(--topbar-fg)))]"
          style={announcementStyle}
        >
          <div className={cn("container mx-auto flex h-8 items-center justify-between gap-x-4 px-4", containerClass)}>
            <p className="hidden shrink-0 uppercase tracking-[0.14em] sm:block">{brandKicker}</p>
            {announcementHref ? (
              <a href={announcementHref} className="min-w-0 flex-1 hover:opacity-90">
                <AnnouncementTicker texts={announcements} />
              </a>
            ) : (
              <AnnouncementTicker texts={announcements} />
            )}
          </div>
        </div>
      )}
      <div className={cn("container mx-auto px-4 py-3", containerClass, heightPad)}>
        <div className="grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] items-center gap-1 sm:gap-3 lg:grid-cols-[auto_minmax(0,28rem)_1fr] lg:gap-6">
          {mobileMenuButton}
          {logoLink}
          {headerSearchEnabled && searchField("hidden max-w-none sm:block lg:mx-0 lg:max-w-[28rem]")}
          {actionCluster}
        </div>
        {headerSearchEnabled && searchField("mt-3 sm:hidden")}
        <div className="mt-3 hidden items-center gap-6 border-t border-border pt-2.5 lg:flex">
          {presentation.header.showMegaMenu && <MegaMenu categories={categories} />}
          {navRow}
        </div>
      </div>
    </header>
  );
}