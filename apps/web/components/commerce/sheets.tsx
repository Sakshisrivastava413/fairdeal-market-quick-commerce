"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  discountPercent,
  getCategory,
  getProduct,
  getProducts,
  getVariantsOf,
  hasDiscount,
  primaryVariant,
} from "@fairdeal/shared";
import { AddControl } from "./add-control";
import { PriceTag } from "./price-tag";
import { ProductArt } from "./product-art";
import { ProductCard } from "./product-card";

type SheetState = { kind: "product"; productId: string } | { kind: "category"; categoryId: string } | null;

interface SheetsApi {
  openProduct(productId: string): void;
  openCategory(categoryId: string): void;
  close(): void;
}

const SheetsContext = createContext<SheetsApi | null>(null);

export function useSheets(): SheetsApi {
  const api = useContext(SheetsContext);
  if (!api) throw new Error("useSheets must be used inside <SheetsProvider>");
  return api;
}

/** Hosts the product (Variant picker) and category sheets for the whole app. */
export function SheetsProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<SheetState>(null);
  const close = useCallback(() => setSheet(null), []);
  const api = useMemo<SheetsApi>(
    () => ({
      openProduct: (productId) => setSheet({ kind: "product", productId }),
      openCategory: (categoryId) => setSheet({ kind: "category", categoryId }),
      close,
    }),
    [close],
  );

  return (
    <SheetsContext.Provider value={api}>
      {children}
      {sheet && (
        <Sheet onClose={close} wide={sheet.kind === "category"}>
          {sheet.kind === "product" ? <ProductSheet productId={sheet.productId} /> : <CategorySheet categoryId={sheet.categoryId} />}
        </Sheet>
      )}
    </SheetsContext.Provider>
  );
}

/** Bottom sheet on small screens, centred dialog on larger ones. */
function Sheet({ children, onClose, wide }: { children: ReactNode; onClose: () => void; wide: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]" />
      <div
        className={`relative max-h-[88vh] w-full animate-rise overflow-y-auto rounded-t-3xl bg-canvas shadow-raised sm:rounded-3xl ${
          wide ? "sm:max-w-5xl" : "sm:max-w-lg"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full bg-surface shadow-card transition hover:bg-line/50"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

function ProductSheet({ productId }: { productId: string }) {
  const product = getProduct(productId);
  if (!product) return null;
  const variants = getVariantsOf(productId);
  const category = getCategory(product.categoryId);

  return (
    <div>
      <ProductArt product={product} className="aspect-[16/10] rounded-t-3xl" emojiClassName="text-8xl" />
      <div className="p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
          {product.brand} · {category?.name}
        </p>
        <h2 className="mt-1 text-xl font-bold leading-tight">{product.name}</h2>
        <p className="mt-4 text-sm font-semibold text-ink-muted">
          {variants.length > 1 ? `Choose from ${variants.length} options` : "Available option"}
        </p>
        <ul className="mt-2 space-y-2">
          {variants.map((variant) => (
            <li
              key={variant.id}
              className={`flex items-center justify-between gap-3 rounded-2xl bg-surface p-3.5 shadow-card ${variant.outOfStock ? "opacity-70" : ""}`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{variant.label}</span>
                  {variant.packSize > 1 && (
                    <span className="rounded-md bg-amber-soft px-1.5 py-0.5 text-[11px] font-bold text-amber-700">Value pack</span>
                  )}
                  {hasDiscount(variant) && !variant.outOfStock && (
                    <span className="rounded-md bg-deal-soft px-1.5 py-0.5 text-[11px] font-bold text-deal-strong">
                      {discountPercent(variant)}% off
                    </span>
                  )}
                </div>
                <PriceTag variant={variant} />
                {variant.outOfStock && <p className="text-xs font-medium text-danger">Out of stock</p>}
              </div>
              <AddControl variant={variant} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function CategorySheet({ categoryId }: { categoryId: string }) {
  const category = getCategory(categoryId);
  const items = getProducts()
    .filter((p) => p.categoryId === categoryId)
    .sort((a, b) => b.popularity - a.popularity)
    .map((product) => ({ product, variant: primaryVariant(product) }))
    .sort((a, b) => Number(a.variant.outOfStock) - Number(b.variant.outOfStock));

  return (
    <div className="p-5 sm:p-7">
      <div className="flex items-center gap-3 pr-12">
        <span className="flex size-12 items-center justify-center rounded-2xl text-3xl" style={{ background: category?.tint }}>
          {category?.emoji}
        </span>
        <div>
          <h2 className="text-xl font-bold">{category?.name}</h2>
          <p className="text-sm text-ink-muted">{items.length} products</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <ProductCard key={item.variant.id} item={item} cardStyle="large" />
        ))}
      </div>
    </div>
  );
}
