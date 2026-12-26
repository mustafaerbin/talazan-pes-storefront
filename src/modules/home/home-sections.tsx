"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroSection } from "@/components/home/hero-section";
import { CategoryGrid } from "@/components/home/category-grid";
import { PromotionBanner } from "@/components/home/promotion-banner";
import { FeaturesSection } from "@/components/home/features-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { SectionHeader } from "@/components/home/section-header";
import { BrandShowcase } from "@/components/home/brand-showcase";
import { ReviewsSection } from "@/components/home/reviews-section";
import { ImageTextSection } from "@/components/home/image-text-section";
import { AnnouncementSection } from "@/components/home/announcement-section";
import { FaqHomeSection } from "@/components/home/faq-home-section";
import { ProcessStepsSection } from "@/components/home/process-steps-section";
import {
  ButtonBlock,
  ButtonGroupBlock,
  HeadingBlock,
  InfoBoxBlock,
  PhotoGalleryBlock,
  RichTextBlock,
  SingleImageBlock,
  VideoBlock,
} from "@/components/home/content-blocks-section";
import { BuilderSectionPlaceholder } from "@/components/home/section-placeholder";
import { ProductCard } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/ui/skeleton-loaders";
import { LABELS, ROUTES } from "@/config/constants";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { balanceGridClass } from "@/lib/balanced-grid";
import { StudioEditorialFeatures } from "@/components/home/studio-editorial-features";
import { useThemeCode, useThemePresentation } from "@/themes/provider";
import { useStorefrontHref, useThemeDemoNavigation } from "@/lib/theme-demo/theme-demo-navigation";
import { cn } from "@/lib/utils";
import {
  boundedLimit,
  isSafeHref,
  isSupportedProductSource,
  settingBoolean,
  settingString,
} from "@/lib/home-section-contract";
import { sectionHasRenderableButtonGroup } from "@/lib/homepage-button-normalize";
import { faqSource, parseFaqItems, parseProcessSteps, processStepsHaveContent } from "@/lib/home-faq-process";
import type { CategoryCover } from "@/types/api";
import type {
  FirmaKategoriDto,
  FirmaMarkaDto,
  FirmaUrunDto,
  HomeProductPools,
  HomeSection,
  HomepageSectionData,
  ProductCarouselSource,
  PromotionCard,
  StoreConfigDto,
  TrustItem,
} from "@/types/api";

export interface HomeSectionBuilderChrome {
  selectedSectionId?: string | null;
  onSelectSection?: (sectionId: string) => void;
}

interface HomeSectionsProps {
  firmaId: number;
  config: StoreConfigDto;
  sections: HomeSection[];
  explicitlyEmpty?: boolean;
  productPools: HomeProductPools;
  categories: FirmaKategoriDto[];
  brands: FirmaMarkaDto[];
  loading?: boolean;
  builderChrome?: HomeSectionBuilderChrome;
  sectionData?: HomepageSectionData;
}

const SECTION_LABELS: Record<string, string> = {
  hero: "Hero / Slider",
  categories: "Kategoriler",
  product_carousel: "Ürün vitrini",
  featured: "Öne çıkan ürünler",
  banner: "Kampanya banner",
  promotion: "Promosyon",
  brands: "Markalar",
  features: "Mağaza bilgileri",
  reviews: "Müşteri yorumları",
  image_text: "Görsel ve metin",
  announcement: "Duyuru",
  newsletter: "Bülten",
  spacer: "Boşluk",
  divider: "Ayırıcı",
  faq: "Sıkça Sorulan Sorular",
  process_steps: "4 Kolay Adım",
};

function sectionDisplayName(section: HomeSection): string {
  return section.baslik?.trim() || SECTION_LABELS[section.type] || "Bölüm";
}

function SectionBuilderShell({
  sectionId,
  selected,
  hidden,
  onSelect,
  children,
}: {
  sectionId: string;
  selected: boolean;
  hidden?: boolean;
  onSelect?: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <div
      data-home-section-id={sectionId}
      data-home-section-hidden={hidden ? "true" : undefined}
      className={
        selected
          ? "relative ring-2 ring-primary ring-offset-2 ring-offset-background"
          : onSelect
            ? "relative cursor-pointer hover:ring-1 hover:ring-primary/40"
            : undefined
      }
      onClick={onSelect ? () => onSelect(sectionId) : undefined}
      onKeyDown={
        onSelect
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(sectionId);
              }
            }
          : undefined
      }
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
    >
      {hidden ? (
        <div className="pointer-events-none absolute left-3 top-3 z-10 rounded bg-foreground/80 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-background">
          Gizli bölüm
        </div>
      ) : null}
      <div className={hidden ? "opacity-50" : undefined}>{children}</div>
    </div>
  );
}

