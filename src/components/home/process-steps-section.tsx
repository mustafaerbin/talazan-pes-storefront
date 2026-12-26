"use client";

import Image from "next/image";
import Link from "next/link";
import { HomepageSectionIcon } from "@/components/home/homepage-section-icon";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import {
  parseProcessSteps,
  processStepsHaveContent,
  safeAccentColor,
} from "@/lib/home-faq-process";
import { resolveProcessStepSurface } from "@/lib/process-step-surfaces";
import { isSafeHref, settingBoolean, settingString } from "@/lib/home-section-contract";
import { useThemeCode } from "@/themes/provider";
import { cn } from "@/lib/utils";
import type { HomeSection } from "@/types/api";

export function ProcessStepsSection({
  section,
  builderPreview = false,
}: {
  section: HomeSection;
  builderPreview?: boolean;
}) {
  const themeCode = useThemeCode();
  const steps = parseProcessSteps(section);
  const hasContent = processStepsHaveContent(steps);
  if (!hasContent && !builderPreview) return null;

  const layout = settingString(section, "layout") ?? "colored";
  const showNumbers = settingBoolean(section, "showNumbers", true);
  const intro = settingString(section, "intro");
  const eyebrow = settingString(section, "eyebrow");
  const headingId = `home-steps-${section.id}`;
  const colored = layout !== "minimal";

  return (
    <section
      className="premium-process-steps theme-home-section container mx-auto w-full overflow-x-hidden px-4 py-4 md:py-6"
      aria-labelledby={section.baslik ? headingId : undefined}
    >
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
      ) : null}
      {section.baslik ? (
        <h2 id={headingId} className="mt-2 text-2xl font-semibold tracking-tight text-foreground md:text-[1.65rem]">
          {section.baslik}
        </h2>
      ) : null}
      {section.altBaslik ? <p className="mt-2 text-sm text-muted-foreground">{section.altBaslik}</p> : null}
      {intro ? <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{intro}</p> : null}
      <ol className="mt-8 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const surface = colored
            ? resolveProcessStepSurface(themeCode, index, step.accentColor)
            : {
                cardClass: "border border-border bg-card text-foreground",
                iconClass: "text-primary",
                numberClass: "text-muted-foreground/40",
                subtitleClass: "text-muted-foreground",
                style: undefined,
              };
          const accent = safeAccentColor(step.accentColor);
          const imageUrl = resolveStoreMediaUrl(step.resimUrl);
          const number = String(index + 1).padStart(2, "0");
          return (
            <li key={step.id} className="min-w-0">
              <article
                className={cn(
                  "relative flex h-full min-h-[11.5rem] flex-col rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-soft)]",
                  surface.cardClass,
                  colored && !surface.style && "bg-card",
                )}
                style={surface.style}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-background/70",
                      surface.iconClass,
                    )}
                    style={accent ? { borderColor: `${accent}55`, color: accent } : undefined}
                  >
                    {imageUrl ? (
                      <span className="relative size-7 overflow-hidden rounded-md">
                        <Image src={imageUrl} alt="" fill className="object-contain" sizes="28px" />
                      </span>
                    ) : (
                      <HomepageSectionIcon name={step.icon} className="size-5 shrink-0" />
                    )}
                  </span>
                  {showNumbers ? (
                    <span className={cn("select-none text-4xl font-bold leading-none", surface.numberClass)} aria-hidden>
                      {number}
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{step.baslik || (builderPreview ? `Adım ${index + 1}` : "")}</h3>
                {step.altBaslik ? (
                  <p className={cn("mt-1 text-sm font-medium", surface.subtitleClass)} style={accent ? { color: accent } : undefined}>
                    {step.altBaslik}
                  </p>
                ) : null}
                {step.aciklama ? <p className="mt-2 text-sm leading-relaxed text-foreground/80">{step.aciklama}</p> : null}
                {isSafeHref(step.url) ? (
                  <Link
                    href={step.url!}
                    className="mt-auto inline-flex min-h-11 items-center pt-4 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {step.ctaMetin?.trim() || "İncele"}
                  </Link>
                ) : null}
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}