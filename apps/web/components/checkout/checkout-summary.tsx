"use client";

import { Loader2, Sparkles } from "lucide-react";
import { formatRupees, type Persona, type PriceSummary } from "@fairdeal/shared";
import { Card } from "@/components/ui/card";
import { FreeDeliveryProgress, PriceBreakdown } from "./order-summary";

/** Right-hand price panel plus the place-order button (fixed to the bottom on phones). */
export function CheckoutSummary({
  summary,
  persona,
  processing,
  onPlaceOrder,
}: {
  summary: PriceSummary;
  persona: Persona;
  processing: boolean;
  onPlaceOrder: () => void;
}) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <Card title="Order summary">
        <div className="space-y-4">
          <FreeDeliveryProgress summary={summary} />
          <PriceBreakdown summary={summary} />
          {summary.totalSavings > 0 && (
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold ${
                persona === "dealSeeker" ? "bg-deal text-white" : "bg-brand-soft text-brand-strong"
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
          onClick={onPlaceOrder}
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
  );
}
