export function promotionGridClass(layout: string | undefined, cardCount: number): string {
  const base = "grid w-full min-w-0 max-w-full grid-cols-1 gap-5";
  if (cardCount <= 1 || layout === "single" || layout === "image_text") {
    return base;
  }
  if (layout === "three_column") {
    return cardCount === 2 ? `${base} md:grid-cols-2` : `${base} md:grid-cols-3`;
  }
  if (layout === "mosaic") {
    return "grid w-full min-w-0 max-w-full grid-cols-1 gap-4 md:grid-cols-3 md:[&>*:first-child]:col-span-2 md:[&>*:first-child]:row-span-2";
  }
  return `${base} md:grid-cols-2`;
}
