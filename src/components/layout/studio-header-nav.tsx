"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { splitStudioNav } from "@/lib/studio-nav-capacity";
import { cn } from "@/lib/utils";

export function StudioHeaderNav({
  navLinks,
  isNavActive,
}: {
  navLinks: Array<{ href: string; label: string }>;
  isNavActive: (href: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const { primary, overflow } = useMemo(() => splitStudioNav(navLinks), [navLinks]);

  return (
    <nav className="flex max-w-full items-center gap-3 overflow-hidden" aria-label="Ana menü">
      <div className="flex min-w-0 items-center gap-4 overflow-hidden">
        {primary.map((link) => {
          const active = isNavActive(link.href);
          return (
            <Link
              key={`${link.href}-${link.label}`}
              href={link.href}
              className={cn(
                "shrink-0 whitespace-nowrap text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground",
                active && "border-b border-foreground pb-0.5 text-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
      {overflow.length > 0 && (
        <div className="relative shrink-0">
          <button
            type="button"
            className="inline-flex min-h-10 items-center gap-1 whitespace-nowrap text-sm text-muted-foreground hover:text-foreground"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            Daha fazla
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
          </button>
          {open && (
            <div className="absolute left-0 top-full z-50 mt-2 min-w-[12rem] rounded-md border border-border bg-background p-2 shadow-[var(--shadow-card)]">
              {overflow.map((link) => (
                <Link
                  key={`${link.href}-more`}
                  href={link.href}
                  className="block rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}