import { ThemeDemoStorefrontSuspense } from "@/components/theme-demo/theme-demo-storefront-suspense";
import { parseThemeDemoScenario } from "@/lib/theme-demo/paths";
import { buildThemeInstallAdminUrl } from "@/lib/theme-demo/admin-apply-url";
import { normalizeThemeDemoCode } from "@/lib/theme-demo/theme-demo-data";

export default async function ThemeDemoListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ themeCode: string }>;
  searchParams: Promise<{ senaryo?: string }>;
}) {
  const { themeCode } = await params;
  const sp = await searchParams;
  const scenario = parseThemeDemoScenario(new URLSearchParams({ senaryo: sp.senaryo ?? "" }));
  return (
    <ThemeDemoStorefrontSuspense
      themeCode={themeCode}
      scenario={scenario}
      view="listing"
      applyThemeHref={buildThemeInstallAdminUrl(normalizeThemeDemoCode(themeCode))}
    />
  );
}