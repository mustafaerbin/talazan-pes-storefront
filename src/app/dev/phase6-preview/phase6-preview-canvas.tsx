"use client";

import { useLayoutEffect, useMemo } from "react";
import { StoreThemeProvider } from "@/themes/provider";
import { resolveThemeCode } from "@/themes/theme-definitions";
import { buildPreviewConfig } from "@/app/dev/theme-preview/sample-fixtures";
import { InformationPageShell } from "@/components/content/information-page-shell";
import { ContactForm } from "@/modules/content/contact-form";
import { FaqAccordion } from "@/modules/content/faq-accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { LABELS, ROUTES } from "@/config/constants";

export type Phase6View = "contact" | "faq" | "blog";

const SAMPLE_POSTS = [
  { slug: "ornek-yazi", baslik: "Örnek blog yazısı", ozet: "Önizleme kartı — gerçek slug API ile sunulur.", tarih: "2026-01-15" },
];

export function Phase6PreviewCanvas({ themeCode, view }: { themeCode: string; view: Phase6View }) {
  const localTheme = resolveThemeCode(themeCode);
  const config = useMemo(() => buildPreviewConfig(localTheme, {}), [localTheme]);

  useLayoutEffect(() => {
    const root = document.getElementById("phase6-preview-root");
    if (root) root.setAttribute("data-preview-ready", "true");
  }, [view, localTheme]);

  const body = (() => {
    if (view === "contact") {
      return (
        <InformationPageShell title={LABELS.contactUs} breadcrumbLabel={LABELS.contact}>
          <ContactForm email="destek@ornek-magaza.test" phone="0 212 000 00 00" />
        </InformationPageShell>
      );
    }
    if (view === "faq") {
      return (
        <InformationPageShell title={LABELS.faq} breadcrumbLabel={LABELS.faq}>
          <FaqAccordion />
        </InformationPageShell>
      );
    }
    return (
      <InformationPageShell title={LABELS.blog} breadcrumbLabel={LABELS.blog} className="max-w-4xl">
        <div className="grid gap-6 md:grid-cols-2">
          {SAMPLE_POSTS.map((post) => (
            <Link key={post.slug} href={ROUTES.blogPost(post.slug)} className="block h-full">
              <Card className="h-full transition-all hover:shadow-md">
                <CardHeader>
                  <CardTitle className="text-xl">{post.baslik}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {new Date(post.tarih).toLocaleDateString("tr-TR")}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{post.ozet}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </InformationPageShell>
    );
  })();

  return (
    <StoreThemeProvider initialThemeCode={localTheme} brandColors={config.ayarlar}>
      <div className="min-h-screen bg-background">
        <main className="container mx-auto px-4 py-8">
          {body}
        </main>
      </div>
    </StoreThemeProvider>
  );
}