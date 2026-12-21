"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Banknote, CreditCard, Loader2, MapPin, ShieldCheck, ShoppingBag, Smartphone, Sparkles, Trash2 } from "lucide-react";
import {
  DELIVERY_ETA_MINUTES,
  formatRupees,
  getCatalogItem,
  resolvePersona,
  selectOrderHistory,
  type Order,
  type Persona,
} from "@fairdeal/shared";
import { AddControl } from "@/components/commerce/add-control";
import { ProductArt } from "@/components/commerce/product-art";
import { Skeleton } from "@/components/ui/skeleton";
import { useShopStore } from "@/components/providers/shop-provider";
import { useCart, useCartCount, useCartSummary, useCurrentUser, useHydrated, usePersona, useShopActions } from "@/lib/hooks";
import { OrderConfirmation } from "./order-confirmation";
import { FreeDeliveryProgress, PriceBreakdown } from "./order-summary";

const PAYMENT_METHODS = [
  { id: "upi", label: "UPI", hint: "Pay with any UPI app", Icon: Smartphone },
  { id: "card", label: "Credit / Debit card", hint: "Visa, Mastercard, RuPay", Icon: CreditCard },
  { id: "cod", label: "Cash on delivery", hint: "Pay when it arrives", Icon: Banknote },
] as const;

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
  const [payment, setPayment] = useState<(typeof PAYMENT_METHODS)[number]["id"]>("upi");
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
            <ul className="divide-y divide-line">
              {cart.map((line) => {
                const item = getCatalogItem(line.variantId);
                if (!item) return null;
                const { product, variant } = item;
                return (
                  <li key={line.variantId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <ProductArt product={product} className="size-16 shrink-0 rounded-xl" emojiClassName="text-3xl" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{product.name}</p>
                      <p className="text-xs text-ink-muted">{variant.label}</p>
                      <div className="mt-1 flex items-baseline gap-1.5 text-sm">
                        <span className="font-bold">{formatRupees(variant.sellingPrice * line.quantity)}</span>
                        {variant.sellingPrice < variant.mrp && (
                          <span className="text-xs text-ink-subtle line-through">{formatRupees(variant.mrp * line.quantity)}</span>
                        )}
                      </div>
                    </div>
                    <AddControl variant={variant} size="sm" />
                    <button
                      type="button"
                      onClick={() => removeFromCart(line.variantId)}
                      aria-label={`Remove ${product.name}`}
                      className="hidden size-8 items-center justify-center rounded-lg text-ink-subtle transition hover:bg-danger/10 hover:text-danger sm:flex"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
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
            <div className="grid gap-2 sm:grid-cols-3">
              {PAYMENT_METHODS.map(({ id, label, hint, Icon }) => (
                <label
                  key={id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-[1.5px] p-3 transition ${
                    payment === id ? "border-brand bg-brand-soft/60" : "border-line hover:border-ink-subtle"
                  }`}
                >
                  <input type="radio" name="payment" value={id} checked={payment === id} onChange={() => setPayment(id)} className="sr-only" />
                  <Icon className={`mt-0.5 size-5 ${payment === id ? "text-brand" : "text-ink-muted"}`} />
                  <span>
                    <span className="block text-sm font-semibold">{label}</span>
                    <span className="block text-xs text-ink-muted">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-subtle">
              <ShieldCheck className="size-3.5" /> Simulated payment for this demo. No money is charged.
            </p>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card title="Order summary">
            <div className="space-y-4">
              <FreeDeliveryProgress summary={summary} />
              <PriceBreakdown summary={summary} />
              {summary.totalSavings > 0 && (
                <div
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold ${
                    persona.persona === "dealSeeker" ? "bg-deal text-white" : "bg-brand-soft text-brand-strong"
                  }`}
                >
                  <Sparkles className="size-4" /> You save {formatRupees(summary.totalSavings)} on this order
                </div>
              )}
            </div>
          </Card>
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 p-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0">
            <button
              type="button"
              onClick={placeOrder}
              disabled={processing}
              className="mx-auto flex h-14 w-full max-w-xl items-center justify-between rounded-2xl bg-brand px-5 text-white shadow-raised transition hover:bg-brand-strong disabled:opacity-80"
            >
              <span className="text-left">
                <span className="block text-lg font-extrabold tabular-nums">{formatRupees(summary.total)}</span>
                <span className="block text-[11px] uppercase tracking-wide text-white/75">Total</span>
              </span>
              <span className="flex items-center gap-2 font-bold">
                {processing ? (
                  <>
                    <Loader2 className="size-5 animate-spin" /> Processing payment…
                  </>
                ) : (
                  "Place order"
                )}
              </span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-surface p-4 shadow-card sm:p-5">
      <h2 className="mb-4 text-base font-bold">{title}</h2>
      {children}
    </section>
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
