import { describe, expect, it } from "vitest";
import { createChatController, createShopStore, executeTool, MAX_LINE_QUANTITY, type ChatResponse, type ToolContext } from "../src/index";

describe("quantity limit", () => {
  it("refuses adding past the per-item maximum in the store", () => {
    const s = createShopStore().getState();
    expect(s.addToCart("kurkure-masala-75g", MAX_LINE_QUANTITY).ok).toBe(true);
    expect(s.addToCart("kurkure-masala-75g", 1)).toEqual({ ok: false, reason: "invalid_quantity" });
    expect(s.setQuantity("kurkure-masala-75g", MAX_LINE_QUANTITY + 1)).toEqual({ ok: false, reason: "invalid_quantity" });
  });

  it("refuses large quantities in the assistant tools", () => {
    const ctx: ToolContext = {
      userId: "aarav", persona: "new", orderHistory: [], cart: [], confirmableFingerprint: null,
      actions: [], parts: [], generateOrderId: () => "FD-T",
    };
    expect(executeTool("add_to_cart", { variant_id: "kurkure-masala-75g", quantity: MAX_LINE_QUANTITY + 1 }, ctx).isError).toBe(true);
    expect(ctx.actions).toEqual([]);
  });
});

describe("long conversations", () => {
  it("starts a fresh transcript once the old one is long", async () => {
    const shop = createShopStore();
    const bodies: { transcript: unknown[] }[] = [];
    const reply: ChatResponse = { transcript: [{ role: "user", content: "x" }], text: "ok", parts: [], actions: [], mode: "demo" };
    globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
      bodies.push(JSON.parse(init.body));
      return { ok: true, json: async () => reply } as Response;
    }) as typeof fetch;
    const chat = createChatController({ shop, endpoint: "/api/chat" });
    const long = Array.from({ length: 100 }, () => ({ role: "user", content: "x" }));
    globalThis.fetch = ((_: unknown, init: { body: string }) => {
      bodies.push(JSON.parse(init.body));
      return Promise.resolve({ ok: true, json: async () => ({ ...reply, transcript: long }) } as Response);
    }) as typeof fetch;
    await chat.send("first");
    await chat.send("second");
    expect(bodies[1]?.transcript).toEqual([]);
    expect(chat.conversationOf("aarav").messages.some((m) => /fresh chat/.test(m.text))).toBe(true);
  });
});
