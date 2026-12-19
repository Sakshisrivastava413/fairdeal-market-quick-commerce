import type { Order, PersonaResult } from "../types";

/**
 * A Discounted Order is one where more than half of its lines were bought at a
 * Discount. Coupons are deliberately ignored (see GLOSSARY.md, ADR-0003).
 */
export function isDiscountedOrder(order: Order): boolean {
  const discountedLines = order.lines.filter((l) => l.sellingPrice < l.mrp).length;
  return discountedLines * 2 > order.lines.length;
}

/** Derives the Persona from Order history. It is never stored. Rules run in order. */
export function resolvePersona(orderHistory: Order[]): PersonaResult {
  const totalOrders = orderHistory.length;
  const discountedOrders = orderHistory.filter(isDiscountedOrder).length;

  if (totalOrders === 0) {
    return { persona: "new", totalOrders, discountedOrders, reason: "No orders yet" };
  }
  if (discountedOrders * 2 >= totalOrders) {
    return {
      persona: "dealSeeker",
      totalOrders,
      discountedOrders,
      reason: `${discountedOrders} of ${totalOrders} ${plural(totalOrders, "order")} mostly discounted`,
    };
  }
  return {
    persona: "regular",
    totalOrders,
    discountedOrders,
    reason: `${totalOrders} ${plural(totalOrders, "order")}, mostly at full price`,
  };
}

const plural = (n: number, word: string) => (n === 1 ? word : `${word}s`);

/** Display names, matching GLOSSARY.md. */
export const PERSONA_LABELS: Record<PersonaResult["persona"], string> = {
  new: "New user",
  regular: "Regular",
  dealSeeker: "Deal Seeker",
};