function HomeProductFeed({
  title,
  subtitle,
  viewAllHref,
  products,
  loading = false,
  layout,
}: {
  title: string;
  subtitle?: string;
  viewAllHref: string;
  products: FirmaUrunDto[];
  loading?: boolean;
  layout?: string;
}) {
  const { addProduct } = useAddToCart();
  const presentation = useThemePresentation();
  if (!loading && products.length === 0) return null;

  const gridClass =
    layout === "carousel"
      ? "flex gap-4 overflow-x-auto pb-2"
      : balanceGridClass(presentation.collection.gridClass, products.length);

  return (
    <section className="space-y-6">
      <SectionHeader title={title} subtitle={subtitle} href={viewAllHref} linkLabel="Tüm ürünleri gör" />
      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : (
        <div className={gridClass}>
          {products.map((product) => (
            <div key={product.id} className={layout === "carousel" ? "w-44 shrink-0 sm:w-56" : undefined}>
              <ProductCard product={product} onAddToCart={addProduct} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function resolveProducts(
  section: HomeSection,
  pools: HomeProductPools,
  sectionData: HomepageSectionData | undefined,
  limit: number,
): FirmaUrunDto[] {
  const source = (section.ayarlar?.source as ProductCarouselSource | undefined) ?? "featured";
  if (sectionData?.productsBySection[section.id]) {
    return sectionData.productsBySection[section.id]!.slice(0, limit);
  }
  if (!isSupportedProductSource(source)) {
    return [];
  }
  const pool = pools[mapSourceToPoolKey(source)] ?? [];
  return pool.slice(0, limit);
}

function mapSourceToPoolKey(source: ProductCarouselSource): keyof HomeProductPools {
  const map: Record<ProductCarouselSource, keyof HomeProductPools> = {
    featured: "featured",
    new_arrivals: "newArrivals",
    best_sellers: "bestSellers",
    discounted: "discounted",
    trending: "trending",
    recommended: "recommended",
    flash_sale: "flashSale",
    category: "featured",
    manual: "featured",
  };
  return map[source];
}

function viewAllForSource(source?: ProductCarouselSource, custom?: string): string {
  if (isSafeHref(custom)) return custom!;
  switch (source) {
    case "new_arrivals":
      return ROUTES.catalog("yeni");
    case "discounted":
      return ROUTES.catalog("indirimli");
    default:
      return ROUTES.search;
  }
}

function trustItems(section: HomeSection): TrustItem[] {
  const raw = section.ayarlar?.items;
  if (!Array.isArray(raw)) return [];
  const items: TrustItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const row = item as { baslik?: unknown; aciklama?: unknown };
    if (typeof row.baslik !== "string" || !row.baslik.trim()) continue;
    items.push({
      baslik: row.baslik.trim(),
      aciklama: typeof row.aciklama === "string" ? row.aciklama : undefined,
    });
  }
  return items;
}

export function HomeSections({
  config,
  sections,
  explicitlyEmpty = false,
  productPools,
  categories,
  brands,
  loading,
  builderChrome,
  sectionData,
}: HomeSectionsProps) {
  const builderPreview = Boolean(builderChrome);
  const demoNav = useThemeDemoNavigation();
  const themeCode = useThemeCode();
  const resolveViewAll = (source?: ProductCarouselSource, custom?: string) => {
    const raw = viewAllForSource(source, custom);
    return demoNav ? demoNav.resolveHref(raw) : raw;
  };
  const emptySearch = useStorefrontHref(ROUTES.search);
  const emptyCatalog = useStorefrontHref(ROUTES.catalog("yeni"));
  const premiumRhythm = themeCode === "mega-market" || themeCode === "studio" || themeCode === "sidebar";
  useEffect(() => {
    document.documentElement.setAttribute("data-storefront-ready", "true");
    return () => {
      document.documentElement.removeAttribute("data-storefront-ready");
    };
  }, [sections]);
  const activeSections = sections.filter((section) => section.aktif);
  const previewSections = builderPreview ? sections : activeSections;
  const wrap = (section: HomeSection, node: ReactNode) => {
    const spacing = settingString(section, "spacing");
    const background = settingString(section, "background");
    const framed = (
      <div
        className={cn(
          spacing === "sm" && "py-2",
          spacing === "lg" && "py-8",
          background === "muted" && "bg-muted/40",
          background === "card" && "bg-card",
        )}
      >
        {node}
      </div>
    );
    return builderChrome?.onSelectSection ? (
      <SectionBuilderShell
        sectionId={section.id}
        selected={builderChrome.selectedSectionId === section.id}
        hidden={!section.aktif}
        onSelect={builderChrome.onSelectSection}
      >
        {framed}
      </SectionBuilderShell>
    ) : (
      framed
    );
  };

  const placeholder = (section: HomeSection, label: string) =>
    builderPreview ? (
      <BuilderSectionPlaceholder sectionName={sectionDisplayName(section)} label={label} />
    ) : null;

  if (explicitlyEmpty && activeSections.length === 0 && !builderPreview) {
    return (
      <section className="container mx-auto px-4 py-8 md:py-10" aria-labelledby="home-empty-title">
        <div className="mx-auto max-w-xl rounded-[var(--radius-card)] border border-border bg-card px-6 py-8 text-center shadow-[var(--shadow-soft)] md:px-10 md:py-9">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {config.firmaIsim}
          </p>
          <h1 id="home-empty-title" className="mt-3 text-2xl font-semibold tracking-tight text-foreground md:text-[1.75rem]">
            Alışverişe başlayın
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            Ürünlerimizi katalogdan keşfedebilir, kategorilere göz atabilir veya arama yapabilirsiniz.
          </p>
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Button asChild className="h-11 w-full sm:w-auto">
              <Link href={emptySearch.href} prefetch={emptySearch.prefetch}>
                {LABELS.allProducts}
                <ArrowRight className="ml-1 size-4" aria-hidden />
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-11 w-full sm:w-auto">
              <Link href={emptyCatalog.href} prefetch={emptyCatalog.prefetch}>{LABELS.newArrivals}</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="theme-home-stack min-w-0 max-w-full pb-10 md:pb-12">
      {previewSections.map((section) => {
        switch (section.type) {
          case "hero": {
            const slides = Array.isArray(section.ayarlar?.slides) ? section.ayarlar.slides : [];
            const hasSlideImage = slides.some(
              (slide) => slide && typeof slide === "object" && Boolean((slide as { resimUrl?: string }).resimUrl),
            );
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  builderPreview && !hasSlideImage ? (
                    placeholder(section, "Slider görseli ekleyin")
                  ) : (
                    <HeroSection
                      section={section}
                      config={config}
                      categories={categories}
                      featured={productPools.featured}
                      builderPreview={builderPreview}
                    />
                  ),
                )}
              </div>
            );
          }

          case "featured":
          case "product_carousel": {
            const source = (section.ayarlar?.source as ProductCarouselSource | undefined) ?? "featured";
            const limit = boundedLimit(section, 12);
            const products = resolveProducts(section, productPools, sectionData, limit);
            return (
              <div key={section.id} className={cn("container mx-auto px-4", premiumRhythm ? "py-2 md:py-3" : "py-12")}>
                {wrap(
                  section,
                  products.length || loading ? (
                    <HomeProductFeed
                      title={section.baslik ?? "Ürünleri keşfedin"}
                      subtitle={section.altBaslik}
                      viewAllHref={resolveViewAll(source, settingString(section, "viewAllUrl"))}
                      products={products}
                      loading={loading}
                      layout={settingString(section, "layout") ?? "grid"}
                    />
                  ) : (
                    placeholder(
                      section,
                      isSupportedProductSource(source)
                        ? "Bu kaynakta yayınlanmış ürün yok"
                        : "Bu ürün kaynağı güvenilir veri olmadığı için kapalı",
                    )
                  ),
                )}
              </div>
            );
          }

          case "categories": {
            const filtered = filterCategoriesForSection(categories, section);
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  filtered.length ? (
                    <CategoryGrid
                      categories={filtered}
                      title={section.baslik ?? LABELS.categories}
                      subtitle={section.altBaslik}
                      layoutOverride={settingString(section, "layout")}
                      limit={boundedLimit(section, 8)}
                      covers={Array.isArray(section.ayarlar?.categoryCovers) ? (section.ayarlar?.categoryCovers as CategoryCover[]) : []}
                    />
                  ) : (
                    placeholder(section, "Kategori seçin")
                  ),
                )}
              </div>
            );
          }

          case "brands":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  brands.length ? (
                    <BrandShowcase
                      brands={brands}
                      title={section.baslik ?? LABELS.brands}
                      subtitle={section.altBaslik}
                      limit={boundedLimit(section, 12)}
                      layout={settingString(section, "layout") === "names" ? "names" : "logos"}
                    />
                  ) : (
                    placeholder(section, "Vitrinde marka yok")
                  ),
                )}
              </div>
            );

          case "banner":
          case "promotion": {
            const promotions = ((section.ayarlar?.promotions ?? []) as PromotionCard[]).filter(
              (item) => item.resimUrl || item.baslik,
            );
            const layout =
              section.type === "banner" ? "single" : settingString(section, "layout") ?? "two_column";
            const imageTextCard = promotions[0];
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  promotions.length ? (
                    layout === "image_text" && imageTextCard ? (
                      <ImageTextSection
                        title={imageTextCard.baslik || section.baslik}
                        subtitle={imageTextCard.altBaslik || section.altBaslik}
                        imageUrl={imageTextCard.resimUrl}
                        altText={imageTextCard.altText}
                        href={imageTextCard.url}
                        ctaLabel={imageTextCard.ctaMetin}
                        imageRight={false}
                      />
                    ) : themeCode === "studio" && layout === "two_column" ? (
                      <div className="theme-home-section w-full px-0 py-4 md:py-6">
                        <StudioEditorialFeatures promotions={promotions} />
                      </div>
                    ) : (
                      <div className="theme-home-section container mx-auto w-full px-4 py-4 md:py-5">
                        <PromotionBanner
                          promotions={promotions}
                          layout={layout}
                          aspectRatio={settingString(section, "aspectRatio")}
                        />
                      </div>
                    )
                  ) : (
                    placeholder(section, "Kampanya görseli ekleyin")
                  ),
                )}
              </div>
            );
          }

          case "features": {
            const items = trustItems(section);
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  items.length ? (
                    <FeaturesSection title={section.baslik} subtitle={section.altBaslik} items={items} />
                  ) : (
                    placeholder(section, "Mağaza bilgisi metinlerini girin")
                  ),
                )}
              </div>
            );
          }

          case "reviews": {
            const reviews = sectionData?.reviews ?? [];
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  reviews.length ? (
                    <ReviewsSection
                      title={section.baslik}
                      subtitle={section.altBaslik}
                      reviews={reviews}
                      limit={boundedLimit(section, 6)}
                    />
                  ) : (
                    placeholder(section, "Onaylı yorum yok")
                  ),
                )}
              </div>
            );
          }

          case "image_text":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  section.baslik || section.ayarlar?.resimUrl ? (
                    builderPreview && !settingString(section, "resimUrl") ? (
                      placeholder(section, "Görsel ve metin ekleyin")
                    ) : (
                      <ImageTextSection
                        title={section.baslik}
                        subtitle={section.altBaslik}
                        imageUrl={settingString(section, "resimUrl")}
                        altText={settingString(section, "altText")}
                        href={settingString(section, "ctaUrl")}
                        ctaLabel={settingString(section, "ctaMetin")}
                        imageRight={settingString(section, "layout") === "image_right"}
                      />
                    )
                  ) : (
                    placeholder(section, "Görsel ve metin ekleyin")
                  ),
                )}
              </div>
            );

          case "announcement":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  section.baslik || section.altBaslik ? (
                    <AnnouncementSection
                      title={section.baslik}
                      subtitle={section.altBaslik}
                      href={settingString(section, "ctaUrl")}
                      showCountdown={settingBoolean(section, "showCountdown", false)}
                      countdownEndsAt={settingString(section, "countdownEndsAt")}
                      countdownTimezone={settingString(section, "countdownTimezone")}
                      countdownExpiredMessage={settingString(section, "countdownExpiredMessage")}
                    />
                  ) : (
                    placeholder(section, "Duyuru metni girin")
                  ),
                )}
              </div>
            );

          case "spacer": {
            const size = settingString(section, "layout") ?? "md";
            const height = size === "sm" ? "h-6" : size === "lg" ? "h-16" : "h-10";
            return (
              <div key={section.id}>
                {wrap(section, <div className={height} aria-hidden />)}
              </div>
            );
          }

          case "divider":
            return (
              <div key={section.id}>
                {wrap(section, <hr className="container mx-auto border-border" />)}
              </div>
            );

          case "faq": {
            const homepageItems = parseFaqItems(section);
            const usesSharedFaq = faqSource(section) === "site_sss";
            const empty = !usesSharedFaq && homepageItems.length === 0;
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  empty ? (
                    placeholder(section, "Soru ekleyin")
                  ) : (
                    <FaqHomeSection
                      section={section}
                      firmaId={config.firmaId}
                      builderPreview={builderPreview}
                    />
                  ),
                )}
              </div>
            );
          }

          case "process_steps": {
            const steps = parseProcessSteps(section);
            const empty = !processStepsHaveContent(steps);
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  empty && !builderPreview ? null : empty ? (
                    placeholder(section, "Dört adımı düzenleyin")
                  ) : (
                    <ProcessStepsSection section={section} builderPreview={builderPreview} />
                  ),
                )}
              </div>
            );
          }

          case "heading":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  section.baslik || section.ayarlar?.headingText ? (
                    <HeadingBlock section={section} />
                  ) : (
                    placeholder(section, "Başlık metnini girin")
                  ),
                )}
              </div>
            );

          case "rich_text":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  section.ayarlar?.html || section.ayarlar?.body ? (
                    <RichTextBlock section={section} />
                  ) : (
                    placeholder(section, "Metin ekleyin")
                  ),
                )}
              </div>
            );

          case "single_image":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  section.ayarlar?.resimUrl ? <SingleImageBlock section={section} /> : placeholder(section, "Görsel seçin"),
                )}
              </div>
            );

          case "button":
            return (
              <div key={section.id}>
                {wrap(section, <ButtonBlock section={section} />)}
              </div>
            );

          case "button_group":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  sectionHasRenderableButtonGroup(section) ? (
                    <ButtonGroupBlock section={section} />
                  ) : builderPreview ? (
                    placeholder(section, "Buton ekleyin")
                  ) : null,
                )}
              </div>
            );

          case "info_box":
            return (
              <div key={section.id}>
                {wrap(section, <InfoBoxBlock section={section} />)}
              </div>
            );

          case "video":
            return (
              <div key={section.id}>
                {wrap(section, <VideoBlock section={section} />)}
              </div>
            );

          case "photo_gallery":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  Array.isArray(section.ayarlar?.gallery) && section.ayarlar.gallery.length ? (
                    <PhotoGalleryBlock section={section} />
                  ) : (
                    placeholder(section, "Galeri görselleri ekleyin")
                  ),
                )}
              </div>
            );

          case "newsletter":
            return (
              <div key={section.id}>
                {wrap(
                  section,
                  <div className="container mx-auto px-4 py-8">
                    <NewsletterSection
                      title={section.baslik}
                      subtitle={section.altBaslik}
                      contactEmail={config.ayarlar?.iletisimEmail}
                    />
                  </div>,
                )}
              </div>
            );

          default:
            return builderPreview ? (
              <div key={section.id}>
                {wrap(section, placeholder(section, "Bu bölüm tipi önizlemede desteklenmiyor"))}
              </div>
            ) : null;
        }
      })}
    </div>
  );
}

function filterCategoriesForSection(categories: FirmaKategoriDto[], section: HomeSection): FirmaKategoriDto[] {
  const mode = section.ayarlar?.categoryMode as string | undefined;
  const ids = section.ayarlar?.categoryIds as number[] | undefined;
  let list = categories;
  if (mode === "selected" && ids?.length) {
    const order = new Map(ids.map((id, index) => [id, index]));
    list = categories
      .filter((c) => order.has(c.id))
      .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  }
  return list;
}
