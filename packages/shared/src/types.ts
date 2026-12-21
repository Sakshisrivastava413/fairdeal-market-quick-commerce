/**
 * Domain types. Names follow GLOSSARY.md at the repo root.
 * All money values are integer paise (₹1 = 100 paise).
 */

export type Paise = number;

// ── Catalog ────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  image: string;
  /** Placeholder artwork until real photography is added. */
  emoji: string;
  /** Soft background colour for this category's cards. */
  tint: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  image: string;
  /** Placeholder artwork until real photography is added. */
  emoji: string;
  /** Extra search terms, e.g. "coke" for Coca-Cola. */
  synonyms: string[];
  /** 0–100, drives the "trending" source. */
  popularity: number;
  /** ISO date the Product joined the catalog, drives "new-arrivals". */
  addedAt: string;
}

export interface Variant {
  id: string;
  productId: string;
  /** Size label shown to shoppers, e.g. "750 ml" or "750 ml × 6". */
  label: string;
  /** Units bundled together. Greater than 1 means it is a Value Pack. */
  packSize: number;
  mrp: Paise;
  sellingPrice: Paise;
  outOfStock: boolean;
}

/** A Variant together with its Product, the unit every card and list renders. */
export interface CatalogItem {
  product: Product;
  variant: Variant;
}

// ── Shopping ───────────────────────────────────────────────────────────────

export interface CartLine {
  variantId: string;
  quantity: number;
}

export interface PriceSummary {
  /** Σ MRP × quantity */
  mrpTotal: Paise;
  /** Σ (MRP − Selling Price) × quantity */
  discount: Paise;
  /** mrpTotal − discount */
  itemTotal: Paise;
  coupon: AppliedCoupon | null;
  deliveryFee: Paise;
  total: Paise;
  /** How much more to add for free delivery; 0 when already free or the Cart is empty. */
  freeDeliveryShortfall: Paise;
  /** discount + coupon amount */
  totalSavings: Paise;
}

export interface AppliedCoupon {
  code: string;
  description: string;
  amount: Paise;
}

/** A line of a placed Order. Prices are fixed at the moment of placement. */
export interface OrderLine {
  variantId: string;
  quantity: number;
  mrp: Paise;
  sellingPrice: Paise;
}

export interface Order {
  id: string;
  userId: string;
  placedAt: string;
  status: "placed";
  lines: OrderLine[];
  summary: PriceSummary;
}

// ── Shoppers ───────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  avatar: string;
  address: string;
}

export type Persona = "new" | "regular" | "dealSeeker";

export interface PersonaResult {
  persona: Persona;
  totalOrders: number;
  discountedOrders: number;
  /** Human-readable reason shown on the Profile screen. */
  reason: string;
}

// ── Homepage ───────────────────────────────────────────────────────────────

export type SectionSource =
  | "trending"
  | "new-arrivals"
  | "buy-again"
  | "recommended"
  | "discounted"
  | "value-packs";

export type CardStyle = "large" | "compact" | "price-led";

export type Accent = "brand" | "calm" | "deal";

export type SectionConfig =
  | { id: string; type: "banner"; banner: "welcome-coupon" | "sale-countdown" }
  | { id: string; type: "categories"; title: string }
  | { id: string; type: "promos"; title?: string; promoIds: string[] }
  | {
      id: string;
      type: "carousel" | "grid" | "discount-strip";
      title: string;
      subtitle?: string;
      source: SectionSource;
      limit: number;
    };

export interface Promo {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  /** Category the call to action opens. */
  categoryId: string;
  /** Public path to a free-licence photo (credits in apps/web/public/images/promos/CREDITS.md). */
  image?: string;
  /** Placeholder artwork, shown when no photo is set. */
  emoji: string;
  theme: { from: string; to: string; ink: string };
}

export interface PersonaLayoutConfig {
  /** "{name}" is replaced with the User's first name. */
  greeting: string;
  accent: Accent;
  cardStyle: CardStyle;
  assistantSuggestions: string[];
  sections: SectionConfig[];
}

export type HomeSection =
  | { id: string; type: "banner"; banner: "welcome-coupon" | "sale-countdown" }
  | { id: string; type: "categories"; title: string; categories: Category[] }
  | { id: string; type: "promos"; title?: string; promos: Promo[] }
  | {
      id: string;
      type: "carousel" | "grid" | "discount-strip";
      title: string;
      subtitle?: string;
      items: CatalogItem[];
    };

export interface HomeLayout {
  persona: PersonaResult;
  greeting: string;
  accent: Accent;
  cardStyle: CardStyle;
  assistantSuggestions: string[];
  sections: HomeSection[];
}
