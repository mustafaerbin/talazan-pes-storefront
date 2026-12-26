/**
 * Studio başlığı: logo merkezde kalır; sol navigasyon sınırlı karakter bütçesine sığmayan
 * bağlantıları "Daha fazla" menüsüne taşır. Hiçbir bağlantı gizlenmez/erişilmez kalmaz.
 */
export interface NavLinkLike {
  href: string;
  label: string;
}

export function splitStudioNav<T extends NavLinkLike>(
  links: T[],
  budgetChars = 38,
  maxVisible = 4,
): { primary: T[]; overflow: T[] } {
  const primary: T[] = [];
  let used = 0;
  for (const link of links) {
    const cost = link.label.length + 3; // boşluk payı
    if (primary.length >= maxVisible || (primary.length > 0 && used + cost > budgetChars)) break;
    primary.push(link);
    used += cost;
  }
  let overflow = links.slice(primary.length);
  // Tek bağlantı için "Daha fazla" düğmesi açmaktansa doğrudan göster.
  if (overflow.length === 1 && primary.length >= 1 && used + overflow[0]!.label.length + 3 <= budgetChars + 12) {
    primary.push(overflow[0]!);
    overflow = [];
  }
  return { primary, overflow };
}
