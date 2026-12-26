import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { cn } from "@/lib/utils";

export function InformationPageShell({
  title,
  description,
  breadcrumbLabel,
  children,
  className,
}: {
  title: string;
  description?: string;
  breadcrumbLabel: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-3xl space-y-8 px-0", className)}>
      <Breadcrumbs items={[{ label: breadcrumbLabel }]} />
      <header className="space-y-3">
        <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h1>
        {description && (
          <p className="max-w-[65ch] text-pretty text-base leading-relaxed text-muted-foreground">{description}</p>
        )}
      </header>
      <main className="space-y-8">{children}</main>
    </div>
  );
}