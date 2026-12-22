import { formatRupees, resolveLines, type Order } from "@fairdeal/shared";
import { ProductArt } from "@/components/commerce/product-art";

/** One line per item in an order: name, variant × quantity, and line total. Used on the profile and the confirmation page. */
export function OrderLines({ lines, thumbnails = false }: { lines: Order["lines"]; thumbnails?: boolean }) {
  return (
    <ul className="space-y-3">
      {resolveLines(lines).map(({ line, item }) => (
          <li key={line.variantId} className="flex items-center gap-3">
            {thumbnails && <ProductArt product={item.product} className="size-12 shrink-0 rounded-lg" emojiClassName="text-2xl" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{item.product.name}</p>
              <p className="text-xs text-ink-muted">
                {item.variant.label} × {line.quantity}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums">{formatRupees(line.sellingPrice * line.quantity)}</span>
          </li>
      ))}
    </ul>
  );
}
