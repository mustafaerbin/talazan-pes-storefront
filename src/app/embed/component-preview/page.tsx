import type { Metadata } from "next";
import { ComponentPreviewClient } from "./component-preview-client";
import type { PreviewContentMode } from "@/lib/component-preview/build-preview-section";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function EmbedComponentPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{
    componentId?: string;
    variant?: string;
    theme?: string;
    viewport?: string;
    contentMode?: string;
    capture?: string;
  }>;
}) {
  const params = await searchParams;
  const componentId = params.componentId?.trim() || "baslik";
  const variant = params.variant?.trim() || "default";
  const theme = params.theme?.trim() || "mega-market";
  const viewport =
    params.viewport === "mobile" || params.viewport === "tablet" ? params.viewport : "desktop";
  const contentMode: PreviewContentMode = params.contentMode === "empty" ? "empty" : "sample";
  const capture = params.capture === "1" || params.capture === "true";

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