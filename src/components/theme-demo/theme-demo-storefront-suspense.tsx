"use client";

import { Suspense } from "react";
import { ThemeDemoStorefront } from "@/components/theme-demo/theme-demo-storefront";
import type { ThemeDemoScenario } from "@/lib/theme-demo/theme-demo-data";

type Props = {
  themeCode: string;
  scenario: ThemeDemoScenario;
  view: "home" | "listing" | "pdp";
  productSlug?: string;
  applyThemeHref?: string | null;
};

function ThemeDemoLoadingFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center bg-muted/20 px-4 text-sm text-muted-foreground">
      Önizleme yükleniyor…
    </div>
  );
}

export function ThemeDemoStorefrontSuspense(props: Props) {
  return (
    <Suspense fallback={<ThemeDemoLoadingFallback />}>
      <ThemeDemoStorefront {...props} />
    </Suspense>
  );
}