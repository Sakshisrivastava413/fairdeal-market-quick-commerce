import { discountPercent, formatRupees, hasDiscount, type Variant } from "@fairdeal/shared";

export function PriceTag({ variant, emphasis = false }: { variant: Variant; emphasis?: boolean }) {
  const discounted = hasDiscount(variant);
  return (
    <div className="flex flex-wrap items-baseline gap-x-1.5">
      <span className={`font-bold ${emphasis ? "text-lg text-deal-strong" : "text-[15px] text-ink"}`}>
        {formatRupees(variant.sellingPrice)}
      </span>
      {discounted && (
        <span className="text-xs text-ink-subtle line-through">{formatRupees(variant.mrp)}</span>
      )}
      {discounted && !emphasis && (
        <span className="text-xs font-semibold text-success">{discountPercent(variant)}% off</span>
      )}
    </div>
  );
}
