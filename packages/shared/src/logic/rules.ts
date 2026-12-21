import type { Paise } from "../types";

/** Delivery is free when the total after Discounts reaches this amount. */
export const FREE_DELIVERY_THRESHOLD: Paise = 19_900;

/** Charged when the total after Discounts is below the threshold. */
export const DELIVERY_FEE: Paise = 2_500;

/** The only Coupon: applied automatically to a New user's first Order. */
export const WELCOME_COUPON = {
  code: "WELCOME100",
  description: "₹100 off your first order",
  amount: 10_000 as Paise,
  minItemTotal: 19_900 as Paise,
} as const;

/** Shown with every placed Order; there is no simulated tracking. */
export const DELIVERY_ETA_MINUTES = 10;

/** Most units of one Variant a shopper can hold in a Cart (store and Assistant alike). */
export const MAX_LINE_QUANTITY = 20;
