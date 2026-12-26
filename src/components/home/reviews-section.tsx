import Link from "next/link";
import { ROUTES } from "@/config/constants";
import type { StoreHomepageYorumDto } from "@/types/api";

export function ReviewsSection({
  title,
  subtitle,
  reviews,
  limit,
}: {
  title?: string;
  subtitle?: string;
  reviews: StoreHomepageYorumDto[];
  limit: number;
}) {
  const items = reviews.slice(0, limit);
  if (!items.length) return null;

  return (
    <section className="container mx-auto space-y-6 px-4 py-12" aria-labelledby="home-reviews-title">
      <div>
        <h2 id="home-reviews-title" className="text-2xl font-semibold tracking-tight">
          {title ?? "Müşteri yorumları"}
        </h2>
        {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((review) => (
          <article key={review.id} className="rounded-[var(--radius-card)] border border-border bg-card p-5">
            <p className="text-sm font-medium">{review.musteriAdi ?? "Müşteri"}</p>
            <p className="mt-1 text-xs text-muted-foreground" aria-label={`${review.puan ?? 0} puan`}>
              {"★".repeat(Math.min(5, Math.max(0, review.puan ?? 0)))}
            </p>
            {review.baslik ? <h3 className="mt-3 text-sm font-semibold">{review.baslik}</h3> : null}
            {review.yorum ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{review.yorum}</p> : null}
            {review.urunSlug ? (
              <Link href={ROUTES.product(review.urunSlug)} className="mt-3 inline-block text-xs text-primary hover:underline">
                {review.urunIsim ?? "Ürünü gör"}
              </Link>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
