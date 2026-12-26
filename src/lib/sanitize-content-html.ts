const UNSAFE_TAGS = /<(script|style|iframe|object|embed|link|meta|form|input|button|textarea|svg|math)[\s\S]*?>[\s\S]*?<\/\1>/gi;
const UNSAFE_SELF_CLOSING = /<(script|style|iframe|object|embed|link|meta|form|input|button|textarea|svg|math)[^>]*\/?>/gi;
const EVENT_HANDLER = /\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const UNSAFE_URL = /\s(href|src)\s*=\s*(['"]?)\s*(javascript:|data:|vbscript:|file:)/gi;

export function sanitizeContentHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/&nbsp;/gi, " ")
    .replace(UNSAFE_TAGS, "")
    .replace(UNSAFE_SELF_CLOSING, "")
    .replace(EVENT_HANDLER, "")
    .replace(UNSAFE_URL, " $1=$2")
    .replace(/javascript:/gi, "")
    .replace(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/gi, (_match, _quoted, dbl, sgl) => {
      const value = String(dbl ?? sgl ?? "");
      const align = /text-align\s*:\s*(left|center|right|justify)/i.exec(value);
      return align?.[1] ? ` style="text-align: ${align[1].toLowerCase()}"` : "";
    });
}

export function isSafeMediaUrl(raw?: string | null): boolean {
  if (!raw?.trim()) return false;
  const url = raw.trim();
  const lower = url.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:") ||
    lower.startsWith("file:")
  ) {
    return false;
  }
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  return lower.startsWith("https://") || lower.startsWith("http://");
}
