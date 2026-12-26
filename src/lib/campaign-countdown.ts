const DEFAULT_TZ = "Europe/Istanbul";

export class CountdownConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CountdownConfigError";
  }
}

export function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (!Number.isInteger(year) || year < 1 || year > 9999) return false;
  if (!Number.isInteger(month) || month < 1 || month > 12) return false;
  if (!Number.isInteger(day) || day < 1) return false;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= last;
}

/** Explicit IANA id required when provided; absent → Europe/Istanbul. */
export function normalizeCountdownTimezone(raw?: string | null): string {
  const tz = raw?.trim();
  if (!tz) return DEFAULT_TZ;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    throw new CountdownConfigError(`Geçersiz saat dilimi: ${tz}`);
  }
}

export function tryNormalizeCountdownTimezone(raw?: string | null): string | null {
  try {
    return normalizeCountdownTimezone(raw);
  } catch {
    return null;
  }
}

/** Parse YYYY-MM-DDTHH:mm[:ss] as wall time in `timeZone` → UTC epoch ms. */
export function parseCampaignEndInstant(endsAt?: string | null, timeZone?: string | null): number | null {
  if (!endsAt?.trim()) return null;
  const trimmed = endsAt.trim();
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const ms = Date.parse(trimmed);
    return Number.isFinite(ms) ? ms : null;
  }
  const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6] ?? "0");
  if ([year, month, day, hour, minute, second].some((n) => !Number.isFinite(n))) return null;
  if (!isValidCalendarDate(year, month, day)) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) return null;

  let tz: string;
  try {
    tz = normalizeCountdownTimezone(timeZone);
  } catch {
    return null;
  }

  let utc = Date.UTC(year, month - 1, day, hour, minute, second);
  for (let i = 0; i < 3; i++) {
    const offsetMin = tzOffsetMinutes(new Date(utc), tz);
    const next = Date.UTC(year, month - 1, day, hour, minute, second) - offsetMin * 60_000;
    if (Math.abs(next - utc) < 1000) {
      utc = next;
      break;
    }
    utc = next;
  }
  return utc;
}

export function validateCampaignEndInput(
  endsAt?: string | null,
  timeZone?: string | null,
): { ok: true; endsAtMs: number; timeZone: string } | { ok: false; reason: string } {
  if (!endsAt?.trim()) return { ok: false, reason: "Bitiş tarihi zorunlu" };
  const trimmed = endsAt.trim();
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const ms = Date.parse(trimmed);
    if (!Number.isFinite(ms)) return { ok: false, reason: "Geçersiz ISO tarih" };
    const tz = timeZone?.trim() ? tryNormalizeCountdownTimezone(timeZone) : null;
    if (timeZone?.trim() && !tz) return { ok: false, reason: "Geçersiz saat dilimi" };
    return { ok: true, endsAtMs: ms, timeZone: tz ?? DEFAULT_TZ };
  }
  const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return { ok: false, reason: "Tarih formatı: YYYY-MM-DDTHH:mm" };
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6] ?? "0");
  if (!isValidCalendarDate(year, month, day)) return { ok: false, reason: "Geçersiz takvim tarihi" };
  if (hour > 23 || minute > 59 || second > 59) return { ok: false, reason: "Geçersiz saat" };
  const tzRaw = timeZone?.trim();
  if (tzRaw && !tryNormalizeCountdownTimezone(tzRaw)) return { ok: false, reason: "Geçersiz saat dilimi" };
  const ms = parseCampaignEndInstant(trimmed, timeZone);
  if (ms == null) return { ok: false, reason: "Tarih çözümlenemedi" };
  return { ok: true, endsAtMs: ms, timeZone: normalizeCountdownTimezone(timeZone) };
}

function tzOffsetMinutes(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return (asUtc - date.getTime()) / 60_000;
}

export function formatCountdownRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (d > 0) return `${d}g ${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}