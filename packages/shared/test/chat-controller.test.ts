import { afterEach, describe, expect, it, vi } from "vitest";
import { createChatController, createShopStore, selectCart, type ChatResponse } from "../src/index";

const reply = (over: Partial<ChatResponse>): ChatResponse => ({ transcript: [], text: "ok", parts: [], actions: [], mode: "demo", ...over });

/** Stubs fetch with one server response; `during` runs while the request is in flight. */
function stubFetch(body: unknown, { status = 200, during = () => {} } = {}) {
  vi.stubGlobal("fetch", async () => {
    during();
    return { ok: status < 400, json: async () => body };
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("chat controller", () => {
  const setup = () => {
    const shop = createShopStore();
    return { shop, chat: createChatController({ shop, endpoint: "/api/chat" }) };
  };

  it("applies the turn's cart actions and keeps the transcript", async () => {
    const { shop, chat } = setup();
    stubFetch(reply({ transcript: ["t1"], actions: [{ type: "set_quantity", variantId: "coca-cola-750ml", quantity: 2 }] }));
    await chat.send("add two coke");
    expect(selectCart(shop.getState())).toEqual([{ variantId: "coca-cola-750ml", quantity: 2 }]);
    expect(chat.conversationOf("aarav")).toMatchObject({ pending: false, transcript: ["t1"] });
    expect(chat.conversationOf("aarav").messages.map((m) => m.role)).toEqual(["user", "assistant"]);
  });

  it("does not touch another shopper's cart when the User switched mid-turn", async () => {
    const { shop, chat } = setup();
    stubFetch(reply({ actions: [{ type: "set_quantity", variantId: "coca-cola-750ml", quantity: 1 }] }), {
      during: () => shop.getState().switchUser("meera"),
    });
    await chat.send("add a coke");
    expect(shop.getState().carts).toEqual({});
    expect(chat.conversationOf("aarav").messages.at(-1)?.text).toMatch(/switched shopper/);
  });

  it("shows the server's error, or a network error", async () => {
    const { chat } = setup();
    stubFetch({ error: "The assistant is busy." }, { status: 503 });
    await chat.send("hi");
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("Failed to fetch");
    });
    await chat.send("hi again");
    const errors = chat.conversationOf("aarav").messages.filter((m) => m.error).map((m) => m.text);
    expect(errors).toEqual(["The assistant is busy.", "Network error. Please try again."]);
  });

  it("confirms from the card only while the cart matches the summary", () => {
    const { shop, chat } = setup();
    shop.getState().addToCart("coca-cola-750ml", 2);
    chat.confirmFromCard("coca-cola-750ml:1");
    expect(shop.getState().placedOrders).toEqual({});
    chat.confirmFromCard("coca-cola-750ml:2");
    expect(shop.getState().placedOrders.aarav).toHaveLength(1);
    expect(chat.conversationOf("aarav").transcript).toHaveLength(1);
  });
});
