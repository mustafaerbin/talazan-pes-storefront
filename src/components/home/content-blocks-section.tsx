"use client";

import Image from "next/image";
import Link from "next/link";
import { useStorefrontHref } from "@/lib/theme-demo/theme-demo-navigation";
import { cn } from "@/lib/utils";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { isSafeHref } from "@/lib/home-section-contract";
import {
  normalizeButtonFields,
  normalizeButtonGroupButtons,
  type NormalizedButton,
} from "@/lib/homepage-button-normalize";
import { normalizedVideoEmbedUrl, isAllowedVideoProviderUrl } from "@/lib/homepage-video-embed";
import { sanitizeContentHtml } from "@/lib/sanitize-content-html";
import type { HomeSection } from "@/types/api";

function alignClass(v?: string) {
  if (v === "center") return "text-center items-center";
  if (v === "right") return "text-right items-end";
  return "text-left items-start";
}

function ratioClass(aspect?: string) {
  if (aspect === "portrait") return "aspect-[3/4]";
  if (aspect === "wide") return "aspect-[21/9]";
  if (aspect === "square") return "aspect-square";
  return "aspect-video";
}


export function HeadingBlock({ section }: { section: HomeSection }) {
  const level = Number(section.ayarlar?.headingLevel ?? 2);
  const Tag = (`h${Math.min(6, Math.max(1, level))}` as "h1");
  const text = (section.ayarlar?.headingText as string) ?? section.baslik ?? "";
  return (
    <div className={cn("container mx-auto px-4 py-4", alignClass(section.ayarlar?.textAlign as string))}>
      <Tag
        className="font-semibold tracking-tight"
        style={{ fontSize: (section.ayarlar?.fontSize as string) || undefined }}
      >
        {text}
      </Tag>
    </div>
  );
}

