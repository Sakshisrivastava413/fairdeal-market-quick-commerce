"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { discountPercent, getAllVariants } from "@fairdeal/shared";

const maxDiscount = Math.max(...getAllVariants().filter((v) => !v.outOfStock).map(discountPercent));

/** Time left until midnight, local time. Rendered only after hydration, so no mismatch. */
function useCountdown() {
  const remaining = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    return Math.max(0, end.getTime() - now.getTime());
  };
  const [ms, setMs] = useState(remaining);
  useEffect(() => {
    const t = setInterval(() => setMs(remaining()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0"));
}

export function SaleBanner() {
  const [h, m, s] = useCountdown();
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-deal via-deal to-deal-strong p-6 text-white shadow-raised sm:p-10">
      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <Flame className="size-3.5" /> Mega Savings Day
          </span>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Up to {maxDiscount}% off</h2>
          <p className="mt-3 text-sm text-white/85 sm:text-base">Value packs, pantry staples and party drinks at their lowest prices.</p>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/75">Ends in</p>
          <div className="flex gap-2" aria-label={`Ends in ${h} hours ${m} minutes`}>
            {[h, m, s].map((v, i) => (
              <div key={i} className="flex w-16 flex-col items-center rounded-2xl bg-white/15 py-2 backdrop-blur sm:w-20">
                <span className="text-2xl font-extrabold tabular-nums sm:text-3xl">{v}</span>
                <span className="text-[10px] uppercase tracking-wider text-white/70">{["hrs", "min", "sec"][i]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute -right-10 -top-16 size-64 rounded-full bg-amber/40 blur-3xl" />
    </section>
  );
}
