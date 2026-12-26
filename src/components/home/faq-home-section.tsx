"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { HomepageSectionIcon } from "@/components/home/homepage-section-icon";
import { resolveStoreMediaUrl } from "@/lib/media-url";
import { sanitizeContentHtml } from "@/lib/sanitize-content-html";
import {
  faqSource,
  looksLikeHtml,
  parseFaqItems,
  safeAccentColor,
  type FaqHomeItem,
} from "@/lib/home-faq-process";
import { settingBoolean, settingString } from "@/lib/home-section-contract";
import { storeService } from "@/services/store.service";
import { faqIllustrationPathForTheme } from "@/lib/vitrin-demo-media";
import { useThemeCode } from "@/themes/provider";
import { cn } from "@/lib/utils";
import type { HomeSection } from "@/types/api";

export function FaqHomeSection({
  section,
  firmaId,
  builderPreview = false,
}: {
  section: HomeSection;
  firmaId: number;
  builderPreview?: boolean;
}) {
  const themeCode = useThemeCode();
  const source = faqSource(section);
  const homepageItems = useMemo(() => parseFaqItems(section), [section]);
  const [sharedItems, setSharedItems] = useState<FaqHomeItem[]>([]);

  useEffect(() => {
    if (source !== "site_sss") {
      setSharedItems([]);
      return;
    }
    let cancelled = false;
    storeService
      .getFaq(firmaId)
      .then((rows) => {
        if (cancelled) return;
        setSharedItems(
          rows
            .filter((row) => row.soru?.trim())
            .map((row, index) => ({
              id: row.id != null ? `sss-${row.id}` : `sss-${index + 1}`,
              soru: row.soru!.trim(),
              cevap: row.cevap ?? "",
            })),
        );
      })
      .catch(() => {
        if (!cancelled) setSharedItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [firmaId, source]);

  const items = source === "site_sss" ? sharedItems : homepageItems;
  const layout = settingString(section, "layout") ?? "image_left";
  const configuredImageUrl = resolveStoreMediaUrl(settingString(section, "resimUrl"));
  const mediaSource = settingString(section, "mediaSource");
  const explicitlyRemoved = mediaSource === "none" || settingString(section, "themeAssetKey") === "";
  const themeFallbackIllustration = explicitlyRemoved ? undefined : faqIllustrationPathForTheme(themeCode);
  const illustrationSrc = configuredImageUrl ?? (layout !== "full" ? themeFallbackIllustration : undefined);
  const showImage = layout !== "full" && Boolean(illustrationSrc);
  const useSplitLayout = showImage && layout !== "full";
  const firstOpen = settingBoolean(section, "firstOpen", true);
  const intro = settingString(section, "intro");
  const eyebrow = settingString(section, "eyebrow");
  const sectionAccent = safeAccentColor(settingString(section, "accentColor"));
  const headingId = `home-faq-${section.id}`;

  if (!items.length && !builderPreview) return null;

  const accordionItemClass = cn(
    "overflow-hidden border bg-card transition-colors",
    themeCode === "mega-market" && "rounded-[var(--radius-card)] border-border shadow-[var(--shadow-soft)]",
    themeCode === "studio" && "rounded-none border-x-0 border-t-0 border-b border-border bg-transparent shadow-none first:border-t",
    themeCode === "sidebar" && "rounded-[var(--radius-card)] border-border bg-muted/30",
  );

  const questions = (
    <Accordion.Root
      type="single"
      collapsible
      defaultValue={firstOpen && items[0] ? items[0].id : undefined}
      className={cn(themeCode === "studio" ? "divide-y divide-border" : "space-y-3")}
    >
      {items.map((item) => {
        const accent = safeAccentColor(item.accentColor) ?? sectionAccent;
        return (
          <Accordion.Item
            key={item.id}
            value={item.id}
            className={accordionItemClass}
            style={accent && themeCode === "mega-market" ? { borderColor: `${accent}44` } : undefined}
          >
            <Accordion.Header>
              <Accordion.Trigger
                className="group flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-foreground hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none"
                aria-label={item.soru}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <HomepageSectionIcon
                    name={item.icon}
                    className={cn("size-4 shrink-0", themeCode === "sidebar" ? "text-primary" : "text-primary")}
                  />
                  <span className="text-pretty">{item.soru}</span>
                </span>
                <ChevronDown
                  className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
                  aria-hidden
                />
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
              <FaqAnswer text={item.cevap} />
            </Accordion.Content>
          </Accordion.Item>
        );
      })}
    </Accordion.Root>
  );

  return (
    <section
      className="premium-faq theme-home-section container mx-auto w-full overflow-x-hidden px-4 py-6 md:py-8"
      aria-labelledby={section.baslik ? headingId : undefined}
    >
      <div
        className={cn(
          "grid items-start gap-8",
          useSplitLayout ? "lg:grid-cols-[minmax(0,0.35fr)_minmax(0,0.65fr)]" : "max-w-3xl",
        )}
      >
        <div className={cn(showImage && layout === "image_right" && "lg:order-2")}>
          {eyebrow ? (
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
          ) : null}
          {section.baslik ? (
            <h2 id={headingId} className="mt-2 text-2xl font-semibold tracking-tight text-foreground md:text-[1.65rem]">
              {section.baslik}
            </h2>
          ) : null}
          {section.altBaslik ? <p className="mt-2 text-sm text-muted-foreground">{section.altBaslik}</p> : null}
          {intro ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{intro}</p> : null}
          {showImage && illustrationSrc ? (
            <div className={cn("mt-6 flex max-h-52 items-center justify-center", layout === "image_right" && "lg:mt-8")}>
              <Image
                src={illustrationSrc}
                alt={settingString(section, "altText") || section.baslik || ""}
                width={320}
                height={280}
                className="max-h-52 w-auto object-contain"
                sizes="(max-width: 1024px) 40vw, 320px"
                unoptimized={illustrationSrc.endsWith(".svg")}
              />
            </div>
          ) : null}
        </div>
        <div className={showImage && layout === "image_right" ? "lg:order-1" : undefined}>{questions}</div>
      </div>
    </section>
  );
}

function FaqAnswer({ text }: { text: string }) {
  if (!text.trim()) {
    return <div className="px-4 pb-4 text-sm text-muted-foreground"> </div>;
  }
  if (looksLikeHtml(text)) {
    return (
      <div
        className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: sanitizeContentHtml(text) }}
      />
    );
  }
  return <p className="whitespace-pre-wrap px-4 pb-4 text-sm leading-relaxed text-muted-foreground">{text}</p>;
}