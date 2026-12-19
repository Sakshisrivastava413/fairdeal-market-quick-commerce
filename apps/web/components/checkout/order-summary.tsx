import { formatRupees, FREE_DELIVERY_THRESHOLD, type PriceSummary } from "@fairdeal/shared";
import { Truck } from "lucide-react";

/** The priced breakdown shared by checkout, confirmation and order history. */
export function PriceBreakdown({ summary }: { summary: PriceSummary }) {
  return (
    <dl className="space-y-2.5 text-sm">
      <Row label="Item total (MRP)" value={formatRupees(summary.mrpTotal)} />
      {summary.discount > 0 && <Row label="Discounts" value={`−${formatRupees(summary.discount)}`} positive />}
      {summary.coupon && <Row label={`Coupon ${summary.coupon.code}`} value={`−${formatRupees(summary.coupon.amount)}`} positive />}
      <Row
        label="Delivery fee"
        value={summary.deliveryFee === 0 ? "FREE" : formatRupees(summary.deliveryFee)}
        positive={summary.deliveryFee === 0}
      />
      <div className="flex items-center justify-between border-t border-dashed border-line pt-3 text-base font-extrabold">
        <dt>To pay</dt>
        <dd className="tabular-nums">{formatRupees(summary.total)}</dd>
      </div>
    </dl>
  );
}

function Row({ label, value, positive = false }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={`font-semibold tabular-nums ${positive ? "text-success" : ""}`}>{value}</dd>
    </div>
  );
}

export function FreeDeliveryProgress({ summary }: { summary: PriceSummary }) {
  const progress = Math.min(1, summary.itemTotal / FREE_DELIVERY_THRESHOLD);
  const unlocked = summary.freeDeliveryShortfall === 0;
  return (
    <div className={`rounded-xl p-3 ${unlocked ? "bg-brand-soft" : "bg-amber-soft"}`}>
      <p className="flex items-center gap-2 text-xs font-semibold">
        <Truck className="size-4" />
        {unlocked ? "Yay! Free delivery unlocked" : `Add ${formatRupees(summary.freeDeliveryShortfall)} more for free delivery`}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80">
        <div className={`h-full rounded-full transition-all duration-500 ${unlocked ? "bg-brand" : "bg-amber"}`} style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