export function RichTextBlock({ section }: { section: HomeSection }) {
  const html = sanitizeContentHtml((section.ayarlar?.html as string) ?? (section.ayarlar?.body as string) ?? "");
  return (
    <div
      className={cn(
        "container mx-auto max-w-3xl px-4 py-4 prose prose-sm dark:prose-invert",
        alignClass(section.ayarlar?.textAlign as string),
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function SingleImageBlock({ section }: { section: HomeSection }) {
  const src = resolveStoreMediaUrl((section.ayarlar?.resimUrl as string) ?? "");
  const rawHref = (section.ayarlar?.ctaUrl as string) ?? (section.ayarlar?.url as string);
  const safeHref = rawHref && isSafeHref(rawHref) ? rawHref : undefined;
  const link = useStorefrontHref(safeHref ?? "/");
  if (!src) return null;
  const fit = section.ayarlar?.objectFit as string;
  const img = (
    <div className={cn("relative w-full overflow-hidden rounded-[var(--radius-section)]", ratioClass(section.ayarlar?.aspectRatio as string))}>
      <Image
        src={src}
        alt={(section.ayarlar?.altText as string) ?? section.baslik ?? ""}
        fill
        className={cn(fit === "contain" ? "object-contain" : "object-cover")}
        sizes="(max-width: 768px) 100vw, 80vw"
      />
    </div>
  );
  return (
    <div className="container mx-auto px-4 py-4">
      {safeHref ? (
        <Link href={link.href} prefetch={link.prefetch}>
          {img}
        </Link>
      ) : (
        img
      )}
    </div>
  );
}

function buttonClass(style?: string, size?: string) {
  const base = "inline-flex items-center justify-center font-medium transition-colors";
  const sz = size === "sm" ? "px-3 py-1.5 text-xs" : size === "lg" ? "px-6 py-3 text-base" : "px-5 py-2.5 text-sm";
  if (style === "outline") return cn(base, sz, "rounded-md border border-border bg-background hover:bg-muted");
  if (style === "text") return cn(base, sz, "text-primary underline-offset-4 hover:underline");
  if (style === "secondary") return cn(base, sz, "rounded-md bg-secondary text-secondary-foreground");
  return cn(base, sz, "rounded-md bg-primary text-primary-foreground hover:opacity-90");
}

export function ButtonBlock({ section }: { section: HomeSection }) {
  const normalized = normalizeButtonFields({
    ctaMetin: section.ayarlar?.ctaMetin as string,
    ctaUrl: section.ayarlar?.ctaUrl as string,
    buttonStyle: section.ayarlar?.buttonStyle as string,
    label: section.ayarlar?.label as string,
    url: section.ayarlar?.url as string,
    style: section.ayarlar?.style as string,
  });
  const link = useStorefrontHref(normalized?.url ?? "");
  if (!normalized) return null;
  const style = normalized.style ?? (section.ayarlar?.layout as string) ?? "primary";
  const size = (section.ayarlar?.buttonSize as string) ?? "md";
  return (
    <div className={cn("container mx-auto flex px-4 py-4", alignClass(section.ayarlar?.textAlign as string))}>
      <Link href={link.href} prefetch={link.prefetch} className={buttonClass(style, size)}>
        {normalized.label}
      </Link>
    </div>
  );
}

function GroupButtonLink({ button }: { button: NormalizedButton }) {
  const link = useStorefrontHref(button.url);
  return (
    <Link
      href={link.href}
      prefetch={link.prefetch}
      className={buttonClass(button.style ?? "outline")}
    >
      {button.label}
    </Link>
  );
}

export function ButtonGroupBlock({ section }: { section: HomeSection }) {
  const mode = section.ayarlar?.buttonMode as string | undefined;
  if (mode === "single" || (!section.ayarlar?.buttons && section.ayarlar?.ctaMetin)) {
    return <ButtonBlock section={section} />;
  }
  const buttons = normalizeButtonGroupButtons(section.ayarlar?.buttons);
  if (!buttons.length) return null;
  const stack = section.ayarlar?.buttonStack === "vertical";
  return (
    <div
      className={cn(
        "container mx-auto flex px-4 py-4 gap-3",
        stack ? "flex-col items-start" : "flex-wrap",
        alignClass(section.ayarlar?.textAlign as string),
      )}
    >
      {buttons.map((b) => (
        <GroupButtonLink key={`${b.url}-${b.label}`} button={b} />
      ))}
    </div>
  );
}

export function InfoBoxBlock({ section }: { section: HomeSection }) {
  const variant = (section.ayarlar?.infoVariant as string) ?? "info";
  const tone =
    variant === "success"
      ? "border-emerald-500/40 bg-emerald-500/10"
      : variant === "warning"
        ? "border-amber-500/40 bg-amber-500/10"
        : "border-border bg-muted/40";
  return (
    <div className="container mx-auto px-4 py-4">
      <div className={cn("rounded-xl border p-5", tone)}>
        {section.baslik ? <h3 className="text-lg font-semibold">{section.baslik}</h3> : null}
        {section.altBaslik ? <p className="mt-1 text-sm text-muted-foreground">{section.altBaslik}</p> : null}
        {section.ayarlar?.description ? <p className="mt-2 text-sm">{String(section.ayarlar.description)}</p> : null}
      </div>
    </div>
  );
}

export function VideoBlock({ section }: { section: HomeSection }) {
  const raw = (section.ayarlar?.videoUrl as string) ?? "";
  const url = normalizedVideoEmbedUrl(raw);
  const poster = resolveStoreMediaUrl(
    (section.ayarlar?.posterResimUrl as string) ?? (section.ayarlar?.posterUrl as string) ?? "",
  );
  if (!url || !isAllowedVideoProviderUrl(raw)) {
    return (
      <p className="container mx-auto px-4 py-4 text-sm text-muted-foreground">Geçerli bir YouTube veya Vimeo bağlantısı ekleyin.</p>
    );
  }
  return (
    <div className="container mx-auto max-w-4xl px-4 py-4">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
        {poster ? (
          <Image src={poster} alt="" fill className="object-cover opacity-40" sizes="80vw" aria-hidden />
        ) : null}
        <iframe
          title={section.baslik ?? "Video"}
          src={url}
          className="absolute inset-0 z-10 size-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}

export function PhotoGalleryBlock({ section }: { section: HomeSection }) {
  const images = (section.ayarlar?.gallery as Array<{ resimUrl: string; alt?: string; url?: string }>) ?? [];
  if (!images.length) return null;
  const cols =
    section.ayarlar?.layout === "two"
      ? "grid-cols-2"
      : section.ayarlar?.layout === "four"
        ? "grid-cols-2 md:grid-cols-4"
        : "grid-cols-2 md:grid-cols-3";
  return (
    <div className={cn("container mx-auto grid gap-3 px-4 py-4", cols)}>
      {images.map((item, i) => {
        const src = resolveStoreMediaUrl(item.resimUrl);
        if (!src) return null;
        const cell = (
          <div className="relative aspect-square overflow-hidden rounded-lg">
            <Image src={src} alt={item.alt ?? ""} fill className="object-cover" sizes="33vw" />
          </div>
        );
        const galleryHref = item.url && isSafeHref(item.url) ? item.url : undefined;
        return galleryHref ? (
          <Link key={`${item.resimUrl}-${i}`} href={galleryHref}>
            {cell}
          </Link>
        ) : (
          <div key={`${item.resimUrl}-${i}`}>{cell}</div>
        );
      })}
    </div>
  );
}