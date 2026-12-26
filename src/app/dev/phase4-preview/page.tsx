import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Phase4PreviewCanvas, type Phase4Scenario } from "./phase4-preview-canvas";

const SCENARIOS: Phase4Scenario[] = [
  "cart-empty",
  "cart-populated",
  "checkout-gate",
  "checkout-delivery",
  "checkout-payment",
  "order-bank-pending",
  "order-paid",
  "order-paytr-fail",
];

export default async function Phase4PreviewPage({
  searchParams,
}: {
  searchParams: Promise<{
    theme?: string;
    scenario?: string;
    palette?: string;
    adim?: string;
  }>;
}) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  const params = await searchParams;
  const scenario = SCENARIOS.includes(params.scenario as Phase4Scenario)
    ? (params.scenario as Phase4Scenario)
    : "cart-populated";
  const sharedPalette = params.palette === "shared";

  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Önizleme yükleniyor…</div>}>
      <Phase4PreviewCanvas themeCode={params.theme ?? "modern"} scenario={scenario} sharedPalette={sharedPalette} />
    </Suspense>
  );
}