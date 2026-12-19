"use client";

import { useState } from "react";
import { Check, ChevronDown, MapPin, Package, RotateCcw } from "lucide-react";
import { formatRupees, getCatalogItem, getUsers, type Order, type User } from "@fairdeal/shared";
import { Avatar } from "@/components/ui/avatar";
import { PersonaBadge } from "@/components/ui/persona-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser, useHydrated, useOrderHistory, usePersona, useShop, useShopActions } from "@/lib/hooks";

export function ProfileScreen() {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-36" />
        <Skeleton className="h-48" />
      </div>
    );
  }
  return <Profile />;
}

function Profile() {
  const user = useCurrentUser();
  const persona = usePersona();
  const history = useOrderHistory();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 pb-28 pt-6 sm:px-6 lg:pb-16">
      <section className="flex flex-col gap-4 rounded-3xl bg-surface p-5 shadow-card sm:flex-row sm:items-center sm:p-6">
        <Avatar user={user} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight">{user.name}</h1>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
            <MapPin className="mt-0.5 size-4 shrink-0" /> {user.address}
          </p>
        </div>
        <div className="rounded-2xl bg-canvas p-3 sm:text-right">
          <PersonaBadge persona={persona.persona} size="md" />
          <p className="mt-1.5 text-xs text-ink-muted">{persona.reason}</p>
        </div>
      </section>

      <ShopperSwitcher />

      <section>
        <h2 className="mb-3 text-lg font-bold">Past orders</h2>
        {history.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl bg-surface px-6 py-12 text-center shadow-card">
            <Package className="size-10 text-ink-subtle" />
            <p className="mt-3 font-semibold">No orders yet</p>
            <p className="text-sm text-ink-muted">Your first order unlocks Buy Again on your homepage.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {history.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        )}
      </section>

      <ResetDemo />
    </div>
  );
}

function ShopperSwitcher() {
  const currentUserId = useShop((s) => s.currentUserId);
  return (
    <section>
      <h2 className="text-lg font-bold">Switch shopper</h2>
      <p className="mb-3 text-sm text-ink-muted">Each shopper sees a different homepage, based on what they&apos;ve ordered.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {getUsers().map((u) => (
          <ShopperCard key={u.id} user={u} active={u.id === currentUserId} />
        ))}
      </div>
    </section>
  );
}

function ShopperCard({ user, active }: { user: User; active: boolean }) {
  const persona = usePersona(user.id);
  const cartCount = useShop((s) => (s.carts[user.id] ?? []).reduce((n, l) => n + l.quantity, 0));
  const { switchUser } = useShopActions();
  return (
    <button
      type="button"
      onClick={() => switchUser(user.id)}
      aria-pressed={active}
      className={`relative flex items-center gap-3 rounded-2xl bg-surface p-4 text-left shadow-card transition hover:-translate-y-0.5 ${
        active ? "ring-2 ring-brand" : ""
      }`}
    >
      <Avatar user={user} size={48} />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{user.name.split(" ")[0]}</p>
        <div className="mt-1">
          <PersonaBadge persona={persona.persona} />
        </div>
        <p className="mt-1 truncate text-xs text-ink-muted">
          {persona.reason}
          {cartCount > 0 && ` · ${cartCount} in cart`}
        </p>
      </div>
      {active && (
        <span className="absolute right-3 top-3 flex size-6 items-center justify-center rounded-full bg-brand text-white">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      )}
    </button>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

function OrderRow({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const items = order.lines.flatMap((l) => {
    const item = getCatalogItem(l.variantId);
    return item ? [{ ...item, line: l }] : [];
  });
  const count = order.lines.reduce((n, l) => n + l.quantity, 0);

  return (
    <li className="rounded-2xl bg-surface shadow-card">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 p-4 text-left">
        <div className="flex -space-x-2">
          {items.slice(0, 3).map(({ product }) => (
            <span key={product.id} className="flex size-10 items-center justify-center rounded-full border-2 border-surface bg-canvas text-lg">
              {product.emoji}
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
        <ul className="space-y-1.5 border-t border-line px-4 py-3 text-sm">
          {items.map(({ product, variant, line }) => (
            <li key={variant.id} className="flex justify-between gap-3">
              <span className="truncate text-ink-muted">
                {product.name} · {variant.label} × {line.quantity}
              </span>
              <span className="font-semibold tabular-nums">{formatRupees(line.sellingPrice * line.quantity)}</span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function ResetDemo() {
  const [confirming, setConfirming] = useState(false);
  const { resetDemo } = useShopActions();
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-dashed border-line p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">Reset demo</p>
        <p className="text-sm text-ink-muted">Clears every cart and the orders placed in this browser, back to the seed data.</p>
      </div>
      {confirming ? (
        <div className="flex gap-2">
          <button type="button" onClick={() => setConfirming(false)} className="rounded-xl px-4 py-2 text-sm font-semibold hover:bg-line/50">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              setConfirming(false);
            }}
            className="rounded-xl bg-danger px-4 py-2 text-sm font-bold text-white"
          >
            Yes, reset
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-surface px-4 py-2 text-sm font-semibold shadow-card hover:bg-line/40"
        >
          <RotateCcw className="size-4" /> Reset demo
        </button>
      )}
    </section>
  );
}
