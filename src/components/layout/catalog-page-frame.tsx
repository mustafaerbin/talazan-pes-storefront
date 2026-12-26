"use client";

import { useThemePresentation } from "@/themes/provider";
import { cn } from "@/lib/utils";

/** Katalog / PDP içerik çerçevesi — yan menülü temada iç içe container taşmasını önler. */
export function CatalogPageFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  const listingLayout = useThemePresentation().listing.layout;
  const sidebarShell = listingLayout === "sidebar-shell";
  return (
    <div
      className={cn(
        "w-full min-w-0 max-w-full overflow-x-clip",
        sidebarShell ? "px-4 py-6 md:px-6 md:py-8" : "container mx-auto px-4 py-6 md:py-8",
        className,
      )}
    >
      {children}
    </div>
  );
}