"use client";

import { discountPercent, formatRupees, type CatalogItem } from "@fairdeal/shared";
import { AddControl } from "@/components/commerce/add-control";
import { ProductArt } from "@/components/commerce/product-art";
import { useSheets } from "@/components/commerce/sheets";
import { SectionHeader } from "./section-header";

/** Horizontal strip of the deepest Discounts, led by the percentage. */
export function DiscountStrip({ title, subtitle, items }: { title: string; subtitle?: string; items: CatalogItem[] }) {
  const { openProduct } = useSheets();
  return (
    <section>
      <SectionHeader title={title} subtitle={subtitle} />
      <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {items.map(({ product, variant }) => (
          <article
            key={variant.id}
            className="group flex w-[80%] shrink-0 snap-start items-center gap-3 rounded-2xl border border-deal/15 bg-surface p-3 shadow-card sm:w-[380px]"
          >
            <button type="button" onClick={() => openProduct(product.id)} className="relative shrink-0" aria-label={`View ${product.name}`}>
              <ProductArt product={product} className="size-20 rounded-xl" emojiClassName="text-4xl" />
              <span className="absolute -left-1.5 -top-1.5 rounded-lg bg-deal px-1.5 py-0.5 text-xs font-extrabold text-white shadow">
                −{discountPercent(variant)}%
              </span>
            </button>
            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>
              <p className="text-xs text-ink-muted">{variant.label}</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-base font-extrabold text-deal-strong">{formatRupees(variant.sellingPrice)}</span>
                <span className="text-xs text-ink-subtle line-through">{formatRupees(variant.mrp)}</span>
              </div>
            </div>
            <AddControl variant={variant} size="sm" />
          </article>
        ))}
      </div>
    </section>
  );
}
