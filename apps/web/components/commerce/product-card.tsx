"use client";

import { ChevronDown } from "lucide-react";
import { discountPercent, formatRupees, getVariantsOf, hasDiscount, type CardStyle, type CatalogItem } from "@fairdeal/shared";
import { AddControl } from "./add-control";
import { PriceTag } from "./price-tag";
import { ProductArt } from "./product-art";
import { useSheets } from "./sheets";

/**
 * One card, three presentations chosen by the Persona's Layout:
 * large (image-led discovery), compact (fast reordering), price-led (savings first).
 */
export function ProductCard({ item, cardStyle }: { item: CatalogItem; cardStyle: CardStyle }) {
  const { product, variant } = item;
  const { openProduct } = useSheets();
  const optionCount = getVariantsOf(product.id).length;
  const discounted = hasDiscount(variant);
  const open = () => openProduct(product.id);

  const optionsLink =
    optionCount > 1 ? (
      <button
        type="button"
        onClick={open}
        className="inline-flex items-center gap-0.5 text-xs font-medium text-ink-muted hover:text-ink"
      >
        {variant.label} <ChevronDown className="size-3" />
      <span className="sr-only">, {optionCount} options</span>
      </button>
    ) : (
      <span className="text-xs text-ink-muted">{variant.label}</span>
    );

  if (cardStyle === "compact") {
    return (
      <article className="group flex h-full flex-col rounded-2xl bg-surface p-2.5 shadow-card transition hover:-translate-y-0.5">
        <button type="button" onClick={open} className="block" aria-label={`View ${product.name}`}>
          <ProductArt product={product} outOfStock={variant.outOfStock} className="aspect-[4/3] rounded-xl" emojiClassName="text-4xl" />
        </button>
        <h3 className="mt-2 line-clamp-2 min-h-[2.5em] text-[13px] font-semibold leading-tight">{product.name}</h3>
        {optionsLink}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-sm font-bold">{formatRupees(variant.sellingPrice)}</span>
          <AddControl variant={variant} size="sm" />
        </div>
      </article>
    );
  }

  if (cardStyle === "price-led") {
    return (
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-card transition hover:-translate-y-0.5">
        {discounted && !variant.outOfStock && (
          <span className="absolute left-0 top-3 z-10 rounded-r-full bg-deal px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white shadow">
            {discountPercent(variant)}% off
          </span>
        )}
        <button type="button" onClick={open} aria-label={`View ${product.name}`}>
          <ProductArt product={product} outOfStock={variant.outOfStock} className="aspect-square" />
        </button>
        <div className="flex flex-1 flex-col p-3">
          {discounted && (
            <span className="mb-1 inline-flex w-fit rounded-md bg-deal-soft px-1.5 py-0.5 text-[11px] font-bold text-deal-strong">
              Save {formatRupees(variant.mrp - variant.sellingPrice)}
            </span>
          )}
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>
          {optionsLink}
          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <PriceTag variant={variant} emphasis={discounted} />
            <AddControl variant={variant} size="sm" />
          </div>
        </div>
        {variant.outOfStock && <OutOfStockRibbon />}
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-card transition hover:-translate-y-0.5">
      <button type="button" onClick={open} aria-label={`View ${product.name}`}>
        <ProductArt product={product} outOfStock={variant.outOfStock} className="aspect-square" emojiClassName="text-6xl" />
      </button>
      <div className="flex flex-1 flex-col p-3.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">{product.brand}</span>
        <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug">{product.name}</h3>
        {optionsLink}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <PriceTag variant={variant} />
          <AddControl variant={variant} />
        </div>
      </div>
      {variant.outOfStock && <OutOfStockRibbon />}
    </article>
  );
}

function OutOfStockRibbon() {
  return (
    <span className="absolute right-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
      Out of stock
    </span>
  );
}
