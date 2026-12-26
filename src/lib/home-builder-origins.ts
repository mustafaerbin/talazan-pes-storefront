/** Authorized admin origins that may embed /embed/home-preview (dev defaults). */
export const HOME_BUILDER_DEV_PARENT_ORIGINS = [
  "http://localhost:24200",
  "http://127.0.0.1:24200",
] as const;

/** Live admin origins that embed the homepage builder. */
export const HOME_BUILDER_PROD_PARENT_ORIGINS = [
  "https://pes.talazan.com.tr",
  "https://ramazonsoft.com.tr",
  "https://www.ramazonsoft.com.tr",
] as const;

function splitOrigins(value: string | undefined): string[] {
  return value?.trim() ? value.trim().split(/\s+/).filter(Boolean) : [];
}

/** postMessage / CSP parent origins for the homepage builder iframe. */
export function resolveHomeBuilderParentOrigins(): string[] {
  const fromEnv = splitOrigins(process.env.NEXT_PUBLIC_HOME_BUILDER_PARENT_ORIGINS);
  if (fromEnv.length) return fromEnv;
  if (process.env.NODE_ENV === "development") return [...HOME_BUILDER_DEV_PARENT_ORIGINS];
  return [...HOME_BUILDER_PROD_PARENT_ORIGINS];
}

/** CSP frame-ancestors value for /embed/* routes. */
export function resolveHomeBuilderFrameAncestors(): string {
  const fromEnv = process.env.HOME_BUILDER_FRAME_ANCESTORS?.trim();
  if (fromEnv) return fromEnv;
  const origins = resolveHomeBuilderParentOrigins();
  if (origins.length) return origins.join(" ");
  return "'self'";
}

export function isAllowedHomeBuilderParentOrigin(origin: string): boolean {
  if (!origin?.trim()) return false;
  return resolveHomeBuilderParentOrigins().includes(origin);
}
