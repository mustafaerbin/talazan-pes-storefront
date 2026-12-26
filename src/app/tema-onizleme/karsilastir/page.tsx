"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { themeDemoHomePath } from "@/lib/theme-demo/paths";
import { withThemeDemoFrame } from "@/lib/theme-demo/device-viewport";
import { resolveThemeCode } from "@/themes/registry";

export default function ThemeComparePage() {
  const params = useSearchParams();
  const left = resolveThemeCode(params.get("sol") ?? "mega-market");
  const right = resolveThemeCode(params.get("sag") ?? "studio");
  const mode = params.get("senaryo") === "ayni" ? "identical" : "recommended";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border px-4 py-3">
        <h1 className="text-lg font-semibold">Tema karşılaştırma</h1>
        <p className="text-sm text-muted-foreground">
          Aynı içerik modu: {mode === "identical" ? "evet" : "önerilen şablon"} — kayıt yapılmaz.
        </p>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <Link className="text-primary underline" href={themeDemoHomePath(left, mode)}>
            {left} tek başına
          </Link>
          <Link className="text-primary underline" href={themeDemoHomePath(right, mode)}>
            {right} tek başına
          </Link>
        </div>
      </header>
      <div className="grid flex-1 gap-2 p-2 lg:grid-cols-2">
        {[
          { code: left, label: "Sol tema" },
          { code: right, label: "Sağ tema" },
        ].map(({ code, label }) => (
          <div key={code} className="flex min-h-[70vh] flex-col rounded-lg border border-border">
            <p className="border-b border-border px-3 py-2 text-sm font-medium">
              {label}: {code}
            </p>
            <iframe
              title={`${label} ${code}`}
              src={withThemeDemoFrame(themeDemoHomePath(code, mode))}
              className="min-h-0 flex-1 w-full bg-muted"
            />
          </div>
        ))}
      </div>
    </div>
  );
}