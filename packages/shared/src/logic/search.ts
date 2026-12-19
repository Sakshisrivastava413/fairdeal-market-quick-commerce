import type { CatalogItem, Product, Variant } from "../types";
import { discountRatio, getCategory, getProducts, getVariantsOf } from "./catalog";

export interface SearchResult {
  product: Product;
  /** All Variants, in-stock first. Out of Stock ones are kept so the Assistant can explain. */
  variants: Variant[];
  score: number;
}

export interface SearchOptions {
  categoryId?: string;
  /** "discount" puts Products with bigger Discounts first among matches (used for Deal Seekers). */
  rank?: "relevance" | "discount";
  limit?: number;
}

const STOP_WORDS = new Set([
  "i", "want", "to", "order", "buy", "get", "me", "some", "a", "an", "the", "of", "for",
  "please", "add", "show", "need", "and", "with", "any", "do", "you", "have",
]);

const normalize = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ");

const words = (text: string) => normalize(text).split(/\s+/).filter(Boolean);

const singular = (word: string) => (word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word);

/**
 * Keyword search over the catalog. Matches name, brand, synonyms and category.
 * Whole-phrase matches (e.g. "soft drink") score highest, then exact words, then prefixes.
 */
export function searchProducts(query: string, options: SearchOptions = {}): SearchResult[] {
  const { categoryId, rank = "relevance", limit = 8 } = options;
  const normalizedQuery = ` ${words(query).join(" ")} `;
  const tokens = words(query).filter((w) => !STOP_WORDS.has(w)).map(singular);
  if (tokens.length === 0 && !categoryId) return [];

  const results: SearchResult[] = [];
  for (const product of getProducts()) {
    if (categoryId && product.categoryId !== categoryId) continue;

    const phrases = [product.name, product.brand, ...product.synonyms].map((p) => words(p).join(" "));
    const vocabulary = new Set(phrases.flatMap(words).map(singular));
    // Category words count for less, so "eggs" ranks eggs above milk in "Dairy, Bread & Eggs".
    const categoryWords = new Set(words(getCategory(product.categoryId)?.name ?? "").map(singular));

    let score = 0;
    for (const phrase of phrases) {
      if (phrase.includes(" ") && normalizedQuery.includes(` ${phrase} `)) score += 6;
    }
    for (const token of tokens) {
      if (vocabulary.has(token)) score += 4;
      else if (categoryWords.has(token)) score += 1;
      else if (token.length >= 3 && [...vocabulary].some((w) => w.startsWith(token))) score += 2;
    }
    if (tokens.length === 0) score = 1; // category browse with no keywords
    if (score === 0) continue;

    const variants = [...getVariantsOf(product.id)].sort(
      (a, b) => Number(a.outOfStock) - Number(b.outOfStock),
    );
    results.push({ product, variants, score });
  }

  const bestDiscount = (r: SearchResult) => Math.max(...r.variants.map(discountRatio));
  results.sort((a, b) =>
    rank === "discount"
      ? b.score - a.score || bestDiscount(b) - bestDiscount(a) || b.product.popularity - a.product.popularity
      : b.score - a.score || b.product.popularity - a.product.popularity,
  );
  return results.slice(0, limit);
}

/** Flattens results into cards, one per Variant. */
export const toCatalogItems = (results: SearchResult[]): CatalogItem[] =>
  results.flatMap((r) => r.variants.map((variant) => ({ product: r.product, variant })));
