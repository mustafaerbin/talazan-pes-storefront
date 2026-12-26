import type { ThemeCode } from "@/types/api";

/** Merkezi, tip güvenli vitrin sunum sözleşmesi (iş mantığı değil). */
export type HeaderLayoutId =
  | "minimal-inline"
  | "modern-commercial"
  | "fashion-centered"
  | "electronics-search-first"
  | "cosmetics-spacious"
  | "mega-market-utility"
  | "studio-centered"
  | "sidebar-utility"
  | "tech-hub-search"
  | "boutique-wordmark";

export type HeroLayoutId =
  | "editorial-stack"
  | "campaign-split"
  | "editorial-overlay"
  | "product-compact"
  | "soft-split"
  | "mega-market-campaign"
  | "studio-editorial"
  | "sidebar-promo"
  | "tech-hub-feature"
  | "boutique-dual";

export type CategoryLayoutId =
  | "minimal-links"
  | "commercial-strip"
  | "collection-tiles"
  | "compact-chips"
  | "soft-cards"
  | "mega-icon-rail"
  | "studio-collection"
  | "sidebar-showcase"
  | "tech-icon-tiles"
  | "boutique-circles";

export type ProductCardLayoutId =
  | "minimal-flat"
  | "modern-standard"
  | "fashion-editorial"
  | "electronics-dense"
  | "cosmetics-soft"
  | "mega-dense"
  | "studio-large"
  | "sidebar-compact"
  | "tech-spec"
  | "boutique-photo";

export type ProductCollectionLayoutId =
  | "grid-balanced"
  | "grid-featured"
  | "grid-editorial"
  | "grid-dense"
  | "grid-spacious"
  | "grid-mega"
  | "grid-studio"
  | "grid-sidebar"
  | "grid-tech"
  | "grid-boutique";

export type FooterLayoutId =
  | "minimal-slim"
  | "modern-columns"
  | "fashion-centered"
  | "electronics-util"
  | "cosmetics-spacious"
  | "mega-columns"
  | "studio-minimal"
  | "sidebar-aligned"
  | "tech-info"
  | "boutique-soft";

export type ListingLayoutId =
  | "standard"
  | "mega-compact"
  | "studio-spacious"
  | "sidebar-shell"
  | "tech-dense"
  | "boutique-photo";

export type PdpLayoutId =
  | "standard"
  | "mega-efficient"
  | "studio-gallery"
  | "sidebar-shell"
  | "tech-structured"
  | "boutique-elegant";

export interface ThemePresentation {
  header: {
    layout: HeaderLayoutId;
    showMegaMenu: boolean;
    showAnnouncement: boolean;
    searchProminence: "standard" | "prominent" | "compact";
  };
  hero: { layout: HeroLayoutId };
  category: { layout: CategoryLayoutId };
  productCard: {
    layout: ProductCardLayoutId;
    mediaAspect: "square" | "portrait" | "tall-portrait";
    showBrandLine: boolean;
    emphasizePrice: boolean;
  };
  collection: {
    layout: ProductCollectionLayoutId;
    gridClass: string;
  };
  footer: { layout: FooterLayoutId };
  listing: { layout: ListingLayoutId };
  pdp: { layout: PdpLayoutId };
  shell: {
    containerClass: string;
    sectionSpacing: string;
    nav: "header" | "sidebar";
  };
}

const standardChrome = {
  listing: { layout: "standard" as const },
  pdp: { layout: "standard" as const },
};

