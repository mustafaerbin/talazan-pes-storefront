"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { HeroSlideMedia } from "@/components/home/hero-slide-media";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ROUTES } from "@/config/constants";
import { secondaryCampaignSlides, slideKey } from "@/lib/hero-campaign-slides";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { useThemePresentation } from "@/themes/provider";
import { cn } from "@/lib/utils";
import type { FirmaKategoriDto, FirmaUrunDto, HeroSlide, HomeSection, StoreConfigDto } from "@/types/api";

interface HeroSectionProps {
  section: HomeSection;
  config: StoreConfigDto;
  categories: FirmaKategoriDto[];
  featured: FirmaUrunDto[];
  builderPreview?: boolean;
}

function resolveHeroLayout(themeLayout: string, sectionLayout?: unknown): string {
  switch (sectionLayout) {
    case "slider":
      return "campaign-split";
    case "split":
      return "soft-split";
    case "single":
      return "editorial-stack";
    case "overlay":
      return "editorial-overlay";
    default:
      return themeLayout;
  }
}

function buildSlides(section: HomeSection, config: StoreConfigDto, featured: FirmaUrunDto[]): HeroSlide[] {
  const configured = section.ayarlar?.slides;
  if (configured?.length) return configured;

  const productSlides = featured.slice(0, 3).map((product) => ({
    baslik: product.isim,
    altBaslik: section.altBaslik ?? config.ayarlar?.siteAciklama,
    ctaMetin: "Koleksiyonu keşfet",
    ctaUrl: ROUTES.product(product.slug ?? String(product.id)),
    resimUrl: resolveStoreMediaUrl(product.resim) ?? product.resim,
  }));

  if (productSlides.length) return productSlides;

  return [
    {
      baslik: section.baslik || config.ayarlar?.siteBaslik || config.firmaIsim,
      altBaslik: section.altBaslik ?? config.ayarlar?.siteAciklama,
      ctaMetin: "Koleksiyonu keşfet",
      ctaUrl: ROUTES.search,
    },
  ];
}

