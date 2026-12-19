import type { AppliedCoupon, CartLine, OrderLine, Paise, PriceSummary } from "../types";
import { getVariant } from "./catalog";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, WELCOME_COUPON } from "./rules";

interface PricedLine {
  quantity: number;
  mrp: Paise;
  sellingPrice: Paise;
}

/**
 * The single pricing formula, used for the Cart, the Order Summary and placed Orders:
 *   itemTotal = Σ MRP × qty − Discounts
 *   total     = itemTotal − Coupon + Delivery Fee
 */
export function priceLines(lines: PricedLine[], options: { isFirstOrder: boolean }): PriceSummary {
  let mrpTotal = 0;
  let itemTotal = 0;
  for (const line of lines) {
    mrpTotal += line.mrp * line.quantity;
    itemTotal += line.sellingPrice * line.quantity;
  }
  const discount = mrpTotal - itemTotal;
  const isEmpty = lines.length === 0;

  const coupon: AppliedCoupon | null =
    options.isFirstOrder && itemTotal >= WELCOME_COUPON.minItemTotal
      ? {
          code: WELCOME_COUPON.code,
          description: WELCOME_COUPON.description,
          amount: Math.min(WELCOME_COUPON.amount, itemTotal),
        }
      : null;

  const freeDelivery = isEmpty || itemTotal >= FREE_DELIVERY_THRESHOLD;
  const deliveryFee = freeDelivery ? 0 : DELIVERY_FEE;
  const couponAmount = coupon?.amount ?? 0;

  return {
    mrpTotal,
    discount,
    itemTotal,
    coupon,
    deliveryFee,
    total: itemTotal - couponAmount + deliveryFee,
    freeDeliveryShortfall: freeDelivery ? 0 : FREE_DELIVERY_THRESHOLD - itemTotal,
    totalSavings: discount + couponAmount,
  };
}

/** Snapshots current catalog prices onto Cart lines. Unknown Variants are dropped. */
export function toOrderLines(cart: CartLine[]): OrderLine[] {
  return cart.flatMap((line) => {
    const variant = getVariant(line.variantId);
    return variant
      ? [{ variantId: line.variantId, quantity: line.quantity, mrp: variant.mrp, sellingPrice: variant.sellingPrice }]
      : [];
  });
}

/** Prices a Cart for display (badge, cart bar, Order Summary). */
export function priceCart(cart: CartLine[], options: { isFirstOrder: boolean }): PriceSummary {
  return priceLines(toOrderLines(cart), options);
}
