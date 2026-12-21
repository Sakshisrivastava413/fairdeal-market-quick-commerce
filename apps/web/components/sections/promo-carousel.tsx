"use client";

import type { Promo } from "@fairdeal/shared";
import { useSheets } from "@/components/commerce/sheets";

/** Full-colour offer banners with a call to action that opens the matching category. */
export function PromoCarousel({ title, promos }: { title?: string; promos: Promo[] }) {
  return (
    <section>
      {title && <h2 className="mb-3 text-lg font-bold tracking-tight sm:text-xl">{title}</h2>}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {promos.map((promo) => (
          <PromoCard key={promo.id} promo={promo} />
        ))}
      </div>
    </section>
  );
}

function PromoCard({ promo }: { promo: Promo }) {
  const { openCategory } = useSheets();
  const { from, to, ink } = promo.theme;
  return (
    <article
      className="relative flex aspect-[2/1] w-[78%] shrink-0 snap-start overflow-hidden rounded-2xl shadow-card sm:w-[380px] lg:w-[400px]"
      style={{ background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`, color: ink }}
    >
      <div className="relative z-10 flex max-w-[60%] flex-col justify-center p-4 sm:p-6">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] opacity-75">{promo.eyebrow}</span>
        <h3 className="mt-1.5 whitespace-pre-line text-xl font-extrabold leading-[1.05] tracking-tight sm:text-2xl">{promo.title}</h3>
        <p className="mt-1.5 hidden text-sm opacity-80 sm:block">{promo.subtitle}</p>
        <button
          type="button"
          onClick={() => openCategory(promo.categoryId)}
          className="mt-3 w-fit rounded-lg bg-white px-3.5 py-2 text-xs font-bold shadow-sm transition hover:scale-[1.03] sm:text-sm"
          style={{ color: to }}
        >
          {promo.cta}
        </button>
      </div>
      {promo.image ? (
        <div aria-hidden className="absolute inset-y-0 right-0 w-[42%]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static photo from /public */}
          <img src={promo.image} alt="" className="size-full object-cover" loading="lazy" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${from} 0%, transparent 45%)` }} />
        </div>
      ) : (
        <div aria-hidden className="absolute -right-2 bottom-0 top-0 flex w-[45%] items-center justify-center">
          <span className="flex size-24 items-center justify-center rounded-full bg-white/25 text-5xl shadow-raised backdrop-blur-sm sm:size-28 sm:text-6xl">
            {promo.emoji}
          </span>
        </div>
      )}
    </article>
  );
}
