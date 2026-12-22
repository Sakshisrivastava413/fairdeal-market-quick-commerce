import { getCatalogItem } from "./catalog";
import type { CatalogItem } from "../types";

export interface ResolvedLine<L extends { variantId: string }> {
  line: L;
  item: CatalogItem;
}

/**
 * Pairs each cart or order line with its catalog item. Lines whose variant no longer
 * exists are dropped, so screens never render a line they cannot name or price.
 */
export function resolveLines<L extends { variantId: string }>(lines: readonly L[]): ResolvedLine<L>[] {
  return lines.flatMap((line) => {
    const item = getCatalogItem(line.variantId);
    return item ? [{ line, item }] : [];
  });
}
