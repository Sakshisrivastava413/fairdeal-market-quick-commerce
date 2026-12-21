export type Paise = number;
export interface Category {
  id: string;
  name: string;
  emoji: string;
  tint: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  image: string;
  emoji: string;
  synonyms: string[];
  popularity: number;
  addedAt: string;
}

export interface Variant {
  id: string;
  productId: string;
  label: string;
  packSize: number;
  mrp: Paise;
  sellingPrice: Paise;
  outOfStock: boolean;
}

export interface CatalogItem {
  product: Product;
  variant: Variant;
}

export interface CartLine {
  variantId: string;
  quantity: number;
}

export interface PriceSummary {
  mrpTotal: Paise;
  discount: Paise;
  itemTotal: Paise;
  coupon: AppliedCoupon | null;
  deliveryFee: Paise;
  total: Paise;
  freeDeliveryShortfall: Paise;
  totalSavings: Paise;
}

export interface AppliedCoupon {
  code: string;
  description: string;
  amount: Paise;
}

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
  reason: string;
}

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
  categoryId: string;
  image?: string;
  emoji: string;
  theme: { from: string; to: string; ink: string };
}

export interface PersonaLayoutConfig {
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
