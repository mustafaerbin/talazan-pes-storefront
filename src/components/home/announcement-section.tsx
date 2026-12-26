"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { isSafeHref } from "@/lib/home-section-contract";
import {
  formatCountdownRemaining,
  normalizeCountdownTimezone,
  parseCampaignEndInstant,
} from "@/lib/campaign-countdown";

export function AnnouncementSection({
  title,
  subtitle,
  href,
  countdownEndsAt,
  countdownTimezone,
  showCountdown,
  countdownExpiredMessage,
}: {
  title?: string;
  subtitle?: string;
  href?: string;
  countdownEndsAt?: string;
  countdownTimezone?: string;
  showCountdown?: boolean;
  countdownExpiredMessage?: string;
}) {
  const tz = useMemo(() => normalizeCountdownTimezone(countdownTimezone), [countdownTimezone]);
  const endMs = useMemo(
    () => (showCountdown ? parseCampaignEndInstant(countdownEndsAt, tz) : null),
    [countdownEndsAt, showCountdown, tz],
  );
  const invalidCountdown = Boolean(showCountdown && countdownEndsAt?.trim() && endMs == null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!showCountdown || endMs == null) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [showCountdown, endMs]);

  if (!title && !subtitle && !showCountdown) return null;

  const expired = showCountdown && endMs != null && endMs <= now;
  const remainingLabel =
    showCountdown && endMs != null && !expired ? formatCountdownRemaining(endMs - now) : null;
  const expiredLabel = countdownExpiredMessage?.trim() || "Kampanya sona erdi";

  const content = (
    <div className="container mx-auto px-4 py-4 text-center">
      {title ? <p className="text-sm font-semibold">{title}</p> : null}
      {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
      {showCountdown ? (
        <p className="mt-2 text-xs text-muted-foreground" data-campaign-countdown suppressHydrationWarning>
          {invalidCountdown
            ? "Geçersiz kampanya tarihi"
            : expired
              ? expiredLabel
              : remainingLabel
                ? `Kalan süre: ${remainingLabel}`
                : null}
        </p>
      ) : null}
    </div>
  );

  return (
    <section className="border-y border-border bg-secondary/40" aria-label={title ?? "Duyuru"}>
      {isSafeHref(href) ? <Link href={href!}>{content}</Link> : content}
    </section>
  );
}