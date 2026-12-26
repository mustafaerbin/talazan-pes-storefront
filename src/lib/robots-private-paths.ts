/** Mandatory storefront paths excluded from indexing (merged with merchant robots.txt). */
export const MANDATORY_ROBOTS_DISALLOW = [
  "/dev",
  "/hesabim",
  "/giris",
  "/kayit",
  "/odeme",
  "/sepet",
  "/siparis-onay",
  "/siparisler",
  "/siparis-takip",
  "/adresler",
  "/favoriler",
] as const;

export function mergeRobotsDisallow(merchantDisallow: string[]): string[] {
  const set = new Set<string>([...MANDATORY_ROBOTS_DISALLOW, ...merchantDisallow.map((p) => p.trim()).filter(Boolean)]);
  return [...set];
}