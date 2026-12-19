"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, ShoppingBag } from "lucide-react";
import { formatRupees } from "@fairdeal/shared";
import { useCartCount, useCartSummary, useHydrated } from "@/lib/hooks";

/** Sticky "View cart" bar for small screens, hidden on checkout. */
export function CartBar() {
  const hydrated = useHydrated();
  const count = useCartCount();
  const summary = useCartSummary();
  const pathname = usePathname();
  if (!hydrated || count === 0 || pathname === "/checkout") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 p-3 lg:hidden">
      <Link
        href="/checkout"
        className="mx-auto flex max-w-xl animate-rise items-center gap-3 rounded-2xl bg-brand px-4 py-3 text-white shadow-raised"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-white/15">
          <ShoppingBag className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">
            {count} {count === 1 ? "item" : "items"} · {formatRupees(summary.itemTotal)}
          </p>
          <p className="truncate text-xs text-white/80">
            {summary.freeDeliveryShortfall > 0
              ? `Add ${formatRupees(summary.freeDeliveryShortfall)} more for free delivery`
              : "Free delivery unlocked"}
          </p>
        </div>
        <span className="flex items-center text-sm font-bold">
          View cart <ChevronRight className="size-4" />
        </span>
      </Link>
    </div>
  );
}
