"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LABELS, ROUTES } from "@/config/constants";
import { Mail, Phone } from "lucide-react";

interface ContactFormProps {
  embedded?: boolean;
  email?: string;
  phone?: string;
}

export function ContactForm({ embedded = false, email, phone }: ContactFormProps = {}) {
  const hasDirectChannel = Boolean(email?.trim() || phone?.trim());

  const content = (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Çevrimiçi mesaj formu henüz kullanılamıyor. Sipariş ve ürün sorularınız için lütfen aşağıdaki
        kanallardan mağazaya ulaşın.
      </p>
      <ul className="space-y-3 text-sm">
        {email?.trim() && (
          <li>
            <a
              href={`mailto:${email.trim()}`}
              className="inline-flex min-h-11 items-center gap-2 font-medium text-foreground hover:text-primary"
            >
              <Mail className="size-4 shrink-0" />
              {email.trim()}
            </a>
          </li>
        )}
        {phone?.trim() && (
          <li>
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="inline-flex min-h-11 items-center gap-2 font-medium text-foreground hover:text-primary"
            >
              <Phone className="size-4 shrink-0" />
              {phone.trim()}
            </a>
          </li>
        )}
      </ul>
      {!hasDirectChannel && (
        <p className="rounded-[var(--radius-card)] border border-border bg-muted/50 p-4 text-sm text-muted-foreground">
          Bu mağaza için e-posta veya telefon bilgisi yayınlanmamış. Bilgi almak için mağaza yöneticinize
          başvurun.
        </p>
      )}
    </div>
  );

  if (embedded) return content;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{LABELS.contactUs}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {content}
        <Button variant="outline" asChild>
          <Link href={ROUTES.home}>{LABELS.backToHome}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}