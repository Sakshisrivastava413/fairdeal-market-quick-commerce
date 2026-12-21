import { createStore } from "zustand/vanilla";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { CartLine, Order } from "../types";
import { getVariant } from "../logic/catalog";
import { priceLines, toOrderLines } from "../logic/pricing";
import { DEFAULT_USER_ID, getSeedOrders, getUser, newestFirst } from "../logic/users";
import { MAX_LINE_QUANTITY } from "../logic/rules";

/**
 * Client-side shop state (ADR-0002): current User, one Cart per User, and the
 * Orders placed on this device. Built with zustand/vanilla so it has no React
 * or platform dependency. Each app injects its own storage
 * (localStorage on web, AsyncStorage on mobile).
 */

export type CartError = "unknown_variant" | "out_of_stock" | "invalid_quantity";
export type CartResult = { ok: true } | { ok: false; reason: CartError };
export type PlaceOrderResult = { ok: true; order: Order } | { ok: false; reason: "empty_cart" };

export interface ShopData {
  currentUserId: string;
  carts: Record<string, CartLine[]>;
  /** Orders placed on this device, per User, newest first. Seed Orders are not stored here. */
  placedOrders: Record<string, Order[]>;
}

export interface ShopActions {
  switchUser(userId: string): boolean;
  addToCart(variantId: string, quantity?: number): CartResult;
  /** Sets an exact quantity. 0 removes the line. */
  setQuantity(variantId: string, quantity: number): CartResult;
  removeFromCart(variantId: string): void;
  clearCart(): void;
  /** Places the current Cart. orderId lets the Assistant name the Order before it exists. */
  placeOrder(options?: { orderId?: string }): PlaceOrderResult;
  /** Clears all Carts and device-placed Orders, restoring the seed data. */
  resetDemo(): void;
}

export type ShopState = ShopData & ShopActions;

export interface ShopStoreOptions {
  /** Persistent storage. Omit for an in-memory store (tests, SSR). */
  storage?: StateStorage;
  now?: () => Date;
  generateOrderId?: () => string;
}

const initialData = (): ShopData => ({
  currentUserId: DEFAULT_USER_ID,
  carts: {},
  placedOrders: {},
});

/** Order ids like "FD-MJ3K2P9QX4": a timestamp plus a random suffix, so two Orders in the same millisecond differ. */
export const newOrderId = (): string =>
  `FD-${Date.now().toString(36)}${Math.floor(Math.random() * 36 ** 3).toString(36)}`.toUpperCase();

/** Drops Cart lines whose Variant is no longer in the catalog (e.g. a Cart saved before a Product was removed). */
const knownLines = (lines: CartLine[]): CartLine[] => lines.filter((l) => getVariant(l.variantId));

/** Validates a Variant can go into a Cart: it exists and is in stock. */
function checkVariant(variantId: string): CartResult {
  const variant = getVariant(variantId);
  if (!variant) return { ok: false, reason: "unknown_variant" };
  if (variant.outOfStock) return { ok: false, reason: "out_of_stock" };
  return { ok: true };
}

const isValidQuantity = (q: number) => Number.isInteger(q) && q >= 0 && q <= MAX_LINE_QUANTITY;

