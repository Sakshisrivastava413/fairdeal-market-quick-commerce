import type { CartLine, Order, Persona, Variant } from "../types";
import { discountPercent, findAlternatives, getCatalogItem, getVariantsOf } from "../logic/catalog";
import { buyAgain } from "../logic/home-layout";
import { formatRupees } from "../logic/money";
import { priceCart } from "../logic/pricing";
import { DELIVERY_ETA_MINUTES, MAX_LINE_QUANTITY } from "../logic/rules";
import { searchProducts } from "../logic/search";
import { cartFingerprint, type CartAction, type ChatPart } from "./protocol";

/**
 * The Assistant's tools (ADR-0006). Each runs against a working copy of the
 * User's Cart and records the CartActions the app must apply, plus the ChatParts
 * to render. Pure apart from the context object, so it is shared by the live
 * model loop and the rule-based demo assistant, and unit-tested.
 */

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, { type: string; description: string }>;
    required: string[];
    additionalProperties: false;
  };
}

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: "search_products",
    description:
      "Search the catalog by product name, brand, type or category (e.g. 'coke', 'chips', 'dairy'). Returns products with every variant: id, size label, price, MRP, discount and stock. Results are also shown to the user as cards.",
    input_schema: {
      type: "object",
      properties: { query: { type: "string", description: "What the user is looking for, in a few words." } },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_usual_items",
    description: "The variants this user orders most often, most frequent first, with stock. Use for 'reorder my usuals' or 'the usual'.",
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    name: "add_to_cart",
    description:
      "Add a quantity of one variant to the cart (adds to any quantity already there). Fails for out-of-stock variants and returns in-stock alternatives instead; never add an alternative without the user agreeing.",
    input_schema: {
      type: "object",
      properties: {
        variant_id: { type: "string", description: "Exact variant id from search_products or get_usual_items." },
        quantity: { type: "integer", description: "How many to add, at least 1." },
      },
      required: ["variant_id", "quantity"],
      additionalProperties: false,
    },
  },
  {
    name: "update_cart_item",
    description: "Set the exact quantity of a variant already in the cart (at most 20). 0 removes it.",
    input_schema: {
      type: "object",
      properties: {
        variant_id: { type: "string", description: "Exact variant id in the cart." },
        quantity: { type: "integer", description: "New quantity, 0 to remove." },
      },
      required: ["variant_id", "quantity"],
      additionalProperties: false,
    },
  },
  {
    name: "view_cart",
    description: "The current cart with line items and full pricing.",
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    name: "show_order_summary",
    description:
      "Show the user the order summary (items, discounts, coupon, delivery fee, total) with a Confirm button, when they want to check out. Then stop and wait for their answer.",
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
  {
    name: "confirm_order",
    description:
      "Place the order. Only call this when the user's latest message explicitly confirms an order summary you showed in an earlier turn. It is rejected otherwise, or if the cart changed since that summary.",
    input_schema: { type: "object", properties: {}, required: [], additionalProperties: false },
  },
];

export interface ToolContext {
  userId: string;
  persona: Persona;
  orderHistory: Order[];
  /** Working copy of the Cart; tools mutate it as the turn progresses. */
  cart: CartLine[];
  /** Fingerprint of the last Order Summary shown in an earlier turn, if any. */
  confirmableFingerprint: string | null;
  actions: CartAction[];
  parts: ChatPart[];
  generateOrderId: () => string;
}

export interface ToolResult {
  content: string;
  isError: boolean;
}

const ok = (value: unknown): ToolResult => ({ content: JSON.stringify(value), isError: false });
const fail = (message: string, extra: Record<string, unknown> = {}): ToolResult => ({
  content: JSON.stringify({ error: message, ...extra }),
  isError: true,
});

const describeVariant = (variant: Variant) => ({
  variant_id: variant.id,
  size: variant.label,
  price: formatRupees(variant.sellingPrice),
  mrp: formatRupees(variant.mrp),
  discount_percent: discountPercent(variant),
  value_pack: variant.packSize > 1,
  out_of_stock: variant.outOfStock,
});

function describeCart(ctx: ToolContext) {
  const summary = priceCart(ctx.cart, { isFirstOrder: ctx.orderHistory.length === 0 });
  return {
    lines: ctx.cart.map((line) => {
      const item = getCatalogItem(line.variantId);
      return {
        variant_id: line.variantId,
        name: item ? `${item.product.name} ${item.variant.label}` : line.variantId,
        quantity: line.quantity,
        line_total: item ? formatRupees(item.variant.sellingPrice * line.quantity) : null,
      };
    }),
    item_total_mrp: formatRupees(summary.mrpTotal),
    discounts: formatRupees(summary.discount),
    coupon: summary.coupon ? `${summary.coupon.code} (−${formatRupees(summary.coupon.amount)})` : null,
    delivery_fee: summary.deliveryFee === 0 ? "FREE" : formatRupees(summary.deliveryFee),
    add_for_free_delivery: summary.freeDeliveryShortfall > 0 ? formatRupees(summary.freeDeliveryShortfall) : null,
    total: formatRupees(summary.total),
    you_save: formatRupees(summary.totalSavings),
  };
}

