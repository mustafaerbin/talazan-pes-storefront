import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Phase6PreviewCanvas, type Phase6View } from "./phase6-preview-canvas";

const VIEWS: Phase6View[] = ["contact", "faq", "blog"];

export default async function Phase6PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; view?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const params = await searchParams;
  const view = VIEWS.includes(params.view as Phase6View) ? (params.view as Phase6View) : "contact";
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Önizleme yükleniyor…</div>}>
      <div id="phase6-preview-root" data-preview-ready="false">
        <Phase6PreviewCanvas themeCode={params.theme ?? "modern"} view={view} />
      </div>
    </Suspense>
  );
}