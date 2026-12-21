import { createStore } from "zustand/vanilla";
import { selectCart, type ShopStore } from "../store/shop-store";
import {
  cartFingerprint,
  confirmedByCardNote,
  type CartAction,
  type ChatPart,
  type ChatRequest,
  type ChatResponse,
} from "./protocol";

/**
 * The client side of the Assistant, shared by web and mobile: one conversation
 * per User (kept in memory), sending turns to POST /api/chat, and applying the
 * returned CartActions to the shop store (ADR-0006). Apps only add a React hook.
 */

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  parts?: ChatPart[];
  error?: boolean;
}

export interface Conversation {
  messages: ChatMessage[];
  /** Opaque transcript from the server, sent back unchanged (append-only). */
  transcript: unknown[];
  pending: boolean;
  mode?: "live" | "demo";
}

/** Past this many transcript entries the next turn starts a fresh transcript (the server accepts up to 150). */
export const RESET_TRANSCRIPT_AFTER = 100;

export const EMPTY_CONVERSATION: Conversation = { messages: [], transcript: [], pending: false };

export interface ChatControllerOptions {
  shop: ShopStore;
  /** Full URL of the chat route, e.g. "/api/chat" on web. */
  endpoint: string;
}

/** An error the server explained; anything else is shown as a network error. */
class AssistantError extends Error {}

export function createChatController({ shop, endpoint }: ChatControllerOptions) {
  const store = createStore<{ conversations: Record<string, Conversation> }>()(() => ({ conversations: {} }));
  let seq = 0;

  const conversationOf = (userId: string) => store.getState().conversations[userId] ?? EMPTY_CONVERSATION;
  const update = (userId: string, fn: (c: Conversation) => Conversation) =>
    store.setState((s) => ({ conversations: { ...s.conversations, [userId]: fn(s.conversations[userId] ?? EMPTY_CONVERSATION) } }));
  const append = (c: Conversation, message: Omit<ChatMessage, "id">): ChatMessage[] => [
    ...c.messages,
    { id: `m${++seq}`, ...message },
  ];

  /**
   * Applies a turn's CartActions to the User who sent it. If the shopper switched
   * User while waiting, nothing is applied. place_order runs only on the Cart that was reviewed.
   */
  function applyActions(userId: string, actions: CartAction[]): string | null {
    if (actions.length > 0 && shop.getState().currentUserId !== userId) {
      return "You switched shopper before I finished, so I didn't change any cart.";
    }
    for (const action of actions) {
      const state = shop.getState();
      if (action.type === "set_quantity") {
        state.setQuantity(action.variantId, action.quantity);
      } else if (cartFingerprint(selectCart(state)) !== action.cartFingerprint || !state.placeOrder({ orderId: action.orderId }).ok) {
        return "Your cart changed before the order went through, so I didn't place it. Ask me for a fresh summary.";
      }
    }
    return null;
  }

  async function send(raw: string): Promise<void> {
    const text = raw.trim();
    const state = shop.getState();
    const userId = state.currentUserId;
    const before = conversationOf(userId);
    if (!text || before.pending) return;

    // Long conversations start a fresh transcript so the request stays small and fast.
    const restart = before.transcript.length >= RESET_TRANSCRIPT_AFTER;
    update(userId, (c) => ({
      ...c,
      pending: true,
      transcript: restart ? [] : c.transcript,
      messages: append(c, restart ? { role: "assistant", text: "We've covered a lot, so I'm starting a fresh chat. Your cart is unchanged." } : { role: "user", text }),
    }));
    if (restart) update(userId, (c) => ({ ...c, messages: append(c, { role: "user", text }) }));
    const body: ChatRequest = {
      userId,
      message: text,
      transcript: restart ? [] : before.transcript,
      cart: selectCart(state),
      placedOrders: state.placedOrders[userId] ?? [],
    };

    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json()) as ChatResponse | { error?: string };
      if (!res.ok || !("transcript" in data)) {
        throw new AssistantError(("error" in data && data.error) || "The assistant couldn't respond.");
      }
      const failure = applyActions(userId, data.actions);
      update(userId, (c) => ({
        ...c,
        pending: false,
        mode: data.mode,
        transcript: data.transcript,
        messages: append(c, { role: "assistant", text: failure ?? data.text, parts: failure ? [] : data.parts }),
      }));
    } catch (error) {
      const message = error instanceof AssistantError ? error.message : "Network error. Please try again.";
      update(userId, (c) => ({ ...c, pending: false, messages: append(c, { role: "assistant", text: message, error: true }) }));
    }
  }

  /** The Order Summary card's Confirm button: places the reviewed Cart without a model turn. */
  function confirmFromCard(fingerprint: string): void {
    const state = shop.getState();
    if (cartFingerprint(selectCart(state)) !== fingerprint) return;
    const result = state.placeOrder();
    if (!result.ok) return;
    const orderId = result.order.id;
    update(state.currentUserId, (c) => ({
      ...c,
      // Tell the model what happened on its next turn; the transcript stays append-only.
      transcript: [...c.transcript, { role: "user", content: confirmedByCardNote(orderId) }],
      messages: append(c, { role: "assistant", text: "Your order has been placed successfully!", parts: [{ type: "order_placed", orderId }] }),
    }));
  }

  return { store, conversationOf, send, confirmFromCard };
}

export type ChatController = ReturnType<typeof createChatController>;
