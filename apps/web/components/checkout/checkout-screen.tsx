"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, ShoppingBag } from "lucide-react";
import { DELIVERY_ETA_MINUTES, resolvePersona, selectOrderHistory, type Order, type Persona, type PaymentMethodId } from "@fairdeal/shared";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useShopStore } from "@/components/providers/shop-provider";
import { useCart, useCartCount, useCartSummary, useCurrentUser, useHydrated, usePersona, useShopActions } from "@/lib/hooks";
import { OrderConfirmation } from "./order-confirmation";
import { CartItems } from "./cart-items";
import { CheckoutSummary } from "./checkout-summary";
import { PaymentMethods } from "./payment-methods";

export interface PlacedOrderState {
  order: Order;
  personaBefore: Persona;
  personaAfter: Persona;
}

export function CheckoutScreen() {
  const hydrated = useHydrated();
  const [placed, setPlaced] = useState<PlacedOrderState | null>(null);

  // Routes stay mounted (hidden) after navigating away, so clear the confirmation when hidden.
  useEffect(() => () => setPlaced(null), []);

  if (!hydrated) {
    return (
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px]">
        <Skeleton className="h-96" />
        <Skeleton className="h-80" />
      </div>
    );
  }
  if (placed) return <OrderConfirmation {...placed} />;
  return <Checkout onPlaced={setPlaced} />;
}

function Checkout({ onPlaced }: { onPlaced: (s: PlacedOrderState) => void }) {
  const cart = useCart();
  const count = useCartCount();
  const summary = useCartSummary();
  const user = useCurrentUser();
  const persona = usePersona();
  const store = useShopStore();
  const { removeFromCart } = useShopActions();
  const [payment, setPayment] = useState<PaymentMethodId>("upi");
  const [processing, setProcessing] = useState(false);

  if (cart.length === 0) return <EmptyCart />;

  const placeOrder = async () => {
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1200)); // simulated payment
    const personaBefore = persona.persona;
    const result = store.getState().placeOrder();
    setProcessing(false);
    if (!result.ok) return;
    const personaAfter = resolvePersona(selectOrderHistory(store.getState())).persona;
    onPlaced({ order: result.order, personaBefore, personaAfter });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-12">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Checkout</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title={`Your cart · ${count} ${count === 1 ? "item" : "items"}`}>
            <CartItems lines={cart} onRemove={removeFromCart} />
          </Card>

          <Card title="Delivery address">
            <div className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <MapPin className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Home · {user.name}</p>
                <p className="text-sm text-ink-muted">{user.address}</p>
                <p className="mt-1 text-xs font-semibold text-brand">Arriving in {DELIVERY_ETA_MINUTES} minutes</p>
              </div>
            </div>
          </Card>

          <Card title="Payment method">
            <PaymentMethods value={payment} onChange={setPayment} />
          </Card>
        </div>

        <CheckoutSummary summary={summary} persona={persona.persona} processing={processing} onPlaceOrder={placeOrder} />
      </div>
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <span className="flex size-20 items-center justify-center rounded-3xl bg-brand-soft text-brand">
        <ShoppingBag className="size-9" />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold">Your cart is empty</h1>
      <p className="mt-2 text-ink-muted">Add a few things from the homepage, or ask the assistant to shop for you.</p>
      <Link href="/" className="mt-6 rounded-xl bg-brand px-6 py-3 font-bold text-white shadow-sm transition hover:bg-brand-strong">
        Start shopping
      </Link>
    </div>
  );
}
