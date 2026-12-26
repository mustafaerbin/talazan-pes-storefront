"use client";

import type React from "react";
import Link from "next/link";
import {
  AtSign,
  Briefcase,
  Globe,
  Mail,
  Phone,
  Play,
  Users,
} from "lucide-react";
import { FooterNavLink } from "@/components/layout/footer-nav-link";
import { MerchantLogo } from "@/components/layout/merchant-logo";
import { LABELS, ROUTES } from "@/config/constants";
import type { FooterColumn, StoreConfigDto } from "@/types/api";
import { useThemePresentation } from "@/themes/provider";
import { classifyFooterColumn, parseFooterVisual } from "@/lib/footer-visual";
import { cn } from "@/lib/utils";

interface SiteFooterProps {
  config: StoreConfigDto;
}

function parseFooterColumns(raw?: string): FooterColumn[] {
  if (!raw) return [];
  try {
    return JSON.parse(raw) as FooterColumn[];
  } catch {
    return [];
  }
}

function parsePaymentLogos(raw?: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as string[] | { logos?: string[] };
    return Array.isArray(parsed) ? parsed : parsed.logos ?? [];
  } catch {
    return [];
  }
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SiteFooter({ config }: SiteFooterProps) {
  const footerLayout = useThemePresentation().footer.layout;
  const footer = config.footer;
  const ayarlar = config.ayarlar;
  const logoUrl = config.header?.logoUrl?.trim() || ayarlar?.logoUrl?.trim() || "";
  const columns = parseFooterColumns(footer?.kolonlar);
  const paymentLogos = parsePaymentLogos(footer?.odemeLogolari);
  const visual = parseFooterVisual(footer?.ekAyarlar);

  const defaultColumns: FooterColumn[] = [
    {
      baslik: LABELS.categories,
      linkler: [
        { etiket: LABELS.allProducts, url: ROUTES.search },
        { etiket: LABELS.newArrivals, url: ROUTES.catalog("yeni") },
        { etiket: LABELS.bestSellers, url: ROUTES.catalog("cok-satan") },
        { etiket: LABELS.discountedProducts, url: ROUTES.catalog("indirimli") },
        { etiket: LABELS.brands, url: ROUTES.catalog("markalar") },
      ],
    },
    {
      baslik: LABELS.corporate,
      linkler: [
        { etiket: LABELS.about, url: ROUTES.about },
        { etiket: LABELS.contact, url: ROUTES.contact },
      ],
    },
    {
      baslik: LABELS.customerService,
      linkler: [
        { etiket: LABELS.faq, url: ROUTES.faq },
        { etiket: LABELS.orderTracking, url: ROUTES.orderTracking },
        { etiket: LABELS.helpCenter, url: ROUTES.helpCenter },
      ],
    },
    {
      baslik: "Yasal",
      linkler: [
        { etiket: LABELS.privacy, url: ROUTES.privacy },
        { etiket: LABELS.terms, url: ROUTES.terms },
      ],
    },
  ];

  const displayColumns = (columns.length > 0 ? columns : defaultColumns)
    .map((column) => ({
      ...column,
      linkler: column.linkler.filter((link) => link.url !== ROUTES.blog && link.etiket !== LABELS.blog),
    }))
    .filter((column) => column.linkler.length > 0)
    .filter((column) => {
      const kind = classifyFooterColumn(column.baslik);
      if (kind === "categories") return visual.kategoriGoster;
      if (kind === "corporate") return visual.kurumsalGoster;
      if (kind === "support") return visual.musteriHizmetGoster;
      if (kind === "legal") return visual.yasalGoster;
      return true;
    })
    .sort((left, right) => {
      const order = visual.blokSirasi;
      const leftKind = classifyFooterColumn(left.baslik);
      const rightKind = classifyFooterColumn(right.baslik);
      const leftIndex = leftKind === "custom" ? 99 : order.indexOf(leftKind);
      const rightIndex = rightKind === "custom" ? 99 : order.indexOf(rightKind);
      return leftIndex - rightIndex;
    });

  const socialLinks = [
    { href: ayarlar?.instagramUrl, label: "Instagram", icon: InstagramIcon },
    { href: ayarlar?.facebookUrl, label: "Facebook", icon: Users },
    { href: ayarlar?.twitterUrl, label: "Twitter", icon: AtSign },
    { href: ayarlar?.youtubeUrl, label: "YouTube", icon: Play },
    { href: ayarlar?.linkedinUrl, label: "LinkedIn", icon: Briefcase },
  ].filter((s) => s.href);

  const description = visual.aciklama || config.ayarlar?.siteAciklama;
  const premiumCompactFooter =
    footerLayout === "mega-columns" || footerLayout === "studio-minimal" || footerLayout === "sidebar-aligned";
  const paddingClass =
    visual.bosluk === "compact" || premiumCompactFooter
      ? "py-7 md:py-8"
      : visual.bosluk === "spacious"
        ? "py-16"
        : "py-12";

  return (
    <footer
      data-chrome-element="footer"
      className={cn(
        "site-footer-with-fab mt-16 border-t bg-[hsl(var(--footer-bg))] text-[hsl(var(--footer-fg))]",
        footerLayout === "cosmetics-spacious" && "mt-20",
        visual.hizalama === "center" && "text-center",
      )}
      style={{
        backgroundColor: visual.arkaPlan ?? undefined,
        color: visual.yazi ?? undefined,
      }}
    >
      <div
        className={cn(
          "container mx-auto grid min-w-0 gap-10 px-4 [overflow-wrap:anywhere]",
          paddingClass,
          footerLayout === "minimal-slim" && "max-w-6xl gap-8 md:grid-cols-2 lg:grid-cols-4",
          footerLayout === "fashion-centered" &&
            "max-w-5xl gap-8 text-center md:grid-cols-2 lg:grid-cols-4 lg:text-left",
          footerLayout === "electronics-util" && "gap-6 md:grid-cols-2 lg:grid-cols-5 lg:text-sm",
          footerLayout === "cosmetics-spacious" && "max-w-6xl md:grid-cols-2 lg:grid-cols-6",
          (footerLayout === "modern-columns" || !footerLayout) && "md:grid-cols-2 lg:grid-cols-6",
          footerLayout === "mega-columns" && "gap-6 md:grid-cols-2 lg:text-sm",
          footerLayout === "studio-minimal" && "max-w-6xl gap-8 md:grid-cols-2",
          footerLayout === "sidebar-aligned" && "max-w-none gap-8 md:grid-cols-2",
          premiumCompactFooter && "lg:[grid-template-columns:minmax(0,1.5fr)_repeat(var(--footer-cols),minmax(0,1fr))]",
          footerLayout === "tech-info" && "gap-6 md:grid-cols-3 lg:grid-cols-5 lg:text-sm",
          footerLayout === "boutique-soft" && "max-w-5xl gap-10 text-center md:grid-cols-2 lg:grid-cols-4 lg:text-left",
          visual.mobilDuzen === "stack" && "grid-cols-1",
        )}
        style={premiumCompactFooter ? ({ "--footer-cols": Math.max(1, displayColumns.length) } as React.CSSProperties) : undefined}
      >
        <div
          data-chrome-element="footer-brand"
          className={cn(
            "space-y-4",
            !premiumCompactFooter && "lg:col-span-2",
            footerLayout === "fashion-centered" && "mx-auto flex flex-col items-center lg:col-span-2 lg:items-start lg:text-left",
            footerLayout === "minimal-slim" && "md:col-span-2 lg:col-span-1",
          )}
        >
          {visual.logoGoster && (
            <Link href={ROUTES.home} className="inline-flex flex-col gap-2">
              <MerchantLogo
                logoUrl={logoUrl}
                title={config.firmaIsim}
                tone="footer"
                textClassName="text-lg leading-snug"
              />
            </Link>
          )}
          {visual.aciklamaGoster && description && (
            <p className="footer-muted max-w-sm text-sm leading-relaxed">
              {description}
            </p>
          )}
          <ul className="footer-muted space-y-2.5 text-sm">
            {visual.emailGoster && ayarlar?.iletisimEmail && (
              <li>
                <a
                  href={`mailto:${ayarlar.iletisimEmail}`}
                  className={cn("footer-link flex items-center gap-2.5", premiumCompactFooter ? "min-h-8" : "min-h-11")}
                >
                  <Mail className="footer-icon size-4 shrink-0" />
                  {ayarlar.iletisimEmail}
                </a>
              </li>
            )}
            {visual.telefonGoster && ayarlar?.iletisimTelefon && (
              <li>
                <a
                  href={`tel:${ayarlar.iletisimTelefon.replace(/\s/g, "")}`}
                  className={cn("footer-link flex items-center gap-2.5", premiumCompactFooter ? "min-h-8" : "min-h-11")}
                >
                  <Phone className="footer-icon size-4 shrink-0" />
                  {ayarlar.iletisimTelefon}
                </a>
              </li>
            )}
            {visual.adresGoster && ayarlar?.iletisimAdres && (
              <li className="flex items-start gap-2.5">
                <Globe className="footer-icon mt-0.5 size-4 shrink-0" />
                {ayarlar.iletisimAdres}
              </li>
            )}
          </ul>
          {visual.sosyalGoster && socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {socialLinks.map(({ href, label, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="footer-social touch-target inline-flex items-center justify-center border"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          )}
        </div>

        {displayColumns.map((column) => {
          const columnBody = (
            <ul className={cn("text-sm", premiumCompactFooter ? "space-y-2" : "space-y-3")}>
              {column.linkler.map((link) => (
                <li key={`${link.url}-${link.etiket}`}>
                  <FooterNavLink
                    href={link.url}
                    label={link.etiket}
                    phone={ayarlar?.iletisimTelefon}
                    email={ayarlar?.iletisimEmail}
                    className="footer-link"
                  />
                </li>
              ))}
            </ul>
          );
          return (
            <div
              key={column.baslik}
              data-chrome-element={`footer-${classifyFooterColumn(column.baslik)}`}
              className={cn(
                "min-w-0 space-y-4",
                footerLayout === "fashion-centered" && "flex flex-col items-center lg:items-start",
              )}
            >
              {visual.mobilDuzen === "accordion" ? (
                <details className="group md:[&>div]:!block">
                  <summary className="footer-heading cursor-pointer list-none text-sm font-bold uppercase tracking-wide md:pointer-events-none">
                    {column.baslik}
                  </summary>
                  <div className="mt-3">{columnBody}</div>
                </details>
              ) : (
                <>
                  <h4 className="footer-heading text-sm font-bold uppercase tracking-wide">{column.baslik}</h4>
                  {columnBody}
                </>
              )}
            </div>
          );
        })}
      </div>

      {visual.odemeGoster && paymentLogos.length > 0 && (
        <div className="footer-divider border-t">
          <div className="container mx-auto flex flex-wrap items-center gap-2 px-4 py-6">
            <p className="footer-muted mr-2 text-sm">{LABELS.paymentMethods}</p>
            {paymentLogos.map((label) => (
              <span key={label} className="footer-divider border px-3 py-1.5 text-xs">
                {label}
              </span>
            ))}
          </div>
        </div>
      )}

      <div data-chrome-element="footer-copyright" className="footer-divider footer-muted border-t py-7 text-center text-sm">
        {footer?.copyrightMetni ?? `© ${new Date().getFullYear()} ${config.firmaIsim}. Tüm hakları saklıdır.`}
      </div>
    </footer>
  );
}
