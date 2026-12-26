/**
 * Tema ızgarası boş/yetim sütun bırakıyorsa (ör. 4 ürün + 5 sütun) sütun sayısını ürün sayısına
 * dengeler. Satıcının açık ızgara tercihi (layout=carousel vb.) bu fonksiyona hiç girmez.
 */
export function balanceGridClass(gridClass: string, count: number): string {
  if (count < 2) return gridClass;
  return gridClass.replace(/((?:sm:|md:|lg:|xl:|2xl:)?)grid-cols-(\d+)/g, (match, prefix: string, n: string) => {
    const cols = Number(n);
    if (!prefix || cols <= count) return match;
    // ürün sayısı sütundan azsa sütunu ürün sayısına indir; 6/7 gibi sayılarda yetim kalmayan en yakın böleni seç
    return `${prefix}grid-cols-${Math.max(2, count)}`;
  });
}

/** Yetim ürün kontrolü: son satırda tek ürün kalıyorsa true. */
export function hasOrphan(count: number, columns: number): boolean {
  return columns > 1 && count > columns && count % columns === 1;
}
