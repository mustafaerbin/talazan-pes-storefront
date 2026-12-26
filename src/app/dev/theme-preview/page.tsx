import { notFound } from "next/navigation";
import { identicalPreviewPayloadDigest } from "@/lib/identical-preview-payload-digest.server";
import { ThemePreviewCanvas } from "./theme-preview-canvas";

export default async function ThemePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{
    theme?: string;
    layout?: string;
    primary?: string;
    secondary?: string;
    accent?: string;
    capture?: string;
    view?: string;
    palette?: string;
    fault?: string;
    content?: string;
    aboutNav?: string;
    aboutLabel?: string;
    aboutPos?: string;
    builder03?: string;
    scenario?: string;
    stress?: string;
  }>;
}) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const params = await searchParams;
  const layout = params.layout === "mobile" ? "mobile" : "desktop";
  const view = ["home", "listing", "pdp", "footer"].includes(params.view ?? "")
    ? (params.view as "home" | "listing" | "pdp" | "footer")
    : "home";
  const capture = params.capture === "1" || params.capture === "true";
  const useSharedPalette = params.palette === "shared";
  const previewScenario =
    params.scenario === "identical" || params.scenario === "recommended" ? params.scenario : "recommended";

  return (
    <ThemePreviewCanvas
      themeCode={params.theme ?? "modern"}
      layout={layout}
      primary={params.primary}
      secondary={params.secondary}
      accent={params.accent}
      capture={capture}
      view={view}
      initialSharedPalette={useSharedPalette}
      mediaFault={params.fault}
      contentMode={params.content === "rich" ? "rich" : "svg"}
      aboutNav={params.aboutNav === "1" || params.aboutNav === "true"}
      aboutLabel={params.aboutLabel}
      aboutPos={params.aboutPos}
      builder03={params.builder03 === "1" || params.builder03 === "true"}
      previewScenario={previewScenario}
      stressFixture={params.stress === "1"}
      identicalPayloadDigest={previewScenario === "identical" ? identicalPreviewPayloadDigest() : undefined}
    />
  );
}