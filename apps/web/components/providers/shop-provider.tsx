"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { createShopStore, type ShopStore } from "@fairdeal/shared";

const ShopContext = createContext<ShopStore | null>(null);

/**
 * Creates the shared shop store once per browser tab, persisted to localStorage.
 * On the server there is no storage, so the store starts from seed data; UI that
 * reads it waits for hydration (see useHydrated) to avoid a mismatch.
 */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() =>
    createShopStore({ storage: typeof window === "undefined" ? undefined : window.localStorage }),
  );
  return <ShopContext.Provider value={store}>{children}</ShopContext.Provider>;
}

export function useShopStore(): ShopStore {
  const store = useContext(ShopContext);
  if (!store) throw new Error("useShopStore must be used inside <ShopProvider>");
  return store;
}
