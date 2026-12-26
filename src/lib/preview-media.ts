/** Deterministik geliştirme önizlemesi görselleri — harici ağ gerektirmez. */

function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const PREVIEW_HERO_IMAGE = svgDataUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0%" stop-color="#e7e5e4"/><stop offset="100%" stop-color="#d6d3d1"/>
  </linearGradient></defs>
  <rect width="1200" height="800" fill="url(#g)"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#44403c" font-family="system-ui,sans-serif" font-size="42" font-weight="600">Önizleme kampanyası</text>
  </svg>`,
);

export const PREVIEW_PRODUCT_IMAGES = [
  svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#f5f5f4"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#292524" font-family="system-ui" font-size="28">Ürün</text></svg>`,
  ),
  svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#e7e5e4"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#1c1917" font-family="system-ui" font-size="28">Çanta</text></svg>`,
  ),
  svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#d6d3d1"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#0c0a09" font-family="system-ui" font-size="28">Palto</text></svg>`,
  ),
  svgDataUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#fafaf9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#171717" font-family="system-ui" font-size="24">Ayakkabı</text></svg>`,
  ),
] as const;