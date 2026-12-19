"use client";

import { Minus, Plus } from "lucide-react";
import type { Variant } from "@fairdeal/shared";
import { useLineQuantity, useShopActions } from "@/lib/hooks";

/**
 * "Add" button that turns into a − qty + stepper once the Variant is in the Cart.
 * Out of Stock Variants show a disabled state instead.
 */
export function AddControl({
  variant,
  size = "md",
  fullWidth = false,
}: {
  variant: Variant;
  size?: "sm" | "md";
  fullWidth?: boolean;
}) {
  const quantity = useLineQuantity(variant.id);
  const { addToCart, setQuantity } = useShopActions();
  const height = size === "sm" ? "h-8" : "h-9";
  const width = fullWidth ? "w-full" : size === "sm" ? "w-[76px]" : "w-[88px]";

  if (variant.outOfStock) {
    return (
      <span className={`${height} ${width} inline-flex items-center justify-center rounded-lg bg-line/60 text-xs font-semibold text-ink-subtle`}>
        Sold out
      </span>
    );
  }

  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          addToCart(variant.id);
        }}
        className={`${height} ${width} rounded-lg border-[1.5px] border-accent bg-surface text-sm font-bold text-accent transition hover:bg-accent-soft active:scale-95`}
      >
        Add
      </button>
    );
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`${height} ${width} inline-flex animate-pop items-center justify-between rounded-lg bg-accent text-white shadow-sm`}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => setQuantity(variant.id, quantity - 1)}
        className="flex h-full w-8 items-center justify-center rounded-l-lg transition hover:bg-black/10"
      >
        <Minus className="size-4" strokeWidth={3} />
      </button>
      <span key={quantity} className="animate-pop text-sm font-bold tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => setQuantity(variant.id, quantity + 1)}
        className="flex h-full w-8 items-center justify-center rounded-r-lg transition hover:bg-black/10"
      >
        <Plus className="size-4" strokeWidth={3} />
      </button>
    </div>
  );
}
