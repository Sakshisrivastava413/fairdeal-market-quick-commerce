import { describe, expect, it } from "vitest";
import {
  cartFingerprint,
  confirmedByCardNote,
  executeTool,
  findConfirmableFingerprint,
  getSeedOrders,
  runDemoTurn,
  type CartLine,
  type ToolContext,
} from "../src/index";

const context = (over: Partial<ToolContext> = {}): ToolContext => ({
  userId: "aarav",
  persona: "new",
  orderHistory: [],
  cart: [],
  confirmableFingerprint: null,
  actions: [],
  parts: [],
  generateOrderId: () => "FD-TEST",
  ...over,
});

describe("assistant tools", () => {
  it("adds in-stock variants and records a set_quantity action", () => {
    const ctx = context({ cart: [{ variantId: "coca-cola-750ml", quantity: 1 }] });
    const r = executeTool("add_to_cart", { variant_id: "coca-cola-750ml", quantity: 2 }, ctx);
    expect(r.isError).toBe(false);
    expect(ctx.actions).toEqual([{ type: "set_quantity", variantId: "coca-cola-750ml", quantity: 3 }]);
  });

  it("refuses Out of Stock variants and returns alternatives without adding them", () => {
    const ctx = context();
    const r = executeTool("add_to_cart", { variant_id: "coca-cola-2l", quantity: 1 }, ctx);
    expect(r.isError).toBe(true);
    expect(JSON.parse(r.content).alternatives.length).toBeGreaterThan(0);
    expect(ctx.cart).toEqual([]);
    expect(ctx.actions).toEqual([]);
  });

  it("rejects unknown variants and invalid quantities", () => {
    expect(executeTool("add_to_cart", { variant_id: "nope", quantity: 1 }, context()).isError).toBe(true);
    expect(executeTool("add_to_cart", { variant_id: "kurkure-masala-75g", quantity: 0 }, context()).isError).toBe(true);
    expect(executeTool("update_cart_item", { variant_id: "kurkure-masala-75g", quantity: -1 }, context()).isError).toBe(true);
  });

  it("ranks Discounts first for a Deal Seeker's search", () => {
    const ctx = context({ persona: "dealSeeker" });
    const r = JSON.parse(executeTool("search_products", { query: "soft drink" }, ctx).content);
    expect(r.results[0].product).toBe("Coca-Cola");
  });

  it("returns a Regular's usual items", () => {
    const ctx = context({ userId: "meera", persona: "regular", orderHistory: getSeedOrders("meera") });
    const r = JSON.parse(executeTool("get_usual_items", {}, ctx).content);
    expect(r.items[0].variant_id).toBe("amul-taaza-1l");
  });
});

describe("order confirmation guard", () => {
  const cart: CartLine[] = [{ variantId: "kurkure-masala-75g", quantity: 2 }];

  it("refuses to place an order with no earlier summary", () => {
    const ctx = context({ cart: [...cart] });
    expect(executeTool("confirm_order", {}, ctx).isError).toBe(true);
    expect(ctx.actions).toEqual([]);
  });

  it("does not let a summary shown in the same turn be confirmed", () => {
    const ctx = context({ cart: [...cart] });
    executeTool("show_order_summary", {}, ctx);
    expect(executeTool("confirm_order", {}, ctx).isError).toBe(true);
  });

  it("refuses when the cart changed since the summary", () => {
    const ctx = context({ cart: [...cart], confirmableFingerprint: cartFingerprint([{ variantId: "kurkure-masala-75g", quantity: 1 }]) });
    expect(executeTool("confirm_order", {}, ctx).isError).toBe(true);
  });

  it("places the order when the reviewed cart is unchanged", () => {
    const ctx = context({ cart: [...cart], confirmableFingerprint: cartFingerprint(cart) });
    const r = executeTool("confirm_order", {}, ctx);
    expect(r.isError).toBe(false);
    expect(ctx.actions).toEqual([{ type: "place_order", orderId: "FD-TEST", cartFingerprint: cartFingerprint(cart) }]);
  });
});

describe("demo assistant: the brief's Coke conversation", () => {
  it("searches, adds two 750 ml, summarises, then places the order on confirm", () => {
    let transcript: unknown[] = [];
    let cart: CartLine[] = [];
    const turn = (message: string) => {
      const ctx = context({ cart: cart.map((l) => ({ ...l })), confirmableFingerprint: findConfirmableFingerprint(transcript) });
      const result = runDemoTurn(message, transcript, ctx);
      transcript = [...transcript, ...result.entries];
      cart = ctx.cart;
      return { ...result, ctx };
    };

    const t1 = turn("I want to order Coke");
    expect(t1.text).toMatch(/Coca-Cola options/);
    expect(t1.text).toMatch(/2 L is out of stock/);
    expect(t1.ctx.parts[0]).toMatchObject({ type: "products" });

    const t2 = turn("Add two 750 ml bottles");
    expect(t2.text).toMatch(/added 2 × Coca-Cola 750 ml/);
    expect(cart).toEqual([{ variantId: "coca-cola-750ml", quantity: 2 }]);

    const t3 = turn("Yes");
    expect(t3.text).toMatch(/order summary/);
    expect(t3.ctx.actions).toEqual([]);

    const t4 = turn("Confirm");
    expect(t4.text).toMatch(/has been placed successfully/);
    expect(t4.ctx.actions).toEqual([{ type: "place_order", orderId: "FD-TEST", cartFingerprint: "coca-cola-750ml:2" }]);
  });

  it("explains an Out of Stock request and suggests an alternative", () => {
    const t = runDemoTurn("add a 2 l coke", [], context());
    expect(t.text).toMatch(/out of stock/);
    expect(t.text).toMatch(/Want that instead\?/);
  });

  it("reorders a Regular's usuals, skipping the Out of Stock one", () => {
    const ctx = context({ userId: "meera", persona: "regular", orderHistory: getSeedOrders("meera") });
    const t = runDemoTurn("reorder my usuals", [], ctx);
    expect(t.text).toMatch(/out of stock right now, so I skipped it/);
    expect(ctx.cart.length).toBeGreaterThan(0);
    expect(ctx.cart.some((l) => l.variantId === "amul-butter-500g")).toBe(false);
  });
});

describe("confirmation follow-ups", () => {
  const cart: CartLine[] = [{ variantId: "coca-cola-750ml", quantity: 2 }];
  const summaryShown = () => {
    const ctx = context({ cart: [...cart] });
    return runDemoTurn("checkout", [], ctx).entries;
  };

  it("treats 'yes' as confirming a summary of the same cart", () => {
    const transcript = summaryShown();
    const ctx = context({ cart: [...cart], confirmableFingerprint: findConfirmableFingerprint(transcript) });
    const t = runDemoTurn("yes", transcript, ctx);
    expect(t.text).toMatch(/has been placed successfully/);
    expect(ctx.actions.map((a) => a.type)).toEqual(["place_order"]);
  });

  it("uses up a summary once its order is placed", () => {
    const transcript = summaryShown();
    const ctx = context({ cart: [...cart], confirmableFingerprint: findConfirmableFingerprint(transcript) });
    const placedTurn = runDemoTurn("confirm", transcript, ctx).entries;
    expect(findConfirmableFingerprint([...transcript, ...placedTurn])).toBeNull();
  });

  it("uses up a summary confirmed with the card's button", () => {
    const transcript = [...summaryShown(), { role: "user", content: confirmedByCardNote("FD-1") }];
    expect(findConfirmableFingerprint(transcript)).toBeNull();
  });
});
