import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/config/constants";
import { SectionHeader } from "@/components/home/section-header";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import type { FirmaMarkaDto } from "@/types/api";

const LOGO_FALLBACKS = [
  "/vitrin-demo/media/category-ayakkabi.webp",
  "/vitrin-demo/media/category-terlik.webp",
  "/vitrin-demo/media/banner-oto-bakim.webp",
];

export function BrandShowcase({
  brands,
  title,
  subtitle,
  limit,
  layout = "logos",
}: {
  brands: FirmaMarkaDto[];
  title?: string;
  subtitle?: string;
  limit: number;
  layout?: "logos" | "names";
}) {
  const items = brands.slice(0, limit);
  if (!items.length) return null;
  const showLogos = layout !== "names";
  return (
    <section className="container mx-auto space-y-6 px-4 py-12">
      <SectionHeader title={title ?? "Markalar"} subtitle={subtitle} href={ROUTES.catalog("markalar")} />
      <div
        className={
          showLogos
            ? "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4"
            : "flex gap-6 overflow-x-auto py-2 md:flex-wrap md:justify-center md:overflow-visible"
        }
      >
        {items.map((brand, index) => (
          <Link
            key={brand.id}
            href={`${ROUTES.search}?markaId=${brand.id}`}
            className={
              showLogos
                ? "flex aspect-[3/2] items-center justify-center rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/40"
                : "shrink-0 rounded-md border border-border px-4 py-3 text-sm font-semibold tracking-wide text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            }
          >
            {showLogos ? (
              <Image
                src={resolveStoreMediaUrl(LOGO_FALLBACKS[index % LOGO_FALLBACKS.length]!) ?? LOGO_FALLBACKS[0]!}
                alt={brand.isim}
                width={160}
                height={80}
                className="max-h-14 w-auto object-contain"
              />
            ) : (
              brand.isim
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
