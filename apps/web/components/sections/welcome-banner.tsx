import { formatRupees, WELCOME_COUPON } from "@fairdeal/shared";
import Link from "next/link";
import { ArrowRight, Ticket } from "lucide-react";

export function WelcomeBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-brand to-brand-strong p-6 text-white shadow-raised sm:p-10">
      <div className="relative z-10 max-w-lg">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
          <Ticket className="size-3.5" /> Welcome offer
        </span>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {formatRupees(WELCOME_COUPON.amount)} off your first order
        </h2>
        <p className="mt-3 text-sm text-white/85 sm:text-base">
          On orders above {formatRupees(WELCOME_COUPON.minItemTotal)}. Applied automatically at checkout, no code needed.
        </p>
        <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-dashed border-white/50 bg-white/10 px-4 py-2.5">
          <span className="text-xs uppercase tracking-widest text-white/70">Code</span>
          <span className="font-mono text-lg font-bold tracking-wider">{WELCOME_COUPON.code}</span>
        </div>
        <div className="mt-5">
          <Link
            href="#shop-by-category"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-strong shadow-sm transition hover:bg-white/90"
          >
            Shop now <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 select-none sm:block">
        <div className="grid grid-cols-3 gap-3 text-6xl opacity-95 lg:text-7xl">
          {["🥛", "🍞", "🥚", "🍌", "🥤", "🧀", "🍪", "🥬", "🍫"].map((e, i) => (
            <span key={i} className="flex size-24 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-sm lg:size-28" style={{ transform: `rotate(${(i % 3) * 6 - 6}deg)` }}>
              {e}
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden className="absolute -bottom-24 -left-16 size-72 rounded-full bg-white/10 blur-2xl" />
    </section>
  );
}
