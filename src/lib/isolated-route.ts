import { headers } from "next/headers";

/** Middleware tarafından yalnızca eşleşen yollarda ayarlanır; istemci spoof silinir. */
export async function readIsolatedRouteFlags(): Promise<{
  themeDemo: boolean;
  fixturePreview: boolean;
}> {
  const h = await headers();
  return {
    themeDemo: h.get("x-talazan-theme-demo") === "1",
    fixturePreview: h.get("x-talazan-fixture-preview") === "1",
  };
}

export async function isIsolatedStorefrontRoute(): Promise<boolean> {
  const f = await readIsolatedRouteFlags();
  return f.themeDemo || f.fixturePreview;
}