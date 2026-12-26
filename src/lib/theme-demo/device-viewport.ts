export type ThemeDemoDevice = "desktop" | "tablet" | "mobile";

export const THEME_DEMO_DEVICE_VIEWPORT: Record<
  ThemeDemoDevice,
  { width: number; height: number; label: string }
> = {
  desktop: { width: 1440, height: 900, label: "Masaüstü" },
  tablet: { width: 768, height: 1024, label: "Tablet" },
  mobile: { width: 390, height: 844, label: "Mobil" },
};

export const THEME_DEMO_FRAME_QUERY = "cerceve";

export function withThemeDemoFrame(url: string): string {
  const parsed = new URL(url, "http://localhost");
  parsed.searchParams.set(THEME_DEMO_FRAME_QUERY, "1");
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}