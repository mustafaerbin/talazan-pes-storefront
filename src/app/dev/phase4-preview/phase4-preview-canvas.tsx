"use client";

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo } from "react";
import { StoreThemeProvider } from "@/themes/provider";
import { resolveThemeCode } from "@/themes/theme-definitions";
import { buildPreviewConfig } from "@/app/dev/theme-preview/sample-fixtures";
import { CartView } from "@/modules/cart/cart-view";
import { CheckoutView } from "@/modules/checkout/checkout-view";
import { OrderConfirmation } from "@/modules/checkout/order-confirmation";
import { sampleProducts } from "@/app/dev/theme-preview/sample-fixtures";
import type { StoreSiparisSonucDto } from "@/types/api";
import { CHECKOUT_GUEST_KEY, CHECKOUT_RESULT_KEY } from "@/config/constants";
import { PreviewFixtureProvider, usePreviewFixture } from "@/lib/preview-fixture/preview-fixture-context";
import { previewSessionRemove, previewSessionSet } from "@/lib/preview-fixture/checkout-session";

export type Phase4Scenario =
  | "cart-empty"
  | "cart-populated"
  | "checkout-gate"
  | "checkout-delivery"
  | "checkout-payment"
  | "order-bank-pending"
  | "order-paid"
  | "order-paytr-fail";

const FIXTURE_ORDER: StoreSiparisSonucDto = {
  siparisNo: "PO-PREVIEW-42",
  takipToken: "preview-token-fixture",
  toplam: 2849.9,
  odendi: false,
  odemeYontemi: "HAVALE_EFT",
  odemeDurum: "BEKLEMEDE",
  email: "onizleme@ornek.test",
  musteriAdi: "Önizleme",
  musteriSoyadi: "Müşteri",
  teslimatAdres: "Örnek Mah. Demo Sk. No:1 Kadıköy/İstanbul",
  kalemler: [
    {
      firmaUrunId: 1,
      urunIsim: sampleProducts[0]!.isim,
      adet: 1,
      tutar: sampleProducts[0]!.satisTutari,
      varyantBilgisi: "Standart",
    },
  ],
};

function cartItemsFromFixtures() {
  return sampleProducts.slice(0, 3).map((p) => ({
    urunId: p.id,
    isim: p.isim,
    slug: p.slug,
    resim: p.resim,
    birimFiyat: p.satisTutari ?? 0,
    adet: 1,
    stokMiktari: p.stokMiktari,
  }));
}

function Phase4ScenarioSeed({ scenario }: { scenario: Phase4Scenario }) {
  const preview = usePreviewFixture();
  useLayoutEffect(() => {
    if (!preview) return;
    preview.session.clear();

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (scenario === "checkout-delivery") url.searchParams.set("adim", "teslimat");
      else if (scenario === "checkout-payment") url.searchParams.set("adim", "odeme");
      else url.searchParams.delete("adim");
      if (scenario === "order-paytr-fail") url.searchParams.set("paytr", "fail");
      else url.searchParams.delete("paytr");
      window.history.replaceState(null, "", url.toString());
    }

    if (scenario === "checkout-delivery" || scenario === "checkout-payment") {
      previewSessionSet(preview, CHECKOUT_GUEST_KEY, "1");
    }
    if (scenario === "order-paid") {
      previewSessionSet(
        preview,
        CHECKOUT_RESULT_KEY,
        JSON.stringify({ ...FIXTURE_ORDER, odendi: true, odemeDurum: "ODENDI" }),
      );
    } else if (scenario === "order-bank-pending") {
      previewSessionSet(preview, CHECKOUT_RESULT_KEY, JSON.stringify(FIXTURE_ORDER));
    } else if (scenario === "order-paytr-fail") {
      previewSessionSet(
        preview,
        CHECKOUT_RESULT_KEY,
        JSON.stringify({
          ...FIXTURE_ORDER,
          odemeYontemi: "PAYTR",
          odemeDurum: "BEKLEMEDE",
          odendi: false,
        }),
      );
    } else {
      previewSessionRemove(preview, CHECKOUT_RESULT_KEY);
    }
  }, [preview, scenario]);
  return null;
}

export function Phase4PreviewCanvas({
  themeCode,
  scenario,
  sharedPalette,
}: {
  themeCode: string;
  scenario: Phase4Scenario;
  sharedPalette?: boolean;
}) {
  const localTheme = resolveThemeCode(themeCode);
  const config = useMemo(
    () =>
      buildPreviewConfig(
        localTheme,
        sharedPalette
          ? { primary: "#7c3aed", secondary: "#5b21b6", accent: "#a78bfa" }
          : {},
      ),
    [localTheme, sharedPalette],
  );

  const initialCartItems =
    scenario === "cart-empty"
      ? []
      : scenario.startsWith("cart") || scenario.startsWith("checkout")
        ? cartItemsFromFixtures()
        : [];

  const initialSession = (() => {
    const map: Record<string, string> = {};
    if (scenario === "checkout-delivery" || scenario === "checkout-payment") {
      map[CHECKOUT_GUEST_KEY] = "1";
    }
    if (scenario === "order-paid") {
      map[CHECKOUT_RESULT_KEY] = JSON.stringify({ ...FIXTURE_ORDER, odendi: true, odemeDurum: "ODENDI" });
    } else if (scenario === "order-bank-pending") {
      map[CHECKOUT_RESULT_KEY] = JSON.stringify(FIXTURE_ORDER);
    } else if (scenario === "order-paytr-fail") {
      map[CHECKOUT_RESULT_KEY] = JSON.stringify({
        ...FIXTURE_ORDER,
        odemeYontemi: "PAYTR",
        odemeDurum: "BEKLEMEDE",
        odendi: false,
      });
    }
    return map;
  })();

  const body = (() => {
    switch (scenario) {
      case "cart-empty":
      case "cart-populated":
        return <CartView />;
      case "checkout-gate":
      case "checkout-delivery":
      case "checkout-payment":
        return <CheckoutView />;
      case "order-bank-pending":
      case "order-paid":
      case "order-paytr-fail":
        return <OrderConfirmation />;
      default:
        return <CartView />;
    }
  })();

  return (
    <PreviewFixtureProvider
      key={`${scenario}-${localTheme}`}
      initialCartItems={initialCartItems}
      initialSession={initialSession}
      previewTheme={localTheme}
    >
      <Phase4ScenarioSeed scenario={scenario} />
      <StoreThemeProvider initialThemeCode={localTheme} brandColors={config.ayarlar}>
        <div className="min-h-screen bg-background">
          <div className="border-b border-border bg-muted/40 px-4 py-2 text-center text-xs text-muted-foreground">
            Phase 4 önizleme — yalıtılmış fixture; gerçek sepet, oturum ve sipariş gönderimi yok ({scenario})
          </div>
          <Phase4Container>{body}</Phase4Container>
        </div>
      </StoreThemeProvider>
    </PreviewFixtureProvider>
  );
}

function Phase4Container({ children }: { children: ReactNode }) {
  return <div className="container mx-auto max-w-5xl px-4 py-8">{children}</div>;
}