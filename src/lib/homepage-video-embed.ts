const YOUTUBE_HOSTS = new Set(["www.youtube.com", "youtube.com", "youtu.be", "m.youtube.com"]);
const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

export function isAllowedVideoProviderUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    const host = u.hostname.toLowerCase();
    return YOUTUBE_HOSTS.has(host) || VIMEO_HOSTS.has(host);
  } catch {
    return false;
  }
}

/** Normalized https embed URL for iframe src, or empty string if unsupported. */
export function normalizedVideoEmbedUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || !isAllowedVideoProviderUrl(trimmed)) return "";
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    if (host === "youtu.be") {
      const id = u.pathname.replace(/\//g, "").trim();
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (YOUTUBE_HOSTS.has(host)) {
      const id = u.searchParams.get("v") ?? u.pathname.split("/").filter(Boolean).pop();
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (VIMEO_HOSTS.has(host)) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      return id ? `https://player.vimeo.com/video/${id}` : "";
    }
  } catch {
    return "";
  }
  return "";
}