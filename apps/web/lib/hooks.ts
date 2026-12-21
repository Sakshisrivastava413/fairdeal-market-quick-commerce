"use client";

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
import { useShopStore } from "@/components/providers/shop-provider";

const EMPTY_CART: CartLine[] = [];
const noopSubscribe = () => () => {};

/**
 * False during server render and hydration, true afterwards. Store-backed UI
 * renders a skeleton until then, because the persisted state only exists in the browser.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** Select a slice of shop state. Selectors must return stable values (primitives or stored objects). */
export function useShop<T>(selector: (state: ShopState) => T): T {
  return useStore(useShopStore(), selector);
}

/** Store actions are stable for the store's lifetime, so no subscription is needed. */
export function useShopActions() {
  return useShopStore().getState();
}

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

export function useOrderHistory(userId?: string) {
  const currentUserId = useShop((s) => s.currentUserId);
  const placedOrders = useShop((s) => s.placedOrders);
  const id = userId ?? currentUserId;
  return useMemo(
    () => selectOrderHistory({ currentUserId: id, carts: {}, placedOrders }, id),
    [id, placedOrders],
  );
}

export function usePersona(userId?: string) {
  const history = useOrderHistory(userId);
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
