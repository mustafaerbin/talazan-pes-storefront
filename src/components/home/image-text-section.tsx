"use client";

import Image from "next/image";
import Link from "next/link";
import { useStorefrontHref } from "@/lib/theme-demo/theme-demo-navigation";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { isSafeHref } from "@/lib/home-section-contract";

export function ImageTextSection({
  title,
  subtitle,
  imageUrl,
  altText,
  href,
  ctaLabel,
  imageRight,
}: {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  altText?: string;
  href?: string;
  ctaLabel?: string;
  imageRight?: boolean;
}) {
  const cta = useStorefrontHref(href ?? "/");
  const src = resolveStoreMediaUrl(imageUrl);
  const hasImage = Boolean(src);
  return (
    <section
      className={
        hasImage
          ? "container mx-auto grid w-full items-center gap-8 px-4 py-12 md:grid-cols-2"
          : "container mx-auto w-full px-4 py-12"
      }
    >
      {hasImage ? (
        <div className={imageRight ? "md:order-2" : undefined}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-section)] bg-muted">
            <Image src={src!} alt={altText || title || ""} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
          </div>
        </div>
      ) : null}
      <div className={hasImage && imageRight ? "md:order-1" : undefined}>
        {title ? <h2 className="text-2xl font-semibold tracking-tight">{title}</h2> : null}
        {subtitle ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{subtitle}</p> : null}
        {isSafeHref(href) ? (
          <Link href={cta.href} prefetch={cta.prefetch} className="mt-6 inline-flex h-11 items-center bg-primary px-5 text-sm text-primary-foreground">
            {ctaLabel || "İncele"}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
