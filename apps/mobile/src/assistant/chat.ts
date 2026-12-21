import { useStore } from "zustand";
import { createChatController, EMPTY_CONVERSATION } from "@fairdeal/shared";
import { API_BASE } from "../lib/config";
import { useShop } from "../lib/hooks";
import { shopStore } from "../lib/store";

/** The shared chat controller (one per app, like the shop store), talking to the web app's /api/chat. */
const controller = createChatController({ shop: shopStore, endpoint: `${API_BASE}/api/chat` });

export function useChat() {
  const userId = useShop((s) => s.currentUserId);
  const conversation = useStore(controller.store, (s) => s.conversations[userId] ?? EMPTY_CONVERSATION);
  return { conversation, send: controller.send, confirmFromCard: controller.confirmFromCard };
}
