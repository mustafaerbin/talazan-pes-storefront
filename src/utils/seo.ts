import type { Metadata } from "next";
import type { FirmaUrunDto, SiteSayfaDto, StoreConfigDto } from "@/types/api";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { getRequestSiteUrl } from "@/lib/tenant";

async function resolveSiteBase(siteUrl?: string): Promise<string> {
  return siteUrl ?? (await getRequestSiteUrl());
}

export async function buildStoreMetadata(
  config: StoreConfigDto | null,
  overrides?: {
    title?: string;
    description?: string;
    path?: string;
    image?: string;
    noIndex?: boolean;
  },
  siteUrl?: string,
): Promise<Metadata> {
  const base = await resolveSiteBase(siteUrl);
  const seo = config?.seo;
  const ayarlar = config?.ayarlar;
  const title = overrides?.title ?? seo?.metaTitle ?? ayarlar?.siteBaslik ?? config?.firmaIsim ?? "Mağaza";
  const description =
    overrides?.description ?? seo?.metaDescription ?? ayarlar?.siteAciklama ?? "Online alışveriş mağazası";
  const url = `${base}${overrides?.path ?? ""}`;
  const rawImage = overrides?.image ?? seo?.ogImageUrl ?? ayarlar?.logoUrl;
  const resolvedImage = rawImage ? resolveStoreMediaUrl(rawImage) ?? rawImage : undefined;
  const image =
    resolvedImage && resolvedImage.startsWith("/") ? `${base}${resolvedImage}` : resolvedImage;

  return {
    title,
    description,
    keywords: seo?.metaKeywords?.split(",").map((k) => k.trim()),
    metadataBase: new URL(base),
    alternates: {
      canonical: seo?.canonicalUrl ?? url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: config?.firmaIsim,
      images: image ? [{ url: image }] : undefined,
      locale: "tr_TR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: seo?.twitterHandle,
      images: image ? [image] : undefined,
    },
    robots: overrides?.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export async function buildProductJsonLd(product: FirmaUrunDto, siteUrl?: string) {
  const base = await resolveSiteBase(siteUrl);
  const reviewCount = product.yorumSayisi ?? 0;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.isim,
    description: product.aciklama,
    image: product.resim,
    sku: product.stokKodu ?? product.urunKodu,
    brand: product.firmaMarkaIsim
      ? { "@type": "Brand", name: product.firmaMarkaIsim }
      : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: product.paraBirimi ?? "TRY",
      price: product.satisTutari,
      availability:
        (product.stokMiktari ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${base}/urun/${product.slug ?? product.id}`,
    },
    ...(reviewCount > 0 && product.ortalamaPuan != null
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ortalamaPuan,
            reviewCount,
          },
        }
      : {}),
  };
}

export async function buildOrganizationJsonLd(config: StoreConfigDto, siteUrl?: string) {
  const base = await resolveSiteBase(siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: config.firmaIsim,
    url: base,
    logo: config.ayarlar?.logoUrl,
    contactPoint: config.ayarlar?.iletisimTelefon
      ? {
          "@type": "ContactPoint",
          telephone: config.ayarlar.iletisimTelefon,
          contactType: "customer service",
          email: config.ayarlar.iletisimEmail,
        }
      : undefined,
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; item?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

export async function buildWebPageJsonLd(page: SiteSayfaDto, config: StoreConfigDto, siteUrl?: string) {
  const base = await resolveSiteBase(siteUrl);
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.baslik,
    description: page.metaDescription,
    url: `${base}/${page.slug}`,
    isPartOf: {
      "@type": "WebSite",
      name: config.firmaIsim,
      url: base,
    },
  };
}
