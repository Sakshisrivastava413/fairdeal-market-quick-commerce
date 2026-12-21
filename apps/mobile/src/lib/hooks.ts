import { useMemo, useSyncExternalStore } from "react";
import { useStore } from "zustand";
import {
  DEFAULT_USER_ID,
  getHomeLayout,
  getUser,
  priceCart,
  resolvePersona,
  selectOrderHistory,
  type CartLine,
  type ShopState,
  type User,
} from "@fairdeal/shared";
import { shopStore } from "./store";

const EMPTY_CART: CartLine[] = [];

/**
 * False until AsyncStorage has been read, then true. Store-backed screens show a
 * placeholder until then, so they never render stale seed data.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const unsubscribe = shopStore.persist.onFinishHydration(onChange);
      return () => {
        unsubscribe();
      };
    },
    () => shopStore.persist.hasHydrated(),
    () => false,
  );
}

/** Select a slice of shop state. Selectors must return stable values. */
export function useShop<T>(selector: (state: ShopState) => T): T {
  return useStore(shopStore, selector);
}

/** Store actions are stable for the store's lifetime. */
export const shopActions = () => shopStore.getState();

export function useCurrentUser(): User {
  const id = useShop((s) => s.currentUserId);
  return useMemo(() => getUser(id) ?? (getUser(DEFAULT_USER_ID) as User), [id]);
}

export function useCart(): CartLine[] {
  return useShop((s) => s.carts[s.currentUserId] ?? EMPTY_CART);
}

export function useCartCount(): number {
  const cart = useCart();
  return useMemo(() => cart.reduce((n, l) => n + l.quantity, 0), [cart]);
}

export function useLineQuantity(variantId: string): number {
  return useShop((s) => s.carts[s.currentUserId]?.find((l) => l.variantId === variantId)?.quantity ?? 0);
}

export function useOrderHistory() {
  const currentUserId = useShop((s) => s.currentUserId);
  const placedOrders = useShop((s) => s.placedOrders);
  return useMemo(
    () => selectOrderHistory({ currentUserId, carts: {}, placedOrders }, currentUserId),
    [currentUserId, placedOrders],
  );
}

export function usePersona() {
  const history = useOrderHistory();
  return useMemo(() => resolvePersona(history), [history]);
}

export function useCartSummary() {
  const cart = useCart();
  const history = useOrderHistory();
  return useMemo(() => priceCart(cart, { isFirstOrder: history.length === 0 }), [cart, history]);
}

export function useHomeLayout() {
  const user = useCurrentUser();
  const history = useOrderHistory();
  return useMemo(() => getHomeLayout(user, history), [user, history]);
}
