import { notFound } from "next/navigation";
import { ComponentPreviewClient } from "@/app/embed/component-preview/component-preview-client";
import type { PreviewContentMode } from "@/lib/component-preview/build-preview-section";

export default async function DevComponentPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ componentId: string }>;
  searchParams: Promise<{
    variant?: string;
    theme?: string;
    viewport?: string;
    contentMode?: string;
    capture?: string;
  }>;
}) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const { componentId } = await params;
  const sp = await searchParams;
  const variant = sp.variant?.trim() || "default";
  const theme = sp.theme?.trim() || "mega-market";
  const viewport =
    sp.viewport === "mobile" || sp.viewport === "tablet" ? sp.viewport : "desktop";
  const contentMode: PreviewContentMode = sp.contentMode === "empty" ? "empty" : "sample";
  const capture = sp.capture === "1" || sp.capture === "true";

  return (
    <ComponentPreviewClient
      componentId={componentId}
      variant={variant}
      themeCode={theme}
      viewport={viewport}
      contentMode={contentMode}
      capture={capture}
    />
  );
}