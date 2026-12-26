/**
 * Mağaza panelinden gelen medya URL'lerini vitrin origin'inde çalışacak şekilde normalize eder.
 */
export function resolveStoreMediaUrl(raw?: string | null): string | null {
  if (!raw?.trim()) return null;
  const url = raw.trim();

  if (url.startsWith("/")) {
    return url.startsWith("/api/") ? url : url;
  }

  try {
    const parsed = new URL(url);
    const path = `${parsed.pathname}${parsed.search}`;
    if (path.startsWith("/api/")) {
      return path;
    }
    if (
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.port === "28081"
    ) {
      return path.startsWith("/") ? path : `/${path}`;
    }
  } catch {
    if (url.includes("/api/")) {
      const idx = url.indexOf("/api/");
      return url.slice(idx);
    }
  }

  return url;
}