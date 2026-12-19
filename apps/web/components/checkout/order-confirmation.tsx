"use client";

import Link from "next/link";
import { Check, Clock, Sparkles } from "lucide-react";
import { DELIVERY_ETA_MINUTES, formatRupees, getCatalogItem, PERSONA_LABELS } from "@fairdeal/shared";
import { ProductArt } from "@/components/commerce/product-art";
import { PriceBreakdown } from "./order-summary";
import type { PlacedOrderState } from "./checkout-screen";

export function OrderConfirmation({ order, personaBefore, personaAfter }: PlacedOrderState) {
  const itemCount = order.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-10 sm:px-6">
      <div className="flex animate-rise flex-col items-center text-center">
        <span className="relative flex size-20 items-center justify-center rounded-full bg-success text-white shadow-raised">
          <span className="absolute inset-0 animate-ping rounded-full bg-success/40" />
          <Check className="relative size-10" strokeWidth={3} />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight">Order placed!</h1>
        <p className="mt-2 text-ink-muted">
          Order <span className="font-mono font-semibold text-ink">{order.id}</span> · {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-sm font-bold text-brand-strong">
          <Clock className="size-4" /> Arriving in {DELIVERY_ETA_MINUTES} minutes
        </span>
      </div>

      {personaBefore !== personaAfter && (
        <div className="mt-8 flex animate-rise items-start gap-3 rounded-2xl bg-gradient-to-r from-calm to-brand p-4 text-white shadow-card">
          <Sparkles className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm">
            <span className="font-bold">Your homepage just changed.</span> Based on your orders you&apos;re now a{" "}
            <span className="font-bold">{PERSONA_LABELS[personaAfter]}</span> (was {PERSONA_LABELS[personaBefore]}), so you&apos;ll see
            different picks next time.
          </p>
        </div>
      )}

      <section className="mt-6 rounded-2xl bg-surface p-5 shadow-card">
        <h2 className="mb-3 font-bold">Items</h2>
        <ul className="space-y-3">
          {order.lines.map((line) => {
            const item = getCatalogItem(line.variantId);
            if (!item) return null;
            return (
              <li key={line.variantId} className="flex items-center gap-3">
                <ProductArt product={item.product} className="size-12 shrink-0 rounded-lg" emojiClassName="text-2xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.product.name}</p>
                  <p className="text-xs text-ink-muted">
                    {item.variant.label} × {line.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatRupees(line.sellingPrice * line.quantity)}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 border-t border-line pt-4">
          <PriceBreakdown summary={order.summary} />
        </div>
        {order.summary.totalSavings > 0 && (
          <p className="mt-4 rounded-xl bg-brand-soft px-3 py-2 text-center text-sm font-bold text-brand-strong">
            You saved {formatRupees(order.summary.totalSavings)} on this order
          </p>
        )}
      </section>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className="flex-1 rounded-xl bg-brand py-3 text-center font-bold text-white shadow-sm transition hover:bg-brand-strong">
          Back to home
        </Link>
        <Link href="/profile" className="flex-1 rounded-xl bg-surface py-3 text-center font-bold shadow-card transition hover:bg-line/40">
          View my orders
        </Link>
      </div>
    </div>
  );
}
