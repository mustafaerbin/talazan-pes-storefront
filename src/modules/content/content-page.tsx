import { sanitizeContentHtml } from "@/lib/sanitize-content-html";
import type { SiteSayfaDto } from "@/types/api";

interface ContentPageProps {
  page: SiteSayfaDto;
  hideTitle?: boolean;
}

export function ContentPage({ page, hideTitle }: ContentPageProps) {
  const clean = sanitizeContentHtml(page.icerik);
  return (
    <article className="space-y-6">
      {!hideTitle && (
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{page.baslik}</h1>
        </header>
      )}
      {clean ? (
        <div
          className="prose-content"
          dangerouslySetInnerHTML={{ __html: clean }}
        />
      ) : (
        <p className="text-muted-foreground">İçerik henüz eklenmedi.</p>
      )}
    </article>
  );
}
