"use client";

import { useMemo } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { StoreThemeProvider } from "@/themes/provider";
import type { FirmaKategoriDto, StoreConfigDto, ThemeCode } from "@/types/api";
import { resolveThemeCode } from "@/themes/registry";

const sampleCategories: FirmaKategoriDto[] = [
  { id: 1, isim: "Giyim", slug: "giyim" },
  { id: 2, isim: "Aksesuar", slug: "aksesuar" },
];

function buildConfig(theme: ThemeCode, primary?: string, secondary?: string): StoreConfigDto {
  return {
    firmaId: 1,
    firmaIsim: "Örnek Mağaza",
    aktifTemaKodu: theme,
    ucretsizKargoLimiti: 1500,
    kargoUcreti: 89.9,
    ayarlar: {
      siteBaslik: "Örnek Mağaza",
      siteAciklama: "Phase 1 görsel kabul önizlemesi",
      primaryColor: primary,
      secondaryColor: secondary,
      iletisimEmail: "destek@ornek-magaza.test",
      iletisimTelefon: "+90 212 555 01 01",
    },
    header: {
      aramaAktif: true,
      sepetAktif: true,
      hesapAktif: true,
      favoriAktif: true,
      duyuruMetni: "1500 TL üzeri kargo bedava",
    },
  };
}

export function PreviewCanvas({
  themeCode,
  primaryColor,
  secondaryColor,
}: {
  themeCode: string;
  primaryColor?: string;
  secondaryColor?: string;
}) {
  const theme = resolveThemeCode(themeCode);
  const config = useMemo(
    () => buildConfig(theme, primaryColor, secondaryColor),
    [theme, primaryColor, secondaryColor],
  );

  return (
    <StoreThemeProvider
      initialThemeCode={theme}
      brandColors={{
        primaryColor: config.ayarlar?.primaryColor,
        secondaryColor: config.ayarlar?.secondaryColor,
      }}
    >
      <div className="flex min-h-screen flex-col">
        <SiteHeader config={config} categories={sampleCategories} />
        <main className="container mx-auto flex-1 px-4 py-10">
          <p className="text-sm text-muted-foreground">
            Geliştirme önizlemesi — sentetik mağaza verisi. Tema: <strong>{theme}</strong>
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <button type="button" className="h-11 rounded-[var(--radius-btn)] bg-primary px-4 text-primary-foreground">
              Birincil eylem
            </button>
            <button type="button" className="h-11 rounded-[var(--radius-btn)] border border-border px-4">
              İkincil eylem
            </button>
            <p className="text-sm text-destructive sm:col-span-2">Örnek hata metni (destructive)</p>
            <p className="text-sm text-success sm:col-span-2">Örnek başarı metni (success)</p>
          </div>
        </main>
        <SiteFooter config={config} />
      </div>
    </StoreThemeProvider>
  );
}