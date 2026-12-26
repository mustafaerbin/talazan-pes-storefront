const DEFAULT_ADMIN = process.env.NEXT_PUBLIC_PES_ADMIN_URL ?? "http://localhost:24200";

/** Oturum tokenı taşımaz; yönetici girişinden sonra kurulum sihirbazına yönlendirir. */
export function buildThemeInstallAdminUrl(themeCode: string, adminOrigin = DEFAULT_ADMIN): string {
  const base = adminOrigin.replace(/\/+$/, "");
  const params = new URLSearchParams({ kurulumTema: themeCode.trim() });
  return `${base}/uikit/website-tema?${params.toString()}`;
}