export function createShopStore(options: ShopStoreOptions = {}) {
  const { storage, now = () => new Date(), generateOrderId = newOrderId } = options;

  const creator = (
    set: (partial: Partial<ShopData> | ((s: ShopState) => Partial<ShopData>)) => void,
    get: () => ShopState,
  ): ShopState => {
    const cartOf = (s: ShopData) => s.carts[s.currentUserId] ?? [];
    const writeCart = (lines: CartLine[]) =>
      set((s) => ({ carts: { ...s.carts, [s.currentUserId]: lines } }));

    return {
      ...initialData(),

      switchUser(userId) {
        if (!getUser(userId)) return false;
        set({ currentUserId: userId });
        return true;
      },

      addToCart(variantId, quantity = 1) {
        if (!isValidQuantity(quantity) || quantity === 0) return { ok: false, reason: "invalid_quantity" };
        if (cartOf(get()).some((l) => l.variantId === variantId && l.quantity + quantity > MAX_LINE_QUANTITY)) return { ok: false, reason: "invalid_quantity" };
        const check = checkVariant(variantId);
        if (!check.ok) return check;
        const lines = cartOf(get());
        const existing = lines.find((l) => l.variantId === variantId);
        writeCart(
          existing
            ? lines.map((l) => (l.variantId === variantId ? { ...l, quantity: l.quantity + quantity } : l))
            : [...lines, { variantId, quantity }],
        );
        return { ok: true };
      },

      setQuantity(variantId, quantity) {
        if (!isValidQuantity(quantity)) return { ok: false, reason: "invalid_quantity" };
        const lines = cartOf(get());
        if (quantity === 0) {
          writeCart(lines.filter((l) => l.variantId !== variantId));
          return { ok: true };
        }
        const check = checkVariant(variantId);
        if (!check.ok) return check;
        const exists = lines.some((l) => l.variantId === variantId);
        writeCart(
          exists
            ? lines.map((l) => (l.variantId === variantId ? { ...l, quantity } : l))
            : [...lines, { variantId, quantity }],
        );
        return { ok: true };
      },

      removeFromCart(variantId) {
        writeCart(cartOf(get()).filter((l) => l.variantId !== variantId));
      },

      clearCart() {
        writeCart([]);
      },

      placeOrder(options) {
        const state = get();
        const lines = toOrderLines(cartOf(state));
        if (lines.length === 0) return { ok: false, reason: "empty_cart" };

        const userId = state.currentUserId;
        const isFirstOrder = selectOrderHistory(state, userId).length === 0;
        const order: Order = {
          id: options?.orderId ?? generateOrderId(),
          userId,
          placedAt: now().toISOString(),
          status: "placed",
          lines,
          summary: priceLines(lines, { isFirstOrder }),
        };

        set((s) => ({
          carts: { ...s.carts, [userId]: [] },
          placedOrders: { ...s.placedOrders, [userId]: [order, ...(s.placedOrders[userId] ?? [])] },
        }));
        return { ok: true, order };
      },

      resetDemo() {
        set(initialData());
      },
    };
  };

  if (!storage) return createStore<ShopState>()(creator);

  return createStore<ShopState>()(
    persist(creator, {
      name: "fairdeal-shop",
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: ({ currentUserId, carts, placedOrders }): ShopData => ({ currentUserId, carts, placedOrders }),
      // Saved state can predate catalog changes: keep only Variants that still exist.
      merge: (persisted, current) => {
        const saved = persisted as Partial<ShopData>;
        const carts = Object.fromEntries(Object.entries(saved.carts ?? {}).map(([id, lines]) => [id, knownLines(lines)]));
        return { ...current, ...saved, carts };
      },
    }),
  );
}

export type ShopStore = ReturnType<typeof createShopStore>;

// ── Selectors ──────────────────────────────────────────────────────────────
// Pure functions over state. They return new objects, so in React select the raw
// slices (currentUserId, carts, placedOrders) and derive with useMemo, or use useShallow.

export const selectCart = (state: ShopData): CartLine[] => state.carts[state.currentUserId] ?? [];

export const selectCartCount = (state: ShopData): number =>
  selectCart(state).reduce((sum, l) => sum + l.quantity, 0);

/** Seed Orders plus device-placed Orders, newest first. */
export const selectOrderHistory = (state: ShopData, userId = state.currentUserId): Order[] =>
  [...(state.placedOrders[userId] ?? []), ...getSeedOrders(userId)].sort(newestFirst);

export const selectIsFirstOrder = (state: ShopData): boolean =>
  selectOrderHistory(state).length === 0;
