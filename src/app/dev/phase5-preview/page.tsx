import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Phase5PreviewCanvas, type Phase5View } from "./phase5-preview-canvas";

const VIEWS: Phase5View[] = [
  "profile",
  "orders-populated",
  "orders-empty",
  "addresses",
  "favorites-empty",
  "login",
  "register",
  "validation",
];

export default async function Phase5PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; view?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const params = await searchParams;
  const view = VIEWS.includes(params.view as Phase5View) ? (params.view as Phase5View) : "profile";
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Önizleme yükleniyor…</div>}>
      <Phase5PreviewCanvas themeCode={params.theme ?? "modern"} view={view} />
    </Suspense>
  );
}