import type { StateStorage } from "zustand/middleware";

/** Eski tek anahtarlı sepet; yeni kiracı anahtarına otomatik taşınmaz. */
export const LEGACY_CART_STORAGE_KEY = "talazan-site-cart";

let activeFirmaId: number | null = null;

export function setTenantStorageFirmaId(firmaId: number) {
  activeFirmaId = firmaId;
}

/** Test ve güvenli sıfırlama için scope temizliği */
export function resetTenantStorageScope() {
  activeFirmaId = null;
}

export function getTenantStorageFirmaId(): number | null {
  return activeFirmaId;
}

export function scopedStorageKey(baseKey: string, firmaId: number): string {
  return `${baseKey}:${firmaId}`;
}

export function createTenantScopedStorage(baseKey: string): StateStorage {
  return {
    getItem: () => {
      if (activeFirmaId == null) return null;
      return localStorage.getItem(scopedStorageKey(baseKey, activeFirmaId));
    },
    setItem: (_name, value) => {
      if (activeFirmaId == null) return;
      localStorage.setItem(scopedStorageKey(baseKey, activeFirmaId), value);
    },
    removeItem: () => {
      if (activeFirmaId == null) return;
      localStorage.removeItem(scopedStorageKey(baseKey, activeFirmaId));
    },
  };
}