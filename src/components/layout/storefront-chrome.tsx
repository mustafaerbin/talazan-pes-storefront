"use client";

import { Suspense, useState } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteSidebar } from "@/components/layout/site-sidebar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useThemePresentation } from "@/themes/provider";
import type { FirmaKategoriDto, StoreConfigDto } from "@/types/api";
import { Menu, X } from "lucide-react";

interface StorefrontChromeProps {
  config: StoreConfigDto;
  categories: FirmaKategoriDto[];
  children: React.ReactNode;
  mainClassName?: string;
}

export function StorefrontChrome({
  config,
  categories,
  children,
  mainClassName,
}: StorefrontChromeProps) {
  const presentation = useThemePresentation();
  const sidebarNav = presentation.shell.nav === "sidebar";
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!sidebarNav) {
    return (
      <div className="flex min-h-screen flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-background focus:px-3 focus:py-2">
          İçeriğe geç
        </a>
        <Suspense fallback={<div className="h-28 border-b border-border bg-card" />}>
          <SiteHeader config={config} categories={categories} />
        </Suspense>
        <main id="main-content" className={mainClassName ?? "min-w-0 flex-1"}>
          {children}
        </main>
        <SiteFooter config={config} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background" data-nav-architecture="sidebar">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-background focus:px-3 focus:py-2">
        İçeriğe geç
      </a>
      <div className="sticky top-0 hidden h-screen w-[17.5rem] shrink-0 overflow-hidden border-r border-border lg:block">
        <Suspense fallback={<div className="h-full bg-card" />}>
          <SiteSidebar config={config} categories={categories} />
        </Suspense>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2 lg:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label="Menüyü aç"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <span className="truncate text-sm font-medium">{config.ayarlar?.siteBaslik ?? config.firmaIsim}</span>
        </div>
        <Suspense fallback={<div className="h-16 border-b border-border bg-card" />}>
          <SiteHeader config={config} categories={categories} />
        </Suspense>
        <main id="main-content" className={mainClassName ?? "min-w-0 flex-1"}>
          {children}
        </main>
        <SiteFooter config={config} />
      </div>
      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent
          className="fixed inset-y-0 left-0 top-0 flex h-full max-h-dvh w-[min(100vw,20rem)] max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden border-r p-0 sm:rounded-none lg:hidden"
          aria-describedby={undefined}
        >
          <DialogHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3 text-left">
            <DialogTitle>Menü</DialogTitle>
            <Button type="button" variant="ghost" size="icon" aria-label="Menüyü kapat" onClick={() => setDrawerOpen(false)}>
              <X className="size-5" />
            </Button>
          </DialogHeader>
          <Suspense fallback={null}>
            <SiteSidebar config={config} categories={categories} onNavigate={() => setDrawerOpen(false)} />
          </Suspense>
        </DialogContent>
      </Dialog>
    </div>
  );
}
