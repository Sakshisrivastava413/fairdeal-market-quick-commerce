"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, ShoppingBag, Zap } from "lucide-react";
import { DELIVERY_ETA_MINUTES, formatRupees } from "@fairdeal/shared";
import { AssistantPill } from "@/components/assistant/assistant-launcher";
import { Avatar } from "@/components/ui/avatar";
import { useCartCount, useCartSummary, useCurrentUser, useHydrated } from "@/lib/hooks";

export function Header() {
  const hydrated = useHydrated();
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="Fairdeal home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-white shadow-sm">
            <Zap className="size-5" fill="currentColor" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            fair<span className="text-brand">deal</span>
          </span>
        </Link>
        <div className="hidden min-w-0 items-center gap-2 border-l border-line pl-6 md:flex">
          <div className="min-w-0">
            <p className="text-sm font-bold">Delivery in {DELIVERY_ETA_MINUTES} minutes</p>
            {hydrated ? <DeliveryAddress /> : <p className="h-4 w-40 animate-pulse rounded bg-line" />}
          </div>
        </div>
        <AssistantPill />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">{hydrated ? <HeaderActions /> : <div className="h-10 w-32 animate-pulse rounded-xl bg-line" />}</div>
      </div>
    </header>
  );
}

function DeliveryAddress() {
  const user = useCurrentUser();
  return (
    <p className="flex items-center gap-1 truncate text-xs text-ink-muted">
      <MapPin className="size-3 shrink-0" /> {user.address}
    </p>
  );
}

function HeaderActions() {
  const user = useCurrentUser();
  const count = useCartCount();
  const summary = useCartSummary();
  const pathname = usePathname();
  return (
    <>
      <Link
        href="/checkout"
        className={`flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold transition sm:px-4 ${
          count > 0 ? "bg-brand text-white shadow-sm hover:bg-brand-strong" : "bg-canvas text-ink hover:bg-line/60"
        }`}
      >
        <ShoppingBag className="size-4" />
        {count > 0 ? (
          <span key={count} className="flex animate-pop items-center gap-1.5">
            <span className="tabular-nums">{count} {count === 1 ? "item" : "items"}</span>
            <span className="hidden opacity-80 sm:inline">· {formatRupees(summary.itemTotal)}</span>
          </span>
        ) : (
          <span className="hidden sm:inline">Cart</span>
        )}
      </Link>
      <Link
        href="/profile"
        aria-label="Profile and switch shopper"
        className={`rounded-full p-0.5 transition ${pathname === "/profile" ? "ring-2 ring-brand" : "hover:ring-2 hover:ring-line"}`}
      >
        <Avatar user={user} size={36} />
      </Link>
    </>
  );
}