export function HeroSection({ section, config, featured, builderPreview }: HeroSectionProps) {
  const slides = useMemo(
    () => buildSlides(section, config, featured),
    [section, config, featured],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPaused, setAutoPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const rotationPaused = autoPaused || focusPaused;

  const presentation = useThemePresentation();
  const demoNav = useThemeDemoNavigation();
  const storefrontHref = (href: string) => (demoNav ? demoNav.resolveHref(href) : href);
  const demoPrefetch = demoNav ? false : undefined;
  const heroLayout = resolveHeroLayout(presentation.hero.layout, section.ayarlar?.layout);

  useEffect(() => {
    const autoplay = section.ayarlar?.autoplay !== false;
    if (!autoplay || slides.length <= 1 || rotationPaused) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    const interval = Math.min(15000, Math.max(4000, Number(section.ayarlar?.autoplayMs ?? 7000)));
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [slides.length, rotationPaused, section.ayarlar?.autoplay, section.ayarlar?.autoplayMs]);

  const activeSlide = slides[activeIndex] ?? slides[0];
  const secondarySlides = useMemo(
    () => secondaryCampaignSlides(slides, activeIndex, 2),
    [slides, activeIndex],
  );
  if (!activeSlide) return null;

  const kickerParts = [config.ayarlar?.siteBaslik?.trim(), config.firmaIsim?.trim()].filter(
    (v): v is string => Boolean(v),
  );
  const kickerUnique = kickerParts.filter(
    (value, index, list) => list.findIndex((item) => item.toLocaleLowerCase("tr") === value.toLocaleLowerCase("tr")) === index,
  );
  const kicker = kickerUnique.length <= 1 ? kickerUnique[0] ?? "" : kickerUnique.join(" · ");

  const textAlign = section.ayarlar?.textAlign;
  const overlayIntensity = Math.min(80, Math.max(0, Number(section.ayarlar?.overlayIntensity ?? 55)));
  const copyBlock = (
    <div
      className={cn(
        "flex flex-col justify-center px-6 py-10 sm:px-10",
        textAlign === "center" && "items-center text-center",
        textAlign === "right" && "items-end text-right",
        heroLayout === "editorial-overlay" &&
          "relative z-10 max-w-2xl justify-end pb-12 pt-32 text-white [&_p]:text-white/80",
        heroLayout === "product-compact" && "py-8 lg:px-10",
        heroLayout === "soft-split" && "lg:px-12",
        heroLayout === "editorial-stack" && "lg:px-16",
        heroLayout === "campaign-split" && "lg:px-16",
        heroLayout === "mega-market-campaign" && "py-8 sm:px-8",
        heroLayout === "studio-editorial" && "relative z-10 max-w-xl py-8 pr-2 text-white sm:px-10 sm:py-12 md:py-14",
      )}
    >
      {kicker && (
        <p
          className={cn(
            "theme-section-title text-[11px] font-medium uppercase tracking-[0.16em] text-[hsl(var(--hero-subtle-fg))]",
            heroLayout === "mega-market-campaign" && "!text-primary",
            heroLayout === "studio-editorial" && "!text-white/80",
          )}
        >
          {kicker}
        </p>
      )}
      <h1
        className={cn(
          "mt-4 max-w-xl font-semibold leading-tight tracking-tight",
          heroLayout === "editorial-overlay"
            ? "text-3xl uppercase tracking-[0.08em] text-[hsl(var(--hero-fg))] sm:text-5xl"
            : "text-[1.75rem] sm:text-4xl",
          heroLayout === "editorial-stack" && "max-w-2xl text-[2rem] sm:text-[2.5rem]",
          heroLayout === "mega-market-campaign" && "text-[2rem] font-bold text-[hsl(222,47%,11%)] sm:text-[2.35rem]",
          heroLayout === "studio-editorial" &&
            "font-[family-name:var(--font-display)] text-4xl font-normal italic leading-tight sm:text-5xl md:text-[3.25rem]",
        )}
      >
        {activeSlide.baslik}
      </h1>
      {activeSlide.altBaslik && (
        <p
          className={cn(
            "mt-4 max-w-md text-sm leading-relaxed text-[hsl(var(--hero-muted-fg))] sm:text-[15px]",
            heroLayout === "mega-market-campaign" && "text-slate-600",
            heroLayout === "studio-editorial" && "text-white/85",
          )}
        >
          {activeSlide.altBaslik}
        </p>
      )}
      {activeSlide.ctaUrl && (
        <div className="mt-8">
          <Link
            href={storefrontHref(activeSlide.ctaUrl)}
            prefetch={demoPrefetch}
            className={cn(
              "inline-flex h-11 items-center gap-2 px-5 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              heroLayout === "mega-market-campaign" &&
                "rounded-md bg-primary text-primary-foreground shadow-sm hover:opacity-100",
              heroLayout === "studio-editorial" &&
                "border-b border-white/80 bg-transparent pb-1 text-white underline-offset-4 hover:underline",
              heroLayout !== "mega-market-campaign" &&
                heroLayout !== "studio-editorial" &&
                "bg-brand-accent text-brand-accent-foreground focus-visible:ring-[hsl(var(--hero-fg))] focus-visible:ring-offset-[hsl(var(--hero-bg))]",
            )}
          >
            {activeSlide.ctaMetin ?? "Koleksiyonu keşfet"}
            <span aria-hidden>{heroLayout === "studio-editorial" ? "↗" : "→"}</span>
          </Link>
        </div>
      )}
    </div>
  );

  const slideSrc = resolveStoreMediaUrl(activeSlide.resimUrl);
  const mobileSrc = resolveStoreMediaUrl(activeSlide.mobileResimUrl);
  if (builderPreview && !section.ayarlar?.slides?.length) {
    return (
      <div className="container mx-auto my-6 border border-dashed border-primary/40 bg-muted/30 px-6 py-16 text-center text-sm text-muted-foreground">
        Slider görseli ekleyin
      </div>
    );
  }

  const imagePane = (
    <div
      className={cn(
        "relative overflow-hidden bg-[hsl(var(--hero-bg))]",
        heroLayout === "editorial-stack" && "min-h-[220px] w-full max-h-[min(420px,50vh)]",
        heroLayout === "campaign-split" && "min-h-[220px] md:min-h-[320px]",
        heroLayout === "editorial-overlay" && "absolute inset-0 min-h-full",
        heroLayout === "product-compact" && "min-h-[220px] md:min-h-full",
        heroLayout === "soft-split" && "min-h-[260px] md:min-h-full",
        heroLayout === "mega-market-campaign" && "absolute inset-0 h-full min-h-full w-full",
        heroLayout === "studio-editorial" && "h-full min-h-full w-full",
        heroLayout === "sidebar-promo" && "min-h-[220px] md:min-h-full",
        heroLayout === "tech-hub-feature" && "min-h-[220px] md:min-h-full",
        heroLayout === "boutique-dual" && "absolute inset-0 min-h-full",
      )}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="absolute inset-0"
          aria-hidden
        >
          <HeroSlideMedia src={slideSrc} mobileSrc={mobileSrc} layout={heroLayout} priority={activeIndex === 0} />
        </motion.div>
      </AnimatePresence>
      {slides.length > 1 && heroLayout !== "editorial-stack" && (
        <>
          <button
            type="button"
            className={cn(
              "absolute z-10 flex size-9 items-center justify-center rounded-full bg-white/90 text-[#242424] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:size-10",
              heroLayout === "studio-editorial" ? "left-2 top-2 sm:left-3 sm:top-3" : "left-3 top-3",
            )}
            onClick={() => setAutoPaused((v) => !v)}
            aria-pressed={rotationPaused}
            aria-label={rotationPaused ? "Slayt geçişini sürdür" : "Slayt geçişini duraklat"}
          >
            {rotationPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
          <button
            type="button"
            className={cn(
              "absolute z-10 flex size-9 items-center justify-center rounded-full bg-white/90 text-[#242424] shadow-sm sm:size-10",
              heroLayout === "mega-market-campaign" && "bottom-4 right-16",
              heroLayout === "studio-editorial" && "bottom-3 left-3 top-auto translate-y-0 sm:bottom-4 sm:left-4",
              heroLayout !== "mega-market-campaign" &&
                heroLayout !== "studio-editorial" &&
                "left-4 top-1/2 -translate-y-1/2",
            )}
            onClick={() => setActiveIndex((activeIndex - 1 + slides.length) % slides.length)}
            aria-label="Önceki slayt"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            className={cn(
              "absolute z-10 flex size-9 items-center justify-center rounded-full bg-white/90 text-[#242424] shadow-sm sm:size-10",
              heroLayout === "mega-market-campaign" && "bottom-4 right-4",
              heroLayout === "studio-editorial" && "bottom-3 right-3 top-auto translate-y-0 sm:bottom-4 sm:right-4",
              heroLayout !== "mega-market-campaign" &&
                heroLayout !== "studio-editorial" &&
                "right-4 top-1/2 -translate-y-1/2",
            )}
            onClick={() => setActiveIndex((activeIndex + 1) % slides.length)}
            aria-label="Sonraki slayt"
          >
            <ChevronRight className="size-5" />
          </button>
          <p className="sr-only" aria-live="polite">
            Slayt {activeIndex + 1} / {slides.length}: {activeSlide.baslik}
          </p>
        </>
      )}
    </div>
  );

  return (
    <section
      ref={sectionRef}
      className={cn(
        "theme-hero bg-[hsl(var(--hero-bg))] text-[hsl(var(--hero-fg))]",
        heroLayout === "editorial-overlay" && "relative overflow-hidden",
        heroLayout === "soft-split" && "bg-background px-0 py-2",
        (heroLayout === "tech-hub-feature" || heroLayout === "boutique-dual") &&
          "bg-background text-foreground [--hero-fg:var(--foreground)] [--hero-muted-fg:var(--muted-foreground)] [--hero-subtle-fg:var(--muted-foreground)]",
      )}
      aria-roledescription="carousel"
      aria-label="Öne çıkan vitrin"
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!next || !sectionRef.current?.contains(next)) {
          setFocusPaused(false);
        }
      }}
    >
      {heroLayout === "editorial-overlay" ? (
        <>
          {imagePane}
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(to top, rgba(0,0,0,${overlayIntensity / 100}), rgba(0,0,0,${overlayIntensity / 220}))` }}
            aria-hidden
          />
          <div className="relative mx-auto flex min-h-[min(520px,72vh)] max-w-6xl flex-col justify-end px-4 text-[hsl(var(--hero-fg))]">
            {copyBlock}
          </div>
        </>
      ) : heroLayout === "editorial-stack" ? (
        <div className="mx-auto flex max-w-5xl flex-col">
          {copyBlock}
          {imagePane}
        </div>
      ) : heroLayout === "mega-market-campaign" ? (
        <div className="container mx-auto grid gap-3 px-4 py-3 lg:grid-cols-[minmax(0,1.65fr)_minmax(14rem,0.75fr)]">
          <div className="relative min-h-[320px] overflow-hidden rounded-[var(--radius-hero)] bg-[hsl(var(--hero-bg))] md:min-h-[400px]">
            <div className="absolute inset-0">{imagePane}</div>
            <div
              className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/82 to-white/10 md:max-w-[62%]"
              aria-hidden
            />
            <div className="relative z-10 flex h-full max-w-xl flex-col justify-center">{copyBlock}</div>
          </div>
          <div className="grid gap-3">
            {secondarySlides.map((slide, index) => {
              const secondarySrc = resolveStoreMediaUrl(slide.resimUrl);
              return (
                <Link
                  key={slideKey(slide, index)}
                  href={storefrontHref(slide.ctaUrl || ROUTES.search)}
                  prefetch={demoPrefetch}
                  className="group relative flex min-h-[9.5rem] flex-col justify-end overflow-hidden rounded-[var(--radius-hero)] bg-secondary p-4 md:min-h-[11.5rem]"
                >
                  {secondarySrc ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={secondarySrc}
                      alt=""
                      className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : null}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" aria-hidden />
                  <span className="relative z-10 text-sm font-semibold text-white">{slide.baslik}</span>
                  {slide.altBaslik ? <span className="relative z-10 mt-1 text-xs text-white/85">{slide.altBaslik}</span> : null}
                </Link>
              );
            })}
            {secondarySlides.length === 0 &&
              featured.slice(0, 2).map((product, index) => {
                const img = resolveStoreMediaUrl(product.resim);
                return (
                  <Link
                    key={product.id}
                    href={storefrontHref(ROUTES.product(product.slug ?? String(product.id)))}
                    prefetch={demoPrefetch}
                    className="group relative flex min-h-[9.5rem] flex-col justify-end overflow-hidden rounded-[var(--radius-hero)] bg-secondary p-4 md:min-h-[11.5rem]"
                  >
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img} alt="" className="absolute inset-0 size-full object-cover" />
                    ) : null}
                    <span className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" aria-hidden />
                    <span className="relative z-10 text-sm font-semibold text-white">{product.isim}</span>
                  </Link>
                );
              })}
          </div>
        </div>
      ) : heroLayout === "studio-editorial" ? (
        <div className="relative min-h-[min(52vh,420px)] w-full max-w-full overflow-hidden sm:min-h-[min(58vh,480px)] md:min-h-[min(68vh,560px)]">
          <div className="absolute inset-0 min-h-[inherit]">
            <div className="relative h-full min-h-[inherit] w-full">{imagePane}</div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/45 to-black/25 md:bg-gradient-to-r md:from-black/60 md:via-black/30 md:to-transparent" aria-hidden />
          <div className="relative mx-auto flex min-h-[inherit] max-w-6xl flex-col justify-center px-4 md:px-10">
            {copyBlock}
          </div>
        </div>
      ) : heroLayout === "sidebar-promo" ? (
        <div className="grid overflow-hidden bg-[hsl(var(--hero-bg))] md:min-h-[360px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {copyBlock}
          {imagePane}
        </div>
      ) : heroLayout === "tech-hub-feature" ? (
        <div className="container mx-auto grid gap-3 px-4 py-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(14rem,0.7fr)]">
          <div className="grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-2 md:min-h-[340px]">
            {copyBlock}
            {imagePane}
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            {(slides.slice(1, 3).length ? slides.slice(1, 3) : featured.slice(0, 2).map((product) => ({
              baslik: product.isim,
              altBaslik: product.firmaKategoriIsim,
              ctaUrl: ROUTES.product(product.slug ?? String(product.id)),
            }))).map((slide, index) => (
              <Link
                key={`${slide.baslik}-${index}`}
                href={storefrontHref(slide.ctaUrl || ROUTES.search)}
                prefetch={demoPrefetch}
                className="flex min-h-[96px] flex-col justify-center rounded-xl border border-border bg-card px-4 py-3"
              >
                <span className="text-sm font-semibold">{slide.baslik}</span>
                {slide.altBaslik ? <span className="mt-1 text-xs text-muted-foreground">{slide.altBaslik}</span> : null}
              </Link>
            ))}
          </div>
        </div>
      ) : heroLayout === "boutique-dual" ? (
        <div className="container mx-auto grid gap-4 px-4 py-6 md:grid-cols-2">
          {(slides.length >= 2 ? slides.slice(0, 2) : [slides[0], slides[0]]).map((slide, index) => {
            const panelSrc = resolveStoreMediaUrl(slide?.resimUrl);
            const panelMobileSrc = resolveStoreMediaUrl(slide?.mobileResimUrl);
            return (
              <Link
                key={`${slide?.baslik}-${index}`}
                href={storefrontHref(slide?.ctaUrl || ROUTES.search)}
                prefetch={demoPrefetch}
                className="relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-2xl bg-[hsl(var(--hero-bg))] p-6 md:min-h-[380px]"
              >
                <div className="absolute inset-0">
                  <HeroSlideMedia src={panelSrc} mobileSrc={panelMobileSrc} layout="boutique-dual" priority={index === 0} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/20" aria-hidden />
                <div className="relative z-10 max-w-sm text-foreground">
                  <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{slide?.baslik}</h2>
                  {slide?.altBaslik ? <p className="mt-2 text-sm text-muted-foreground">{slide.altBaslik}</p> : null}
                  <span className="mt-4 inline-flex text-sm font-medium">{slide?.ctaMetin ?? "Keşfet"} →</span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div
          className={cn(
            heroLayout === "campaign-split" && "grid md:min-h-[420px] md:grid-cols-2 lg:min-h-[460px]",
            heroLayout === "product-compact" && "grid md:min-h-[340px] md:grid-cols-[2fr_3fr]",
            heroLayout === "soft-split" &&
              "mx-4 grid overflow-hidden rounded-[1.25rem] bg-[hsl(var(--hero-bg))] md:min-h-[400px] md:grid-cols-2 lg:mx-8",
          )}
        >
          {copyBlock}
          {imagePane}
        </div>
      )}
    </section>
  );
}