/** Payment options shown at checkout. Icons are a UI concern and live in each app. */
export const PAYMENT_OPTIONS = [
  { id: "upi", label: "UPI", hint: "Pay with any UPI app" },
  { id: "card", label: "Credit / Debit card", hint: "Visa, Mastercard, RuPay" },
  { id: "cod", label: "Cash on delivery", hint: "Pay when it arrives" },
] as const;

export type PaymentMethodId = (typeof PAYMENT_OPTIONS)[number]["id"];
