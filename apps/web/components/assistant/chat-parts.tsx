"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Clock, ShoppingBag } from "lucide-react";
import { cartFingerprint, DELIVERY_ETA_MINUTES, formatRupees, getCatalogItem, priceCart, type ChatPart } from "@fairdeal/shared";
import { FreeDeliveryProgress, PriceBreakdown } from "@/components/checkout/order-summary";
import { AddControl } from "@/components/commerce/add-control";
import { PriceTag } from "@/components/commerce/price-tag";
import { ProductArt } from "@/components/commerce/product-art";
import { useCart, useCartCount, useCartSummary, useOrderHistory, useShop } from "@/lib/hooks";
import { useChat } from "./chat-provider";

/** Renders the rich content attached to an Assistant message. */
export function ChatPartView({ part, latest }: { part: ChatPart; latest: boolean }) {
  switch (part.type) {
    case "products":
      return <ProductResults variantIds={part.variantIds} />;
    case "cart":
      return latest ? <CartCard /> : null;
    case "order_summary":
      return <OrderSummaryCard fingerprint={part.cartFingerprint} />;
    case "order_placed":
      return <OrderPlacedCard orderId={part.orderId} />;
    default:
      return null;
  }
}

function ProductResults({ variantIds }: { variantIds: string[] }) {
  const items = variantIds.flatMap((id) => {
    const item = getCatalogItem(id);
    return item ? [item] : [];
  });
  return (
    <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
      {items.map(({ product, variant }) => (
        <div key={variant.id} className={`flex w-40 shrink-0 flex-col rounded-2xl bg-surface p-2.5 shadow-card ${variant.outOfStock ? "opacity-75" : ""}`}>
          <ProductArt product={product} outOfStock={variant.outOfStock} className="aspect-[4/3] rounded-xl" emojiClassName="text-4xl" />
          <p className="mt-2 line-clamp-1 text-[13px] font-semibold">{product.name}</p>
          <p className="text-xs text-ink-muted">{variant.label}</p>
          <div className="mt-1">
            <PriceTag variant={variant} />
          </div>
          <div className="mt-2">
            <AddControl variant={variant} size="sm" fullWidth />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Live view of the Cart, shown under the latest message that changed it. */
function CartCard() {
  const cart = useCart();
  const count = useCartCount();
  const summary = useCartSummary();
  if (cart.length === 0) return null;
  return (
    <div className="rounded-2xl bg-surface p-3.5 shadow-card">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-bold">
          <ShoppingBag className="size-4 text-brand" /> {count} {count === 1 ? "item" : "items"} in cart
        </p>
        <span className="text-sm font-bold tabular-nums">{formatRupees(summary.itemTotal)}</span>
      </div>
      <ul className="mt-2 space-y-1 text-xs text-ink-muted">
        {cart.slice(0, 4).map((line) => {
          const item = getCatalogItem(line.variantId);
          return item ? (
            <li key={line.variantId} className="flex justify-between gap-2">
              <span className="truncate">
                {item.product.name} {item.variant.label}
              </span>
              <span className="shrink-0">× {line.quantity}</span>
            </li>
          ) : null;
        })}
        {cart.length > 4 && <li>+ {cart.length - 4} more</li>}
      </ul>
      <div className="mt-3">
        <FreeDeliveryProgress summary={summary} />
      </div>
      <Link
        href="/checkout"
        className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand text-sm font-bold text-white shadow-sm transition hover:bg-brand-strong"
      >
        Go to checkout <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

function OrderSummaryCard({ fingerprint }: { fingerprint: string }) {
  const cart = useCart();
  const history = useOrderHistory();
  const { confirmFromCard } = useChat();
  const placed = useShop((s) => (s.placedOrders[s.currentUserId] ?? []).some((o) => cartFingerprint(o.lines) === fingerprint));
  const current = cartFingerprint(cart) === fingerprint;
  // Price what was reviewed: the live Cart while it is unchanged.
  const summary = priceCart(cart, { isFirstOrder: history.length === 0 });

  return (
    <div className="rounded-2xl border border-brand/20 bg-surface p-4 shadow-card">
      <p className="mb-3 text-sm font-bold">Order summary</p>
      {current ? (
        <>
          <PriceBreakdown summary={summary} />
          <button
            type="button"
            onClick={() => confirmFromCard(fingerprint)}
            className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-brand font-bold text-white shadow-sm transition hover:bg-brand-strong"
          >
            Confirm order · {formatRupees(summary.total)}
          </button>
        </>
      ) : (
        <p className="text-sm text-ink-muted">
          {placed ? "This order was placed." : "Your cart changed since this summary. Ask me for a new one."}
        </p>
      )}
    </div>
  );
}

function OrderPlacedCard({ orderId }: { orderId: string }) {
  const order = useShop((s) => (s.placedOrders[s.currentUserId] ?? []).find((o) => o.id === orderId));
  if (!order) return null;
  return (
    <div className="rounded-2xl bg-gradient-to-br from-brand to-brand-strong p-4 text-white shadow-card">
      <p className="flex items-center gap-2 font-bold">
        <CheckCircle2 className="size-5" /> Order placed
      </p>
      <p className="mt-1 text-sm text-white/85">
        <span className="font-mono">{order.id}</span> · {formatRupees(order.summary.total)}
        {order.summary.totalSavings > 0 && ` · saved ${formatRupees(order.summary.totalSavings)}`}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          <Clock className="size-4" /> Arriving in {DELIVERY_ETA_MINUTES} minutes
        </span>
        <Link href="/profile" className="shrink-0 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold hover:bg-white/25">
          View orders
        </Link>
      </div>
    </div>
  );
}
