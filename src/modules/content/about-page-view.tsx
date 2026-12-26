import { resolveStoreMediaUrl } from "@/lib/media-url";
import { aboutLayoutClass, resolveAboutLayout } from "@/lib/about-page-layout";
import { isSafeMediaUrl, sanitizeContentHtml } from "@/lib/sanitize-content-html";
import type { SiteSayfaDto } from "@/types/api";

interface AboutPageViewProps {
  page?: SiteSayfaDto | null;
  unpublished?: boolean;
}

function HtmlBlock({ html, className }: { html?: string; className?: string }) {
  const clean = sanitizeContentHtml(html);
  if (!clean.trim()) return null;
  return <div className={className ?? "prose-content about-prose"} dangerouslySetInnerHTML={{ __html: clean }} />;
}

function CoverImage({ url, alt }: { url?: string | null; alt: string }) {
  if (!isSafeMediaUrl(url)) return null;
  const src = resolveStoreMediaUrl(url) ?? url!;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="about-cover-image" />;
}

export function AboutPageView({ page, unpublished = false }: AboutPageViewProps) {
  if (!page || unpublished) {
    return (
      <article className="about-page about-page--text space-y-4">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Hakkımızda</h1>
        <p className="text-base leading-relaxed text-muted-foreground">Bu sayfa henüz yayınlanmadı.</p>
      </article>
    );
  }

  const layout = resolveAboutLayout(page.duzen);
  const title = page.baslik?.trim() || "Hakkımızda";
  const gallery = (page.ekGorseller ?? []).filter((item) => isSafeMediaUrl(item.url));
  const hasBody =
    Boolean(page.icerik?.trim()) ||
    Boolean(page.hikayeAktif && page.hikayeIcerik?.trim()) ||
    Boolean(page.misyonAktif && page.misyonIcerik?.trim()) ||
    Boolean(page.vizyonAktif && page.vizyonIcerik?.trim()) ||
    gallery.length > 0;

  return (
    <article className={`${aboutLayoutClass(layout)} space-y-8`} data-about-layout={layout}>
      {layout === "COVER_BANNER" && page.kapakUrl ? (
        <div className="about-cover-banner">
          <CoverImage url={page.kapakUrl} alt={title} />
        </div>
      ) : null}

      <div className={layout === "COVER_BANNER" ? "about-cover-body" : undefined}>
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>
          {page.altBaslik?.trim() ? (
            <p className="text-lg text-muted-foreground">{page.altBaslik}</p>
          ) : null}
        </header>

        {layout === "IMAGE_TEXT" ? (
          <div className="about-image-text-grid">
            {page.kapakUrl ? (
              <div className="about-image-text-media">
                <CoverImage url={page.kapakUrl} alt={title} />
              </div>
            ) : null}
            <HtmlBlock html={page.icerik} />
          </div>
        ) : (
          <HtmlBlock html={page.icerik} />
        )}

        {page.hikayeAktif ? (
          <section className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight">Hikayemiz</h2>
            <HtmlBlock html={page.hikayeIcerik} />
          </section>
        ) : null}

        {(page.misyonAktif || page.vizyonAktif) && (
          <div className="about-mission-grid">
            {page.misyonAktif ? (
              <section className="space-y-3 rounded-xl border border-border bg-card p-5">
                <h2 className="text-xl font-semibold">Misyon</h2>
                <HtmlBlock html={page.misyonIcerik} />
              </section>
            ) : null}
            {page.vizyonAktif ? (
              <section className="space-y-3 rounded-xl border border-border bg-card p-5">
                <h2 className="text-xl font-semibold">Vizyon</h2>
                <HtmlBlock html={page.vizyonIcerik} />
              </section>
            ) : null}
          </div>
        )}

        {gallery.length > 0 ? (
          <section className="about-gallery" aria-label="Ek görseller">
            {gallery.map((item, index) => {
              const src = resolveStoreMediaUrl(item.url) ?? item.url!;
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${src}-${index}`} src={src} alt={item.alt || title} className="about-gallery-image" />
              );
            })}
          </section>
        ) : null}

        {!hasBody ? (
          <p className="text-base leading-relaxed text-muted-foreground">İçerik henüz eklenmedi.</p>
        ) : null}
      </div>
    </article>
  );
}
