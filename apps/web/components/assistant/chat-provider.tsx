"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { cartFingerprint, type CartAction, type ChatPart, type ChatRequest, type ChatResponse } from "@fairdeal/shared";
import { useShopStore } from "@/components/providers/shop-provider";
import { useShop } from "@/lib/hooks";

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  parts?: ChatPart[];
  error?: boolean;
}

interface Conversation {
  messages: UiMessage[];
  /** Opaque transcript from the server, sent back unchanged (append-only). */
  transcript: unknown[];
  pending: boolean;
  mode?: "live" | "demo";
}

interface ChatApi {
  isOpen: boolean;
  open(prefill?: string): void;
  close(): void;
  conversation: Conversation;
  send(text: string): Promise<void>;
  /** Places the order from the Order Summary card's Confirm button. */
  confirmFromCard(fingerprint: string): void;
}

const EMPTY: Conversation = { messages: [], transcript: [], pending: false };
const ChatContext = createContext<ChatApi | null>(null);

export function useChat(): ChatApi {
  const api = useContext(ChatContext);
  if (!api) throw new Error("useChat must be used inside <ChatProvider>");
  return api;
}

let messageSeq = 0;
const nextId = () => `m${++messageSeq}`;

/** One conversation per shopper, kept in memory for the session. */
export function ChatProvider({ children }: { children: ReactNode }) {
  const store = useShopStore();
  const [isOpen, setOpen] = useState(false);
  const [byUser, setByUser] = useState<Record<string, Conversation>>({});
  const byUserRef = useRef(byUser);
  byUserRef.current = byUser;

  const currentUserId = useShop((s) => s.currentUserId);
  const conversation = byUser[currentUserId] ?? EMPTY;

  const update = useCallback((userId: string, fn: (c: Conversation) => Conversation) => {
    setByUser((prev) => ({ ...prev, [userId]: fn(prev[userId] ?? EMPTY) }));
  }, []);

  /** Applies the turn's cart changes in order. place_order runs only if the cart is still the one reviewed. */
  const applyActions = useCallback(
    (actions: CartAction[]): string | null => {
      for (const action of actions) {
        const state = store.getState();
        if (action.type === "set_quantity") {
          state.setQuantity(action.variantId, action.quantity);
        } else if (cartFingerprint(state.carts[state.currentUserId] ?? []) === action.cartFingerprint) {
          state.placeOrder({ orderId: action.orderId });
        } else {
          return "Your cart changed before the order went through, so I didn't place it. Ask me for a fresh summary.";
        }
      }
      return null;
    },
    [store],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      const state = store.getState();
      const userId = state.currentUserId;
      if (!text || byUserRef.current[userId]?.pending) return;

      update(userId, (c) => ({ ...c, pending: true, messages: [...c.messages, { id: nextId(), role: "user", text }] }));

      const body: ChatRequest = {
        userId,
        message: text,
        transcript: byUserRef.current[userId]?.transcript ?? [],
        cart: state.carts[userId] ?? [],
        placedOrders: state.placedOrders[userId] ?? [],
      };

      try {
        const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = (await res.json()) as ChatResponse | { error: string };
        if (!res.ok || "error" in data) throw new Error("error" in data ? data.error : "The assistant couldn't respond.");

        const failure = applyActions(data.actions);
        update(userId, (c) => ({
          ...c,
          pending: false,
          mode: data.mode,
          transcript: data.transcript,
          messages: [
            ...c.messages,
            { id: nextId(), role: "assistant", text: failure ?? data.text, parts: failure ? [] : data.parts },
          ],
        }));
      } catch (error) {
        update(userId, (c) => ({
          ...c,
          pending: false,
          messages: [...c.messages, { id: nextId(), role: "assistant", text: (error as Error).message || "Network error. Please try again.", error: true }],
        }));
      }
    },
    [store, update, applyActions],
  );

  const confirmFromCard = useCallback(
    (fingerprint: string) => {
      const state = store.getState();
      const userId = state.currentUserId;
      if (cartFingerprint(state.carts[userId] ?? []) !== fingerprint) return;
      const result = state.placeOrder();
      if (!result.ok) return;
      const orderId = result.order.id;
      update(userId, (c) => ({
        ...c,
        // Tell the model what happened on its next turn; the transcript stays append-only.
        transcript: [...c.transcript, { role: "user", content: `(I tapped Confirm on the order summary. Order ${orderId} was placed.)` }],
        messages: [
          ...c.messages,
          { id: nextId(), role: "assistant", text: "Your order has been placed successfully!", parts: [{ type: "order_placed", orderId }] },
        ],
      }));
    },
    [store, update],
  );

  const api = useMemo<ChatApi>(
    () => ({
      isOpen,
      open: (prefill) => {
        setOpen(true);
        if (prefill) void send(prefill);
      },
      close: () => setOpen(false),
      conversation,
      send,
      confirmFromCard,
    }),
    [isOpen, conversation, send, confirmFromCard],
  );

  return <ChatContext.Provider value={api}>{children}</ChatContext.Provider>;
}
