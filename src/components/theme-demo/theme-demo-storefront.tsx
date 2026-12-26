"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ThemeDemoToolbar } from "@/components/theme-demo/theme-demo-toolbar";
import { ThemeDemoInner } from "@/components/theme-demo/theme-demo-inner";
import {
  normalizeThemeDemoCode,
  type ThemeDemoScenario,
} from "@/lib/theme-demo/theme-demo-data";
import { THEME_DEMO_DEVICE_VIEWPORT, THEME_DEMO_FRAME_QUERY, withThemeDemoFrame } from "@/lib/theme-demo/device-viewport";
import { cn } from "@/lib/utils";

type DemoView = "home" | "listing" | "pdp";

export function ThemeDemoStorefront({
  themeCode: initialTheme,
  scenario,
  view,
  productSlug,
  applyThemeHref,
}: {
  themeCode: string;
  scenario: ThemeDemoScenario;
  view: DemoView;
  productSlug?: string;
  applyThemeHref?: string | null;
}) {
  const themeCode = normalizeThemeDemoCode(initialTheme);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const frameMode = searchParams.get(THEME_DEMO_FRAME_QUERY) === "1";
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [frameInnerWidth, setFrameInnerWidth] = useState<number | null>(null);

  const iframeSrc = useMemo(() => {
    const q = searchParams.toString();
    const base = `${pathname}${q ? `?${q}` : ""}`;
    return withThemeDemoFrame(base);
  }, [pathname, searchParams]);

  useEffect(() => {
    if (frameMode) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "talazan-theme-demo-viewport-report") return;
      if (typeof event.data.innerWidth === "number") setFrameInnerWidth(event.data.innerWidth);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [frameMode]);

  useEffect(() => {
    if (!frameMode) return;
    const report = () => {
      window.parent.postMessage(
        { type: "talazan-theme-demo-viewport-report", innerWidth: window.innerWidth, innerHeight: window.innerHeight },
        "*",
      );
    };
    report();
    window.addEventListener("resize", report);
    return () => window.removeEventListener("resize", report);
  }, [frameMode]);

  if (frameMode) {
    return (
      <ThemeDemoInner themeCode={themeCode} scenario={scenario} view={view} productSlug={productSlug} />
    );
  }

  const spec = THEME_DEMO_DEVICE_VIEWPORT[device];

  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <ThemeDemoToolbar
        themeCode={themeCode}
        scenario={scenario}
        device={device}
        onDeviceChange={setDevice}
        applyThemeHref={applyThemeHref}
        frameInnerWidth={frameInnerWidth}
        expectedInnerWidth={spec.width}
      />
      <div className="flex min-h-0 flex-1 justify-center overflow-auto p-3">
        <iframe
          title={`Tema önizleme — ${themeCode}`}
          src={iframeSrc}
          className={cn("max-w-full rounded-lg border border-border bg-background shadow-lg")}
          style={{ width: spec.width, height: spec.height }}
        />
      </div>
    </div>
  );
}