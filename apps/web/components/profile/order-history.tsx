"use client";

import { useState } from "react";
import { ChevronDown, Package } from "lucide-react";
import { formatRupees, resolveLines, type Order } from "@fairdeal/shared";
import { OrderLines } from "@/components/orders/order-lines";

export function OrderHistory({ orders }: { orders: Order[] }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-bold">Past orders</h2>
      {orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl bg-surface px-6 py-12 text-center shadow-card">
          <Package className="size-10 text-ink-subtle" />
          <p className="mt-3 font-semibold">No orders yet</p>
          <p className="text-sm text-ink-muted">Your first order unlocks Buy Again on your homepage.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
      )}
    </section>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

function OrderRow({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const emojis = resolveLines(order.lines).map(({ item }) => item.product.emoji);
  const count = order.lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <li className="rounded-2xl bg-surface shadow-card">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        <div className="flex -space-x-2">
          {emojis.slice(0, 3).map((emoji, i) => (
            <span key={i} className="flex size-10 items-center justify-center rounded-full border-2 border-surface bg-canvas text-lg">
              {emoji}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">
            {count} {count === 1 ? "item" : "items"} · {formatRupees(order.summary.total)}
          </p>
          <p className="text-xs text-ink-muted">
            {dateFormat.format(new Date(order.placedAt))} · <span className="font-mono">{order.id}</span>
          </p>
        </div>
        <span className="hidden rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-strong sm:inline">Placed</span>
        <ChevronDown className={`size-4 text-ink-muted transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-line px-4 py-3">
          <OrderLines lines={order.lines} />
        </div>
      )}
    </li>
  );
}
