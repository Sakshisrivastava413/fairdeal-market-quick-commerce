"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Promo } from "@fairdeal/shared";
import { useSheets } from "@/components/commerce/sheets";

/** Full-colour offer banners with a call to action that opens the matching category. */
export function PromoCarousel({ title, promos }: { title?: string; promos: Promo[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.85, behavior: "smooth" });

  return (
    <section>
      {title && <h2 className="mb-3 text-lg font-bold tracking-tight sm:text-xl">{title}</h2>}
      <div className="relative">
        <div
          ref={scroller}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
        >
          {promos.map((promo) => (
            <PromoCard key={promo.id} promo={promo} />
          ))}
        </div>
        {promos.length > 1 && (
          <div className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 gap-2 lg:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir === -1 ? "Previous offers" : "Next offers"}
                onClick={() => scroll(dir)}
                className="flex size-10 items-center justify-center rounded-full bg-ink text-white shadow-raised transition hover:scale-105"
              >
                {dir === -1 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function PromoCard({ promo }: { promo: Promo }) {
  const { openCategory } = useSheets();
  const { from, to, ink } = promo.theme;
  return (
    <article
      className="relative flex aspect-[16/9] w-[86%] shrink-0 snap-start overflow-hidden rounded-3xl shadow-raised sm:w-[520px] lg:w-[560px]"
      style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`, color: ink }}
    >
      <div className="relative z-10 flex max-w-[60%] flex-col justify-center p-5 sm:p-8">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] opacity-75">{promo.eyebrow}</span>
        <h3 className="mt-2 whitespace-pre-line text-2xl font-extrabold leading-[1.05] tracking-tight sm:text-3xl">{promo.title}</h3>
        <p className="mt-2 text-sm opacity-80 sm:text-base">{promo.subtitle}</p>
        <button
          type="button"
          onClick={() => openCategory(promo.categoryId)}
          className="mt-4 w-fit rounded-xl bg-white px-4 py-2.5 text-sm font-bold shadow-sm transition hover:scale-[1.03]"
          style={{ color: to }}
        >
          {promo.cta}
        </button>
      </div>
      <div aria-hidden className="absolute -right-4 bottom-0 top-0 flex w-[48%] items-center justify-center">
        <span className="flex size-36 items-center justify-center rounded-full bg-white/25 text-7xl shadow-raised backdrop-blur-sm sm:size-44 sm:text-8xl">
          {promo.emoji}
        </span>
      </div>
    </article>
  );
}
