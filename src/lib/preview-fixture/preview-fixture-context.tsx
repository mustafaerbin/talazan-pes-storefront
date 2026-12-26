"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { createInMemoryCart, type CommerceCartApi } from "@/lib/preview-fixture/in-memory-cart";
import type { Phase5View } from "@/lib/preview-fixture/phase5-views";
import { toast } from "sonner";

export interface PreviewFixtureIdentity {
  email: string;
  ad?: string;
  soyad?: string;
}

export interface PreviewFixtureValue {
  readonly active: true;
  cart: CommerceCartApi;
  cartRevision: number;
  session: Map<string, string>;
  blockMutations: true;
  identity: PreviewFixtureIdentity;
  previewTheme: string;
  logout: () => void;
  navHref: (view: Phase5View) => string;
}

const PreviewFixtureContext = createContext<PreviewFixtureValue | null>(null);

const DEFAULT_IDENTITY: PreviewFixtureIdentity = {
  email: "onizleme@ornek.test",
  ad: "Önizleme",
  soyad: "Müşteri",
};

export function PreviewFixtureProvider({
  children,
  initialCartItems,
  initialSession,
  identity = DEFAULT_IDENTITY,
  previewTheme = "modern",
}: {
  children: ReactNode;
  initialCartItems?: import("@/types/api").CartItem[];
  initialSession?: Record<string, string>;
  identity?: PreviewFixtureIdentity;
  previewTheme?: string;
}) {
  const cartRef = useRef(createInMemoryCart(initialCartItems ?? []));
  const [session] = useState(() => {
    const map = new Map<string, string>();
    if (initialSession) {
      for (const [k, v] of Object.entries(initialSession)) map.set(k, v);
    }
    return map;
  });
  const [cartRevision, bump] = useState(0);
  const cart = useMemo(() => {
    const api = cartRef.current;
    return {
      get items() {
        return api.items;
      },
      addItem: (...args: Parameters<CommerceCartApi["addItem"]>) => {
        api.addItem(...args);
        bump((n) => n + 1);
      },
      removeItem: (id: number) => {
        api.removeItem(id);
        bump((n) => n + 1);
      },
      updateQuantity: (id: number, adet: number) => {
        api.updateQuantity(id, adet);
        bump((n) => n + 1);
      },
      clearCart: () => {
        api.clearCart();
        bump((n) => n + 1);
      },
      getItemCount: () => api.getItemCount(),
      getSubtotal: () => api.getSubtotal(),
    };
  }, []);

  const logout = useCallback(() => {
    toast.message("Önizleme çıkışı", { description: "Gerçek oturum değiştirilmedi." });
  }, []);

  const navHref = useCallback(
    (view: Phase5View) => `/dev/phase5-preview?theme=${encodeURIComponent(previewTheme)}&view=${view}`,
    [previewTheme],
  );

  const value: PreviewFixtureValue = useMemo(
    () => ({
      active: true,
      cart,
      cartRevision,
      session,
      blockMutations: true,
      identity,
      previewTheme,
      logout,
      navHref,
    }),
    [cart, cartRevision, session, identity, previewTheme, logout, navHref],
  );

  return <PreviewFixtureContext.Provider value={value}>{children}</PreviewFixtureContext.Provider>;
}

export function usePreviewFixture(): PreviewFixtureValue | null {
  return useContext(PreviewFixtureContext);
}

export function assertPreviewBlocksMutation(preview: PreviewFixtureValue | null): preview is PreviewFixtureValue {
  return preview?.blockMutations === true;
}

export function usePreviewFixtureIdentity(): PreviewFixtureIdentity | null {
  return usePreviewFixture()?.identity ?? null;
}