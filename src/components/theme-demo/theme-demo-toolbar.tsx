"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Maximize2, Monitor, Smartphone, Tablet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  adjacentThemeCode,
  THEME_DEMO_DISCLAIMER,
  type ThemeDemoScenario,
} from "@/lib/theme-demo/theme-demo-data";
import { themeCodes } from "@/themes/registry";
import { themeDemoHomePath, themeDemoListingPath, parseThemeDemoScenario } from "@/lib/theme-demo/paths";
import type { ThemeCode } from "@/types/api";
import { cn } from "@/lib/utils";

type DeviceFrame = "desktop" | "tablet" | "mobile";

export function ThemeDemoToolbar({
  themeCode,
  scenario,
  device,
  onDeviceChange,
  applyThemeHref,
  frameInnerWidth,
  expectedInnerWidth,
}: {
  themeCode: ThemeCode;
  scenario: ThemeDemoScenario;
  device: DeviceFrame;
  onDeviceChange: (d: DeviceFrame) => void;
  applyThemeHref?: string | null;
  frameInnerWidth?: number | null;
  expectedInnerWidth?: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const toggleScenario = () => {
    const next: ThemeDemoScenario = scenario === "identical" ? "recommended" : "identical";
    const params = new URLSearchParams(searchParams.toString());
    if (next === "identical") params.set("senaryo", "ayni");
    else params.delete("senaryo");
    const q = params.toString();
    router.push(`${pathname}${q ? `?${q}` : ""}`);
  };

  const goTheme = (code: ThemeCode) => {
    const path = pathname ?? "";
    if (!path.startsWith("/tema-onizleme")) {
      router.push(`/tema-onizleme/${code}${scenario === "identical" ? "?senaryo=ayni" : ""}`);
      return;
    }
    const base = path.replace(/^\/tema-onizleme\/[^/]+/, `/tema-onizleme/${code}`);
    const q = scenario === "identical" ? "?senaryo=ayni" : "";
    router.push(`${base}${q}`);
  };

  return (
    <div className="sticky top-0 z-50 border-b border-border bg-background">
      <p className="border-b border-border/60 px-3 py-1.5 text-center text-[11px] text-muted-foreground">
        {THEME_DEMO_DISCLAIMER}
      </p>
      <div className="mx-auto flex max-w-[100vw] flex-wrap items-center gap-2 px-3 py-2">
        <ThemeDemoThemePicker themeCode={themeCode} onSelect={goTheme} />
        <Button type="button" variant="outline" size="sm" onClick={() => goTheme(adjacentThemeCode(themeCode, -1))}>
          Önceki tema
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={() => goTheme(adjacentThemeCode(themeCode, 1))}>
          Sonraki tema
        </Button>
        <DeviceFrameButtons device={device} onDeviceChange={onDeviceChange} />
        <Button type="button" variant="outline" size="sm" onClick={toggleScenario}>
          {scenario === "identical" ? "Önerilen görünüm" : "Aynı içerikle karşılaştır"}
        </Button>
        <Button type="button" variant="outline" size="sm" asChild>
          <Link href={themeDemoHomePath(themeCode, scenario)}>Ana sayfa</Link>
        </Button>
        <Button type="button" variant="outline" size="sm" asChild>
          <Link href={themeDemoListingPath(themeCode, scenario)}>Katalog</Link>
        </Button>
        {applyThemeHref ? (
          <Button type="button" size="sm" asChild>
            <a href={applyThemeHref}>Bu temayı kullan</a>
          </Button>
        ) : (
          <Button type="button" size="sm" variant="secondary" disabled title="Yönetici oturumu gerekir">
            Bu temayı kullan
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-auto"
          aria-label="Tam ekran"
          onClick={() => {
            void document.documentElement.requestFullscreen?.();
          }}
        >
          <Maximize2 className="size-4" />
        </Button>
      </div>
      {expectedInnerWidth != null ? (
        <div className="flex justify-center border-t border-border/60 bg-muted/30 py-2">
          <p className="text-xs text-muted-foreground">
            iframe innerWidth: {frameInnerWidth ?? "…"} / hedef {expectedInnerWidth}px
          </p>
        </div>
      ) : null}
    </div>
  );
}

function ThemeDemoThemePicker({
  themeCode,
  onSelect,
}: {
  themeCode: ThemeCode;
  onSelect: (code: ThemeCode) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const themes = themeCodes;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (!rootRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        id="theme-demo-select"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        className="inline-flex h-9 min-w-[11rem] max-w-[11rem] items-center justify-between gap-2 rounded-md border border-border bg-background px-2 text-left text-sm"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="truncate">{themeCode}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Tema seç"
          className="absolute left-0 top-full z-[60] mt-1 max-h-[min(20rem,70vh)] w-[min(100%,14rem)] overflow-y-auto rounded-md border border-border bg-background py-1 text-sm shadow-lg"
        >
          {themes.map((t) => {
            const selected = t === themeCode;
            return (
              <li key={t} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    "flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-muted",
                    selected && "bg-secondary font-medium",
                  )}
                  onClick={() => {
                    onSelect(t);
                    setOpen(false);
                  }}
                >
                  <span className="flex-1 truncate">{t}</span>
                  {selected ? <Check className="size-4 shrink-0" aria-hidden /> : <span className="size-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function DeviceFrameButtons({
  device,
  onDeviceChange,
}: {
  device: DeviceFrame;
  onDeviceChange: (d: DeviceFrame) => void;
}) {
  const items: { id: DeviceFrame; label: string; icon: typeof Monitor }[] = [
    { id: "desktop", label: "Masaüstü", icon: Monitor },
    { id: "tablet", label: "Tablet", icon: Tablet },
    { id: "mobile", label: "Mobil", icon: Smartphone },
  ];
  return (
    <div className="flex rounded-md border border-border p-0.5">
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded px-2 text-xs",
            device === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
          )}
          onClick={() => onDeviceChange(id)}
        >
          <Icon className="size-3.5" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}

export { parseThemeDemoScenario };