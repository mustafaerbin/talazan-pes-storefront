"use client";

import Link from "next/link";
import { useMemo } from "react";
import { StoreThemeProvider } from "@/themes/provider";
import { resolveThemeCode } from "@/themes/theme-definitions";
import { buildPreviewConfig } from "@/app/dev/theme-preview/sample-fixtures";
import { PreviewFixtureProvider } from "@/lib/preview-fixture/preview-fixture-context";
import type { Phase5View } from "@/lib/preview-fixture/phase5-views";
import { AccountShell } from "@/components/account/account-shell";
import { OrderHistoryList } from "@/components/account/order-history-list";
import { LoginForm, RegisterForm } from "@/modules/auth/auth-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LABELS, ROUTES } from "@/config/constants";
import { PREVIEW_READY_ATTR, PREVIEW_READY_VALUE } from "@/lib/preview-fixture/scenario-readiness";
import type { LocalOrder } from "@/types/api";

export type { Phase5View };

const FIXTURE_ORDER: LocalOrder = {
  siparisNo: "PO-ACCOUNT-12",
  tarih: "2026-12-20T10:00:00.000Z",
  tutar: 1849.5,
  urunSayisi: 2,
  durum: "Havale bekleniyor — sipariş ödenmiş değil",
  siparisDurum: "HAZIRLANIYOR",
  kalemler: [{ urunIsim: "Örnek Kulaklık", firmaUrunId: 1 }],
};

export function Phase5PreviewCanvas({ themeCode, view }: { themeCode: string; view: Phase5View }) {
  const localTheme = resolveThemeCode(themeCode);
  const config = useMemo(() => buildPreviewConfig(localTheme, {}), [localTheme]);

  const body = (() => {
    switch (view) {
      case "login":
        return (
          <div className="mx-auto max-w-md">
            <h1 className="mb-4 text-2xl font-bold">{LABELS.login}</h1>
            <LoginForm />
          </div>
        );
      case "register":
        return (
          <div className="mx-auto max-w-md">
            <h1 className="mb-4 text-2xl font-bold">{LABELS.register}</h1>
            <RegisterForm />
          </div>
        );
      case "profile":
        return (
          <AccountShell previewActiveView="profile">
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">{LABELS.account}</h1>
              <Card>
                <CardHeader>
                  <CardTitle>{LABELS.updateProfile}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">Önizleme profil verisi — API çağrısı yok.</p>
                  <Button type="button" disabled>
                    {LABELS.save}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </AccountShell>
        );
      case "orders-populated":
        return (
          <AccountShell previewActiveView="orders-populated">
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">{LABELS.orders}</h1>
              <OrderHistoryList orders={[FIXTURE_ORDER]} />
            </div>
          </AccountShell>
        );
      case "orders-empty":
        return (
          <AccountShell previewActiveView="orders-populated">
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">{LABELS.orders}</h1>
              <OrderHistoryList orders={[]} />
            </div>
          </AccountShell>
        );
      case "addresses":
        return (
          <AccountShell previewActiveView="addresses">
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">{LABELS.addresses}</h1>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardContent className="space-y-2 p-4">
                    <div className="flex justify-between gap-2">
                      <p className="font-semibold">Ev</p>
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                        {LABELS.defaultAddress}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">Önizleme Müşteri · 05xx xxx xx xx</p>
                    <p className="text-sm">Demo Mah. No:1 Kadıköy/İstanbul</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </AccountShell>
        );
      case "favorites-empty":
        return (
          <AccountShell previewActiveView="favorites-empty">
            <div className="space-y-6">
              <h1 className="text-3xl font-bold">{LABELS.favorites}</h1>
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">{LABELS.emptyFavorites}</CardContent>
              </Card>
            </div>
          </AccountShell>
        );
      case "validation":
        return (
          <div className="mx-auto max-w-md space-y-6">
            <h1 className="text-2xl font-bold">{LABELS.login}</h1>
            <Card>
              <CardHeader>
                <CardTitle>{LABELS.login}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-destructive" role="alert">
                  Geçerli bir e-posta girin
                </p>
                <p className="text-sm text-destructive" role="alert">
                  Şifre en az 6 karakter olmalı
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link href={ROUTES.login}>{LABELS.login}</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return null;
    }
  })();

  return (
    <PreviewFixtureProvider previewTheme={localTheme}>
      <StoreThemeProvider initialThemeCode={localTheme} brandColors={config.ayarlar}>
        <div className="min-h-screen bg-background">
          <h1 className="sr-only">Phase 5 önizleme: {view}</h1>
          <div className="border-b border-border bg-muted/40 px-4 py-2 text-center text-xs text-muted-foreground">
            Phase 5 önizleme — fixture; oturum ve mutasyon API yok ({view})
          </div>
          <main className="container mx-auto max-w-5xl px-4 py-8" {...{ [PREVIEW_READY_ATTR]: PREVIEW_READY_VALUE }}>
            {body}
          </main>
        </div>
      </StoreThemeProvider>
    </PreviewFixtureProvider>
  );
}