export const themePresentations: Record<ThemeCode, ThemePresentation> = {
  minimal: {
    header: {
      layout: "minimal-inline",
      showMegaMenu: false,
      showAnnouncement: true,
      searchProminence: "compact",
    },
    hero: { layout: "editorial-stack" },
    category: { layout: "minimal-links" },
    productCard: {
      layout: "minimal-flat",
      mediaAspect: "portrait",
      showBrandLine: false,
      emphasizePrice: false,
    },
    collection: {
      layout: "grid-balanced",
      gridClass: "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-8",
    },
    footer: { layout: "minimal-slim" },
    ...standardChrome,
    shell: { containerClass: "max-w-5xl", sectionSpacing: "py-12 md:py-16", nav: "header" },
  },
  modern: {
    header: {
      layout: "modern-commercial",
      showMegaMenu: true,
      showAnnouncement: true,
      searchProminence: "standard",
    },
    hero: { layout: "campaign-split" },
    category: { layout: "commercial-strip" },
    productCard: {
      layout: "modern-standard",
      mediaAspect: "square",
      showBrandLine: true,
      emphasizePrice: true,
    },
    collection: {
      layout: "grid-featured",
      gridClass: "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6",
    },
    footer: { layout: "modern-columns" },
    ...standardChrome,
    shell: { containerClass: "max-w-7xl", sectionSpacing: "py-12 md:py-14", nav: "header" },
  },
  fashion: {
    header: {
      layout: "fashion-centered",
      showMegaMenu: false,
      showAnnouncement: true,
      searchProminence: "compact",
    },
    hero: { layout: "editorial-overlay" },
    category: { layout: "collection-tiles" },
    productCard: {
      layout: "fashion-editorial",
      mediaAspect: "tall-portrait",
      showBrandLine: false,
      emphasizePrice: false,
    },
    collection: {
      layout: "grid-editorial",
      gridClass: "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3 lg:gap-10",
    },
    footer: { layout: "fashion-centered" },
    ...standardChrome,
    shell: { containerClass: "max-w-6xl", sectionSpacing: "py-14 md:py-20", nav: "header" },
  },
  electronics: {
    header: {
      layout: "electronics-search-first",
      showMegaMenu: false,
      showAnnouncement: true,
      searchProminence: "prominent",
    },
    hero: { layout: "product-compact" },
    category: { layout: "compact-chips" },
    productCard: {
      layout: "electronics-dense",
      mediaAspect: "square",
      showBrandLine: true,
      emphasizePrice: true,
    },
    collection: {
      layout: "grid-dense",
      gridClass: "grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3",
    },
    footer: { layout: "electronics-util" },
    ...standardChrome,
    shell: { containerClass: "max-w-7xl", sectionSpacing: "py-8 md:py-10", nav: "header" },
  },
  cosmetics: {
    header: {
      layout: "cosmetics-spacious",
      showMegaMenu: true,
      showAnnouncement: true,
      searchProminence: "standard",
    },
    hero: { layout: "soft-split" },
    category: { layout: "soft-cards" },
    productCard: {
      layout: "cosmetics-soft",
      mediaAspect: "portrait",
      showBrandLine: true,
      emphasizePrice: false,
    },
    collection: {
      layout: "grid-spacious",
      gridClass: "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-8",
    },
    footer: { layout: "cosmetics-spacious" },
    ...standardChrome,
    shell: { containerClass: "max-w-6xl", sectionSpacing: "py-14 md:py-16", nav: "header" },
  },
  "mega-market": {
    header: {
      layout: "mega-market-utility",
      showMegaMenu: true,
      showAnnouncement: true,
      searchProminence: "prominent",
    },
    hero: { layout: "mega-market-campaign" },
    category: { layout: "mega-icon-rail" },
    productCard: {
      layout: "mega-dense",
      mediaAspect: "square",
      showBrandLine: true,
      emphasizePrice: true,
    },
    collection: {
      layout: "grid-mega",
      gridClass: "grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 lg:gap-3",
    },
    footer: { layout: "mega-columns" },
    listing: { layout: "mega-compact" },
    pdp: { layout: "mega-efficient" },
    shell: { containerClass: "max-w-[90rem]", sectionSpacing: "py-6 md:py-8", nav: "header" },
  },
  studio: {
    header: {
      layout: "studio-centered",
      showMegaMenu: false,
      showAnnouncement: false,
      searchProminence: "compact",
    },
    hero: { layout: "studio-editorial" },
    category: { layout: "studio-collection" },
    productCard: {
      layout: "studio-large",
      mediaAspect: "portrait",
      showBrandLine: false,
      emphasizePrice: false,
    },
    collection: {
      layout: "grid-studio",
      gridClass: "grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8",
    },
    footer: { layout: "studio-minimal" },
    listing: { layout: "studio-spacious" },
    pdp: { layout: "studio-gallery" },
    shell: { containerClass: "max-w-6xl", sectionSpacing: "py-16 md:py-24", nav: "header" },
  },
  sidebar: {
    header: {
      layout: "sidebar-utility",
      showMegaMenu: false,
      showAnnouncement: true,
      searchProminence: "standard",
    },
    hero: { layout: "sidebar-promo" },
    category: { layout: "sidebar-showcase" },
    productCard: {
      layout: "sidebar-compact",
      mediaAspect: "square",
      showBrandLine: true,
      emphasizePrice: true,
    },
    collection: {
      layout: "grid-sidebar",
      gridClass:
        "grid min-w-0 max-w-full grid-cols-1 gap-3 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-2 xl:gap-4 [&_.product-card]:min-w-0",
    },
    footer: { layout: "sidebar-aligned" },
    listing: { layout: "sidebar-shell" },
    pdp: { layout: "sidebar-shell" },
    shell: { containerClass: "max-w-none", sectionSpacing: "py-8 md:py-10", nav: "sidebar" },
  },
  "tech-hub": {
    header: {
      layout: "tech-hub-search",
      showMegaMenu: false,
      showAnnouncement: true,
      searchProminence: "prominent",
    },
    hero: { layout: "tech-hub-feature" },
    category: { layout: "tech-icon-tiles" },
    productCard: {
      layout: "tech-spec",
      mediaAspect: "square",
      showBrandLine: true,
      emphasizePrice: true,
    },
    collection: {
      layout: "grid-tech",
      gridClass: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 lg:gap-4",
    },
    footer: { layout: "tech-info" },
    listing: { layout: "tech-dense" },
    pdp: { layout: "tech-structured" },
    shell: { containerClass: "max-w-7xl", sectionSpacing: "py-8 md:py-10", nav: "header" },
  },
  boutique: {
    header: {
      layout: "boutique-wordmark",
      showMegaMenu: false,
      showAnnouncement: true,
      searchProminence: "compact",
    },
    hero: { layout: "boutique-dual" },
    category: { layout: "boutique-circles" },
    productCard: {
      layout: "boutique-photo",
      mediaAspect: "portrait",
      showBrandLine: false,
      emphasizePrice: false,
    },
    collection: {
      layout: "grid-boutique",
      gridClass: "grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-8",
    },
    footer: { layout: "boutique-soft" },
    listing: { layout: "boutique-photo" },
    pdp: { layout: "boutique-elegant" },
    shell: { containerClass: "max-w-6xl", sectionSpacing: "py-12 md:py-16", nav: "header" },
  },
};

export function presentationForTheme(code: ThemeCode): ThemePresentation {
  return themePresentations[code] ?? themePresentations.modern;
}
