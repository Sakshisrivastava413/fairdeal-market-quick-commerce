import type { Metadata } from "next";
import { CheckoutScreen } from "@/components/checkout/checkout-screen";

export const metadata: Metadata = { title: "Checkout · Fairdeal Market" };

export default function CheckoutPage() {
  return <CheckoutScreen />;
}
