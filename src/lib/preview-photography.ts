/** Geliştirme önizlemesi — /public altında yerel fotoğraflar; üretim mağaza verisi değildir. */

const base = "/dev-preview/photos";

export const PREVIEW_PHOTOS = {
  heroPrimary: `${base}/hero-sneakers.jpg`,
  heroSecondaryA: `${base}/hero-slippers.jpg`,
  heroSecondaryB: `${base}/hero-car-care.jpg`,
  heroCamping: `${base}/hero-camping.jpg`,
  bannerWide: `${base}/banner-wide.jpg`,
  categories: [
    `${base}/cat-shoes.jpg`,
    `${base}/cat-slippers.jpg`,
    `${base}/cat-mattress.jpg`,
    `${base}/cat-car-care.jpg`,
  ],
  products: [
    `${base}/product-1.jpg`,
    `${base}/product-2.jpg`,
    `${base}/product-3.jpg`,
    `${base}/product-4.jpg`,
  ],
} as const;

export function previewProductImage(index: number): string {
  return PREVIEW_PHOTOS.products[index % PREVIEW_PHOTOS.products.length]!;
}

export function previewCategoryImage(index: number): string {
  return PREVIEW_PHOTOS.categories[index % PREVIEW_PHOTOS.categories.length]!;
}