function setLine(ctx: ToolContext, variantId: string, quantity: number) {
  const existing = ctx.cart.find((l) => l.variantId === variantId);
  if (quantity === 0) ctx.cart = ctx.cart.filter((l) => l.variantId !== variantId);
  else if (existing) existing.quantity = quantity;
  else ctx.cart.push({ variantId, quantity });
  ctx.actions.push({ type: "set_quantity", variantId, quantity });
  if (!ctx.parts.some((p) => p.type === "cart")) ctx.parts.push({ type: "cart" });
}

function outOfStockError(variantId: string): ToolResult {
  const alternatives = findAlternatives(variantId).map(({ product, variant }) => ({
    product: product.name,
    ...describeVariant(variant),
  }));
  return fail("This variant is out of stock. Offer the alternatives; do not add one unless the user agrees.", { alternatives });
}

const isWholeNumber = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n);

export function executeTool(name: string, input: Record<string, unknown>, ctx: ToolContext): ToolResult {
  switch (name) {
    case "search_products": {
      const query = typeof input.query === "string" ? input.query : "";
      const results = searchProducts(query, { rank: ctx.persona === "dealSeeker" ? "discount" : "relevance", limit: 5 });
      if (results.length === 0) return ok({ results: [], note: "Nothing matched. Suggest a different term." });
      const variantIds = results.slice(0, 3).flatMap((r) => r.variants.map((v) => v.id)).slice(0, 8);
      ctx.parts.push({ type: "products", variantIds });
      return ok({
        results: results.map((r) => ({ product: r.product.name, brand: r.product.brand, variants: r.variants.map(describeVariant) })),
      });
    }

    case "get_usual_items": {
      const items = buyAgain(ctx.orderHistory).slice(0, 10);
      if (items.length === 0) return ok({ items: [], note: "No order history yet." });
      ctx.parts.push({ type: "products", variantIds: items.map((i) => i.variant.id).slice(0, 8) });
      return ok({ items: items.map(({ product, variant }) => ({ product: product.name, ...describeVariant(variant) })) });
    }

    case "add_to_cart": {
      const variantId = String(input.variant_id ?? "");
      const quantity = input.quantity;
      if (!isWholeNumber(quantity) || quantity < 1) return fail("quantity must be a whole number of at least 1");
      if (quantity > MAX_LINE_QUANTITY) return fail(`At most ${MAX_LINE_QUANTITY} of one item per order. Ask the shopper to confirm a smaller quantity.`);
      const item = getCatalogItem(variantId);
      if (!item) return fail(`Unknown variant_id "${variantId}". Use an id from search results.`);
      if (item.variant.outOfStock) return outOfStockError(variantId);
      const current = ctx.cart.find((l) => l.variantId === variantId)?.quantity ?? 0;
      setLine(ctx, variantId, current + quantity);
      return ok({ added: `${quantity} × ${item.product.name} ${item.variant.label}`, cart: describeCart(ctx) });
    }

    case "update_cart_item": {
      const variantId = String(input.variant_id ?? "");
      const quantity = input.quantity;
      if (!isWholeNumber(quantity) || quantity < 0) return fail("quantity must be a whole number, 0 or more");
      if (quantity > MAX_LINE_QUANTITY) return fail(`At most ${MAX_LINE_QUANTITY} of one item per order.`);
      const item = getCatalogItem(variantId);
      if (!item) return fail(`Unknown variant_id "${variantId}".`);
      const inCart = ctx.cart.some((l) => l.variantId === variantId);
      if (quantity > 0 && item.variant.outOfStock) return outOfStockError(variantId);
      if (!inCart && quantity === 0) return ok({ note: "That item was not in the cart.", cart: describeCart(ctx) });
      setLine(ctx, variantId, quantity);
      return ok({ updated: `${item.product.name} ${item.variant.label} → ${quantity}`, cart: describeCart(ctx) });
    }

    case "view_cart": {
      if (!ctx.parts.some((p) => p.type === "cart")) ctx.parts.push({ type: "cart" });
      return ok(describeCart(ctx));
    }

    case "show_order_summary": {
      if (ctx.cart.length === 0) return fail("The cart is empty. Help the user add items first.");
      const fingerprint = cartFingerprint(ctx.cart);
      ctx.parts.push({ type: "order_summary", cartFingerprint: fingerprint });
      return ok({ kind: "order_summary", cart_fingerprint: fingerprint, ...describeCart(ctx), next: "Ask the user to confirm. Do not place the order in this turn." });
    }

    case "confirm_order": {
      if (ctx.cart.length === 0) return fail("The cart is empty.");
      if (!ctx.confirmableFingerprint) {
        return fail("No order summary has been shown yet. Call show_order_summary and wait for the user to confirm.");
      }
      if (ctx.confirmableFingerprint !== cartFingerprint(ctx.cart)) {
        return fail("The cart changed since the last order summary. Call show_order_summary again and wait for confirmation.");
      }
      const orderId = ctx.generateOrderId();
      ctx.actions.push({ type: "place_order", orderId, cartFingerprint: ctx.confirmableFingerprint });
      ctx.parts.push({ type: "order_placed", orderId });
      return ok({ placed: true, order_id: orderId, eta: `Arriving in ${DELIVERY_ETA_MINUTES} minutes` });
    }

    default:
      return fail(`Unknown tool "${name}".`);
  }
}

/** Variants of the same Product, used by the demo assistant to resolve "750 ml". */
export const variantsOfProductOf = (variantId: string): Variant[] => {
  const item = getCatalogItem(variantId);
  return item ? getVariantsOf(item.product.id) : [];
};
