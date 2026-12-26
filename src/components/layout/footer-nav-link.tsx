"use client";

import Link from "next/link";
import { ROUTES } from "@/config/constants";
import { useSidePanelStore } from "@/hooks/use-side-panel-store";
import { cn } from "@/lib/utils";

interface FooterNavLinkProps {
  href: string;
  label: string;
  phone?: string;
  email?: string;
  className?: string;
}

export function FooterNavLink({ href, label, phone, email, className }: FooterNavLinkProps) {
  const openContact = useSidePanelStore((s) => s.openContact);

  if (href === ROUTES.contact) {
    return (
      <button
        type="button"
        onClick={() => openContact({ phone, email })}
        className={cn("footer-link", className)}
      >
        {label}
      </button>
    );
  }

  return (
    <Link href={href} className={cn("footer-link", className)}>
      {label}
    </Link>
  );
}
