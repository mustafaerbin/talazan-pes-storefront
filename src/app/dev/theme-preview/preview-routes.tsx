"use client";

import { PreviewCatalogListing } from "./preview-catalog-listing";
import { CatalogPageFrame } from "@/components/layout/catalog-page-frame";
import { ProductDetailView } from "@/modules/catalog/product-detail";
import { HomeSections } from "@/modules/home/home-sections";
import type {
  FirmaKategoriDto,
  FirmaMarkaDto,
  FirmaUrunDto,
  HomeProductPools,
  HomeSection,
  HomepageSectionData,
  StoreConfigDto,
} from "@/types/api";
import { sampleCategories, sampleProducts } from "./sample-fixtures";

export type PreviewView = "home" | "listing" | "pdp" | "footer";

export function PreviewHomeView({
  firmaId,
  config,
  sections,
  productPools,
  categories,
  brands = [],
  sectionData,
}: {
  firmaId: number;
  config: StoreConfigDto;
  sections: HomeSection[];
  productPools: HomeProductPools;
  categories: FirmaKategoriDto[];
  brands?: FirmaMarkaDto[];
  sectionData?: HomepageSectionData;
}) {
  return (
    <HomeSections
      firmaId={firmaId}
      config={config}
      sections={sections}
      productPools={productPools}
      categories={categories}
      brands={brands}
      sectionData={sectionData}
    />
  );
}

export function PreviewListingView({
  products = sampleProducts,
  categories = sampleCategories,
}: {
  products?: FirmaUrunDto[];
  categories?: FirmaKategoriDto[];
}) {
  return <PreviewCatalogListing categories={categories} products={products} />;
}

export function PreviewPdpView({
  product = sampleProducts[0]!,
  related = sampleProducts.slice(1),
}: {
  product?: FirmaUrunDto;
  related?: FirmaUrunDto[];
}) {
  return (
    <CatalogPageFrame>
      <ProductDetailView product={product} related={related} />
    </CatalogPageFrame>
  );
}

export function PreviewFooterAnchor() {
  return <div id="preview-footer-anchor" className="h-px w-full scroll-mt-24" aria-hidden />;
}