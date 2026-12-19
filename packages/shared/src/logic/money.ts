import type { Paise } from "../types";

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 4250 → "₹42.50", 4200 → "₹42" */
export function formatRupees(amount: Paise): string {
  return rupeeFormatter.format(amount / 100);
}
