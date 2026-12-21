import layoutsData from "../data/layouts.json";
import type {
  CatalogItem,
  HomeLayout,
  HomeSection,
  Order,
  Persona,
  PersonaLayoutConfig,
  SectionSource,
  User,
} from "../types";
import {
  getPromos,
  discountRatio,
  getAllVariants,
  getCatalogItem,
  getCategories,
  getProducts,
  hasDiscount,
  isValuePack,
  primaryVariant,
} from "./catalog";
import { resolvePersona } from "./persona";
import { firstName } from "./users";

const layouts = layoutsData as Record<Persona, PersonaLayoutConfig>;

export const getLayoutConfig = (persona: Persona): PersonaLayoutConfig => layouts[persona];

/**
 * Builds the personalized homepage (ADR-0003):
 * Order history → Persona → that Persona's Layout → each Section filled from its source.
 *
 * - A Variant appears in at most one Section (first Section wins).
 * - Out of Stock Variants stay visible but move to the end of their Section.
 * - Sections with no items are dropped.
 */
export function getHomeLayout(user: User, orderHistory: Order[]): HomeLayout {
  const persona = resolvePersona(orderHistory);
  const config = layouts[persona.persona];
  const shown = new Set<string>();
  const sections: HomeSection[] = [];

  for (const section of config.sections) {
    if (section.type === "banner") {
      sections.push(section);
      continue;
    }
    if (section.type === "promos") {
      const promos = getPromos().filter((p) => section.promoIds.includes(p.id));
      if (promos.length > 0) sections.push({ id: section.id, type: "promos", title: section.title, promos });
      continue;
    }
    if (section.type === "categories") {
      sections.push({ ...section, categories: getCategories() });
      continue;
    }

    const items = sources[section.source](orderHistory)
      .filter((item) => !shown.has(item.variant.id))
      .slice(0, section.limit)
      .sort((a, b) => Number(a.variant.outOfStock) - Number(b.variant.outOfStock));

    if (items.length === 0) continue;
    items.forEach((item) => shown.add(item.variant.id));
    const { source: _source, limit: _limit, ...rest } = section;
    sections.push({ ...rest, items });
  }

  return {
    persona,
    greeting: config.greeting.replace("{name}", firstName(user)),
    accent: config.accent,
    cardStyle: config.cardStyle,
    assistantSuggestions: config.assistantSuggestions,
    sections,
  };
}

// ── Section sources ────────────────────────────────────────────────────────
// Each returns candidates in ranked order. getHomeLayout handles dedupe and limits.

const byPrimaryVariant = (products: ReturnType<typeof getProducts>): CatalogItem[] =>
  products.map((product) => ({ product, variant: primaryVariant(product) }));

const variantsToItems = (variantIds: string[]): CatalogItem[] =>
  variantIds.flatMap((id) => {
    const item = getCatalogItem(id);
    return item ? [item] : [];
  });

/** Variants ranked by how many Orders contained them, then by most recent. Out of Stock ones included. */
export function buyAgain(history: Order[]): CatalogItem[] {
  const stats = new Map<string, { orders: number; lastAt: number }>();
  for (const order of history) {
    const at = Date.parse(order.placedAt);
    for (const line of order.lines) {
      const s = stats.get(line.variantId) ?? { orders: 0, lastAt: 0 };
      stats.set(line.variantId, { orders: s.orders + 1, lastAt: Math.max(s.lastAt, at) });
    }
  }
  const ranked = [...stats.entries()]
    .sort(([, a], [, b]) => b.orders - a.orders || b.lastAt - a.lastAt)
    .map(([id]) => id);
  return variantsToItems(ranked);
}

/** Popular Products the User hasn't ordered, from the categories they order most. */
function recommended(history: Order[]): CatalogItem[] {
  const orderedProductIds = new Set<string>();
  const categoryWeight = new Map<string, number>();
  for (const order of history) {
    for (const line of order.lines) {
      const item = getCatalogItem(line.variantId);
      if (!item) continue;
      orderedProductIds.add(item.product.id);
      const cat = item.product.categoryId;
      categoryWeight.set(cat, (categoryWeight.get(cat) ?? 0) + line.quantity);
    }
  }
  const candidates = getProducts()
    .filter((p) => categoryWeight.has(p.categoryId) && !orderedProductIds.has(p.id))
    .sort(
      (a, b) =>
        (categoryWeight.get(b.categoryId) ?? 0) - (categoryWeight.get(a.categoryId) ?? 0) ||
        b.popularity - a.popularity,
    );
  return byPrimaryVariant(candidates);
}

const byDiscountDesc = (a: CatalogItem, b: CatalogItem): number =>
  discountRatio(b.variant) - discountRatio(a.variant);

const sources: Record<SectionSource, (history: Order[]) => CatalogItem[]> = {
  trending: () => byPrimaryVariant([...getProducts()].sort((a, b) => b.popularity - a.popularity)),
  "new-arrivals": () =>
    byPrimaryVariant([...getProducts()].sort((a, b) => b.addedAt.localeCompare(a.addedAt))),
  "buy-again": buyAgain,
  recommended,
  discounted: () =>
    variantsToItems(getAllVariants().filter(hasDiscount).map((v) => v.id)).sort(byDiscountDesc),
  "value-packs": () =>
    variantsToItems(getAllVariants().filter(isValuePack).map((v) => v.id)).sort(byDiscountDesc),
};
