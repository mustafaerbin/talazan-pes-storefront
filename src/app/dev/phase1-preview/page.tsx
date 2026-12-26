import { notFound } from "next/navigation";
import { PreviewCanvas } from "./preview-canvas";

export default async function Phase1PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; primary?: string; secondary?: string }>;
}) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const params = await searchParams;
  return (
    <PreviewCanvas
      themeCode={params.theme ?? "modern"}
      primaryColor={params.primary}
      secondaryColor={params.secondary}
    />
  );
}