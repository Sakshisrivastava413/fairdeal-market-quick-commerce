"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createChatController, EMPTY_CONVERSATION, type Conversation } from "@fairdeal/shared";
import { useShopStore } from "@/components/providers/shop-provider";
import { useShop } from "@/lib/hooks";

interface ChatApi {
  isOpen: boolean;
  open(prefill?: string): void;
  close(): void;
  conversation: Conversation;
  send(text: string): Promise<void>;
  /** Places the order from the Order Summary card's Confirm button. */
  confirmFromCard(fingerprint: string): void;
}

const ChatContext = createContext<ChatApi | null>(null);

export function useChat(): ChatApi {
  const api = useContext(ChatContext);
  if (!api) throw new Error("useChat must be used inside <ChatProvider>");
  return api;
}

/** The shared chat controller plus the drawer's open state. */
export function ChatProvider({ children }: { children: ReactNode }) {
  const shop = useShopStore();
  const [controller] = useState(() => createChatController({ shop, endpoint: "/api/chat" }));
  const [isOpen, setOpen] = useState(false);
  const currentUserId = useShop((s) => s.currentUserId);
  const conversation = useStore(controller.store, (s) => s.conversations[currentUserId] ?? EMPTY_CONVERSATION);

  const api = useMemo<ChatApi>(
    () => ({
      isOpen,
      open: (prefill) => {
        setOpen(true);
        if (prefill) void controller.send(prefill);
      },
      close: () => setOpen(false),
      conversation,
      send: controller.send,
      confirmFromCard: controller.confirmFromCard,
    }),
    [isOpen, conversation, controller],
  );

  return <ChatContext.Provider value={api}>{children}</ChatContext.Provider>;
}
