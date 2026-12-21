import { describe, expect, it } from "vitest";
import type { StateStorage } from "zustand/middleware";
import { createShopStore, getHomeLayout, getUser, resolvePersona, selectCart, selectOrderHistory, type User } from "../src/index";

const memoryStorage = (): StateStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};

const newStore = () =>
  createShopStore({ now: () => new Date("2026-12-19T10:00:00Z"), generateOrderId: () => "FD-TEST" });

describe("shop store", () => {
  it("starts as Aarav with an empty Cart", () => {
    const s = newStore().getState();
    expect(s.currentUserId).toBe("aarav");
    expect(selectCart(s)).toEqual([]);
  });

  it("adds, increments, sets and removes Cart lines", () => {
    const store = newStore();
    const { addToCart, setQuantity } = store.getState();
    expect(addToCart("coca-cola-750ml", 2)).toEqual({ ok: true });
    addToCart("coca-cola-750ml");
    expect(selectCart(store.getState())).toEqual([{ variantId: "coca-cola-750ml", quantity: 3 }]);
    expect(setQuantity("coca-cola-750ml", 20)).toEqual({ ok: true }); // the per-item maximum
    expect(selectCart(store.getState())[0]?.quantity).toBe(20);
    setQuantity("coca-cola-750ml", 0);
    expect(selectCart(store.getState())).toEqual([]);
  });

  it("refuses Out of Stock, unknown Variants and invalid quantities", () => {
    const { addToCart, setQuantity } = newStore().getState();
    expect(addToCart("coca-cola-2l")).toEqual({ ok: false, reason: "out_of_stock" });
    expect(addToCart("nope")).toEqual({ ok: false, reason: "unknown_variant" });
    expect(addToCart("coca-cola-750ml", 0)).toEqual({ ok: false, reason: "invalid_quantity" });
    expect(setQuantity("coca-cola-750ml", 1.5)).toEqual({ ok: false, reason: "invalid_quantity" });
  });

  it("keeps a separate Cart for each User", () => {
    const store = newStore();
    store.getState().addToCart("kurkure-masala-75g", 2);
    store.getState().switchUser("meera");
    expect(selectCart(store.getState())).toEqual([]);
    store.getState().switchUser("aarav");
    expect(selectCart(store.getState())).toEqual([{ variantId: "kurkure-masala-75g", quantity: 2 }]);
    expect(store.getState().switchUser("ghost")).toBe(false);
  });

  it("places an Order with the welcome Coupon, clears the Cart, and moves Aarav to Regular", () => {
    const store = newStore();
    store.getState().addToCart("aashirvaad-atta-5kg"); // ₹265, full-price-ish single line
    store.getState().addToCart("lays-classic-52g");
    const result = store.getState().placeOrder();
    if (!result.ok) throw new Error("expected order");
    expect(result.order).toMatchObject({ id: "FD-TEST", status: "placed", placedAt: "2026-12-19T10:00:00.000Z" });
    expect(result.order.summary.coupon?.code).toBe("WELCOME100");
    expect(selectCart(store.getState())).toEqual([]);

    const history = selectOrderHistory(store.getState());
    expect(resolvePersona(history).persona).toBe("regular");
    const layout = getHomeLayout(getUser("aarav") as User, history);
    expect(layout.sections[0]?.id).toBe("buy-again");
  });

  it("does not give the Coupon on a second Order", () => {
    const store = newStore();
    store.getState().addToCart("aashirvaad-atta-5kg");
    store.getState().placeOrder();
    store.getState().addToCart("aashirvaad-atta-5kg");
    const second = store.getState().placeOrder();
    expect(second.ok && second.order.summary.coupon).toBeNull();
  });

  it("refuses to place an empty Cart", () => {
    expect(newStore().getState().placeOrder()).toEqual({ ok: false, reason: "empty_cart" });
  });

  it("merges seed and placed Orders newest first", () => {
    const store = newStore();
    store.getState().switchUser("meera");
    store.getState().addToCart("kurkure-masala-75g");
    store.getState().placeOrder();
    const history = selectOrderHistory(store.getState());
    expect(history).toHaveLength(9);
    expect(history[0]?.id).toBe("FD-TEST");
  });

  it("resets the demo back to seed data", () => {
    const store = newStore();
    store.getState().switchUser("rohan");
    store.getState().addToCart("kurkure-masala-75g");
    store.getState().placeOrder();
    store.getState().resetDemo();
    const s = store.getState();
    expect(s.currentUserId).toBe("aarav");
    expect(s.carts).toEqual({});
    expect(selectOrderHistory(s, "rohan")).toHaveLength(4);
  });

  it("persists only data to the injected storage", () => {
    const storage = memoryStorage();
    const store = createShopStore({ storage });
    store.getState().addToCart("kurkure-masala-75g");
    const saved = JSON.parse(storage.data.get("fairdeal-shop")!);
    expect(saved.state).toEqual({ currentUserId: "aarav", carts: { aarav: [{ variantId: "kurkure-masala-75g", quantity: 1 }] }, placedOrders: {} });
    expect(saved.version).toBe(1);
  });

  it("drops saved Cart lines whose Variant left the catalog, and never places an empty Order", () => {
    const storage = memoryStorage();
    storage.data.set(
      "fairdeal-shop",
      JSON.stringify({ state: { currentUserId: "aarav", carts: { aarav: [{ variantId: "removed-1l", quantity: 3 }, { variantId: "lays-classic-52g", quantity: 1 }] }, placedOrders: {} }, version: 1 }),
    );
    const s = createShopStore({ storage }).getState();
    expect(selectCart(s)).toEqual([{ variantId: "lays-classic-52g", quantity: 1 }]);

    const stale = createShopStore();
    stale.setState({ carts: { aarav: [{ variantId: "removed-1l", quantity: 3 }] } });
    expect(stale.getState().placeOrder()).toEqual({ ok: false, reason: "empty_cart" });
  });
});
