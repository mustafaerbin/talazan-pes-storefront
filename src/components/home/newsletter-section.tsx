"use client";

import Link from "next/link";
import { LABELS, ROUTES } from "@/config/constants";
import { Button } from "@/components/ui/button";

interface NewsletterSectionProps {
  title?: string;
  subtitle?: string;
  contactEmail?: string;
}

export function NewsletterSection({ title, subtitle, contactEmail }: NewsletterSectionProps) {
  return (
    <section className="border-t border-border bg-muted py-10">
      <div className="max-w-xl space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">{title ?? LABELS.newsletter}</h2>
        <p className="text-sm text-muted-foreground">
          {subtitle ?? "Kampanya duyuruları için e-posta aboneliği bu vitrinde henüz etkin değil."}
        </p>
        <p className="text-sm text-muted-foreground">
          Güncellemeler ve destek için{" "}
          {contactEmail ? (
            <a href={`mailto:${contactEmail}`} className="font-medium text-foreground underline-offset-4 hover:underline">
              {contactEmail}
            </a>
          ) : (
            <Link href={ROUTES.contact} className="font-medium text-foreground underline-offset-4 hover:underline">
              iletişim sayfasını
            </Link>
          )}{" "}
          kullanabilirsiniz.
        </p>
        <Button variant="outline" asChild className="mt-2">
          <Link href={ROUTES.contact}>{LABELS.contact}</Link>
        </Button>
      </div>
    </section>
  );
}