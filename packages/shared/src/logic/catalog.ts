import catalogData from "../data/products.json";
import type { CatalogItem, Category, Product, Promo, Variant } from "../types";
import promoData from "../data/promos.json";

/**
 * The only module that reads the catalog JSON. Everything else goes through
 * these functions, so the data source can later become an API (ADR-0002).
 */

const categories = catalogData.categories as Category[];
const products = catalogData.products as Product[];
const variants = catalogData.variants as Variant[];

const productById = new Map(products.map((p) => [p.id, p]));
const variantById = new Map(variants.map((v) => [v.id, v]));
const variantsByProductId = new Map<string, Variant[]>();
for (const variant of variants) {
  const list = variantsByProductId.get(variant.productId) ?? [];
  list.push(variant);
  variantsByProductId.set(variant.productId, list);
}

export const getCategories = (): Category[] => categories;
export const getPromos = (): Promo[] => promoData.promos as Promo[];
export const getProducts = (): Product[] => products;
export const getAllVariants = (): Variant[] => variants;

export const getCategory = (id: string): Category | undefined =>
  categories.find((c) => c.id === id);
export const getProduct = (id: string): Product | undefined => productById.get(id);
export const getVariant = (id: string): Variant | undefined => variantById.get(id);
export const getVariantsOf = (productId: string): Variant[] =>
  variantsByProductId.get(productId) ?? [];

export function getCatalogItem(variantId: string): CatalogItem | undefined {
  const variant = variantById.get(variantId);
  const product = variant && productById.get(variant.productId);
  return variant && product ? { product, variant } : undefined;
}

export const isValuePack = (variant: Variant): boolean => variant.packSize > 1;

export const hasDiscount = (variant: Variant): boolean => variant.sellingPrice < variant.mrp;

/** Whole-number percentage, e.g. 15 for 15% off. */
export const discountPercent = (variant: Variant): number =>
  Math.round(((variant.mrp - variant.sellingPrice) / variant.mrp) * 100);

/** A Product is Out of Stock only when every one of its Variants is. */
export const isProductOutOfStock = (productId: string): boolean =>
  getVariantsOf(productId).every((v) => v.outOfStock);

/** The Variant a card shows for a Product: the first in-stock one, else the first. */
export function primaryVariant(product: Product): Variant {
  const list = getVariantsOf(product.id);
  const first = list[0];
  if (!first) throw new Error(`Product ${product.id} has no variants`);
  return list.find((v) => !v.outOfStock) ?? first;
}

/**
 * In-stock alternatives for an Out of Stock Variant: other Variants of the same
 * Product (closest price first), otherwise popular Products from the same category.
 */
export function findAlternatives(variantId: string, limit = 3): CatalogItem[] {
  const item = getCatalogItem(variantId);
  if (!item) return [];
  const { product, variant } = item;

  const siblings = getVariantsOf(product.id)
    .filter((v) => v.id !== variant.id && !v.outOfStock)
    .sort(
      (a, b) =>
        Math.abs(a.sellingPrice - variant.sellingPrice) -
        Math.abs(b.sellingPrice - variant.sellingPrice),
    )
    .map((v) => ({ product, variant: v }));
  if (siblings.length > 0) return siblings.slice(0, limit);

  return products
    .filter(
      (p) => p.categoryId === product.categoryId && p.id !== product.id && !isProductOutOfStock(p.id),
    )
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, limit)
    .map((p) => ({ product: p, variant: primaryVariant(p) }));
}

/** Exact Discount ratio (0–1) for ranking. Use discountPercent for display. */
export const discountRatio = (variant: Variant): number =>
  (variant.mrp - variant.sellingPrice) / variant.mrp;
