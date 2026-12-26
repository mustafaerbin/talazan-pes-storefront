"use client";

import { useEffect, useRef } from "react";
import { Toaster } from "sonner";
import { useAuthStore, useOrdersStore } from "@/hooks/use-auth-store";
import { setSessionExpiredHandler } from "@/api/client";
import { useCartStore } from "@/hooks/use-cart-store";
import { SidePanel } from "@/components/layout/side-panel";
import { StoreScrollReset } from "@/components/layout/store-scroll-reset";
import { useFirmaId } from "@/hooks/use-firma-id";
import { setTenantStorageFirmaId } from "@/lib/tenant-storage";
import { shouldResetTenantScopedState } from "@/lib/tenant-persist";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const firmaId = useFirmaId();
  const hydrate = useAuthStore((s) => s.hydrate);
  const previousFirmaIdRef = useRef<number | null>(null);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      useAuthStore.getState().setUser(null);
    });
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    setTenantStorageFirmaId(firmaId);
    const previousFirmaId = previousFirmaIdRef.current;
    if (shouldResetTenantScopedState(previousFirmaId, firmaId)) {
      useCartStore.setState({ items: [] });
      useOrdersStore.setState({ orders: [] });
    }
    previousFirmaIdRef.current = firmaId;
    void useCartStore.persist.rehydrate();
    void useOrdersStore.persist.rehydrate();
  }, [firmaId]);

  return (
    <>
      {children}
      <StoreScrollReset />
      <SidePanel />
      <Toaster richColors position="top-center" />
    </>
  );
}