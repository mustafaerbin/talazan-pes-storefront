"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LABELS, ROUTES } from "@/config/constants";
import { useAuthStore } from "@/hooks/use-auth-store";
import { usePreviewFixture } from "@/lib/preview-fixture/preview-fixture-context";
import type { Phase5View } from "@/lib/preview-fixture/phase5-views";
import { cn } from "@/lib/utils";

type MenuItem = { href: string; label: string; previewView?: Phase5View };

const accountMenu: MenuItem[] = [
  { href: ROUTES.account, label: LABELS.account, previewView: "profile" },
  { href: ROUTES.orders, label: LABELS.orders, previewView: "orders-populated" },
  { href: ROUTES.favorites, label: LABELS.favorites, previewView: "favorites-empty" },
  { href: ROUTES.addresses, label: LABELS.addresses, previewView: "addresses" },
];

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "shrink-0 rounded-[var(--radius-btn)] px-3 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted",
      )}
      aria-current={active ? "page" : undefined}
    >
      {label}
    </Link>
  );
}

export function AccountShell({ children, previewActiveView }: { children: React.ReactNode; previewActiveView?: Phase5View }) {
  const pathname = usePathname();
  const preview = usePreviewFixture();
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  const displayEmail = preview ? preview.identity.email : user?.email;
  const onLogout = preview ? preview.logout : logout;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Müşteri hesabı</p>
          {displayEmail && <p className="text-sm text-muted-foreground">{displayEmail}</p>}
          {preview && (
            <p className="text-xs text-muted-foreground">Fixture oturum — gerçek hesap değil</p>
          )}
        </div>
      </div>

      <div className="lg:grid lg:items-start lg:gap-8 lg:grid-cols-[minmax(9.5rem,220px)_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-border bg-card p-2 sm:p-3">
            {accountMenu.map((item) => {
              const href = preview && item.previewView ? preview.navHref(item.previewView) : item.href;
              const active = preview
                ? previewActiveView === item.previewView
                : pathname === item.href;
              return <NavLink key={item.href} href={href} label={item.label} active={active} />;
            })}
            <Button type="button" variant="outline" className="mt-3 w-full text-foreground" onClick={onLogout}>
              {LABELS.logout}
            </Button>
          </nav>
        </aside>

        <nav
          className="flex gap-2 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card p-2 lg:hidden"
          aria-label="Hesap bölümleri"
        >
          {accountMenu.map((item) => {
            const href = preview && item.previewView ? preview.navHref(item.previewView) : item.href;
            const active = preview
              ? previewActiveView === item.previewView
              : pathname === item.href;
            return <NavLink key={item.href} href={href} label={item.label} active={active} />;
          })}
        </nav>

        <div className="min-w-0 lg:col-start-2 lg:row-start-1">{children}</div>

        <Button type="button" variant="outline" className="w-full text-foreground lg:hidden" onClick={onLogout}>
          {LABELS.logout}
        </Button>
      </div>
    </div>
  );
}