import { Trash2 } from "lucide-react";
import { formatRupees, resolveLines, type CartLine } from "@fairdeal/shared";
import { AddControl } from "@/components/commerce/add-control";
import { ProductArt } from "@/components/commerce/product-art";

export function CartItems({ lines, onRemove }: { lines: CartLine[]; onRemove: (variantId: string) => void }) {
  return (
    <ul className="divide-y divide-line">
      {resolveLines(lines).map(({ line, item: { product, variant } }) => (
        <li key={line.variantId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          <ProductArt product={product} className="size-16 shrink-0 rounded-xl" emojiClassName="text-3xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{product.name}</p>
            <p className="text-xs text-ink-muted">{variant.label}</p>
            <div className="mt-1 flex items-baseline gap-1.5 text-sm">
              <span className="font-bold">{formatRupees(variant.sellingPrice * line.quantity)}</span>
              {variant.sellingPrice < variant.mrp && (
                <span className="text-xs text-ink-subtle line-through">{formatRupees(variant.mrp * line.quantity)}</span>
              )}
            </div>
          </div>
          <AddControl variant={variant} size="sm" />
          <button
            type="button"
            onClick={() => onRemove(line.variantId)}
            aria-label={`Remove ${product.name}`}
            className="hidden size-8 items-center justify-center rounded-lg text-ink-subtle transition hover:bg-danger/10 hover:text-danger sm:flex"
          >
            <Trash2 className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
