import type { CartLine, Order } from "../types";

/**
 * Wire types between the apps and POST /api/chat. The transcript is opaque to
 * the apps: they store it and send it back unchanged each turn (append-only).
 */

/** A change the app applies to its Cart, in order, after a turn. */
export type CartAction =
  | { type: "set_quantity"; variantId: string; quantity: number }
  /** Only emitted after the User confirmed an Order Summary shown in an earlier turn. */
  | { type: "place_order"; orderId: string; cartFingerprint: string };

/** Rich content the app renders under the Assistant's text. */
export type ChatPart =
  | { type: "products"; variantIds: string[] }
  | { type: "cart" }
  | { type: "order_summary"; cartFingerprint: string }
  | { type: "order_placed"; orderId: string };

export interface ChatRequest {
  userId: string;
  message: string;
  /** Transcript returned by the previous turn, unchanged. Empty on the first turn. */
  transcript: unknown[];
  cart: CartLine[];
  /** Orders this User placed on the device (seed Orders are known to the server). */
  placedOrders: Order[];
}

export interface ChatResponse {
  transcript: unknown[];
  text: string;
  parts: ChatPart[];
  actions: CartAction[];
  /** "demo" when no model credentials are configured and the rule-based assistant answered. */
  mode: "live" | "demo";
}

/** Stable identity of a Cart's contents, used to tie confirmation to what was reviewed. */
export function cartFingerprint(cart: CartLine[]): string {
  return [...cart]
    .filter((l) => l.quantity > 0)
    .sort((a, b) => a.variantId.localeCompare(b.variantId))
    .map((l) => `${l.variantId}:${l.quantity}`)
    .join(",");
}

/** Transcript note added when the shopper taps Confirm on a summary card (no model turn involved). */
export const confirmedByCardNote = (orderId: string): string =>
  `(I tapped Confirm on the order summary. Order ${orderId} was placed.)`;

export const isConfirmedByCardNote = (content: unknown): boolean =>
  typeof content === "string" && content.startsWith("(I tapped Confirm on the order summary.");
