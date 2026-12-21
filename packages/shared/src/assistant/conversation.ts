import { getCatalogItem } from "../logic/catalog";
import { formatRupees } from "../logic/money";
import { priceCart } from "../logic/pricing";
import { searchProducts } from "../logic/search";
import { DELIVERY_ETA_MINUTES } from "../logic/rules";
import { cartFingerprint, isConfirmedByCardNote } from "./protocol";
import { executeTool, variantsOfProductOf, type ToolContext, type ToolResult } from "./tools";

/**
 * Transcript helpers and the rule-based demo assistant. The transcript uses the
 * Messages API shape (user / assistant / tool_use / tool_result blocks) in both
 * modes, so the confirmation guard reads it the same way.
 */

interface Block {
  type?: string;
  content?: unknown;
  id?: string;
  name?: string;
}
interface Entry {
  role?: string;
  content?: unknown;
}

const blocksOf = (entry: Entry): Block[] => (Array.isArray(entry.content) ? (entry.content as Block[]) : []);

function parseJson(text: unknown): Record<string, unknown> | null {
  if (typeof text !== "string") return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * The cart fingerprint of the last Order Summary in the transcript that has not
 * been used yet. Placing an Order uses it up, so a later identical Cart needs a
 * fresh summary. The transcript comes from the client, so this guards against
 * the model confirming on its own, not against a tampering client (which applies
 * cart changes itself anyway).
 */
export function findConfirmableFingerprint(transcript: unknown[]): string | null {
  let fingerprint: string | null = null;
  for (const entry of transcript as Entry[]) {
    if (isConfirmedByCardNote(entry.content)) fingerprint = null;
    for (const block of blocksOf(entry)) {
      if (block.type !== "tool_result") continue;
      const data = parseJson(block.content);
      if (data?.kind === "order_summary" && typeof data.cart_fingerprint === "string") fingerprint = data.cart_fingerprint;
      if (data?.placed === true) fingerprint = null;
    }
  }
  return fingerprint;
}

/** Variant ids from the most recent search or usual-items result, for follow-ups like "add two 750 ml". */
function lastShownVariantIds(transcript: unknown[]): string[] {
  for (const entry of [...(transcript as Entry[])].reverse()) {
    for (const block of [...blocksOf(entry)].reverse()) {
      if (block.type !== "tool_result") continue;
      const data = parseJson(block.content);
      const list = (data?.results ?? data?.items) as unknown;
      if (Array.isArray(list)) {
        return list.flatMap((r: { variant_id?: string; variants?: { variant_id: string }[] }) =>
          r.variants ? r.variants.map((v) => v.variant_id) : r.variant_id ? [r.variant_id] : [],
        );
      }
    }
  }
  return [];
}

// ── Demo assistant ─────────────────────────────────────────────────────────

const NUMBER_WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const SIZE_PATTERN = /(\d+(?:\.\d+)?)\s?(ml|l|ltr|litre|liter|g|gm|kg|pcs)\b/i;
const FILLER = /\b(i|want|would|like|to|order|add|get|buy|need|please|some|me|the|of|bottles?|packs?|packets?|units?|x|and|into|in|my|cart|can|you|could)\b/gi;

const normalizeSize = (label: string) =>
  label.toLowerCase().replace(/\s+/g, "").replace("ltr", "l").replace(/litre|liter/, "l").replace("gm", "g");

export interface DemoTurn {
  text: string;
  /** Messages API-shaped entries to append to the transcript for this turn. */
  entries: unknown[];
}

/**
 * Handles one shopper message without a model, by matching a few intents and
 * calling the same tools the model would. Covers the brief's demo journey.
 */
export function runDemoTurn(message: string, transcript: unknown[], ctx: ToolContext): DemoTurn {
  const entries: unknown[] = [{ role: "user", content: message }];
  let callCount = 0;
  const call = (name: string, input: Record<string, unknown> = {}): ToolResult & { data: Record<string, unknown> } => {
    const id = `demo_${transcript.length}_${callCount++}`;
    const result = executeTool(name, input, ctx);
    entries.push({ role: "assistant", content: [{ type: "tool_use", id, name, input }] });
    entries.push({ role: "user", content: [{ type: "tool_result", tool_use_id: id, content: result.content, is_error: result.isError }] });
    return { ...result, data: parseJson(result.content) ?? {} };
  };
  const reply = (text: string): DemoTurn => {
    entries.push({ role: "assistant", content: [{ type: "text", text }] });
    return { text, entries };
  };

  const text = message.trim().toLowerCase();
  const saysYes = /\b(yes|yep|yeah|sure|ok|okay)\b/.test(text);
  // "Yes" answers "Would you like to confirm?" when a summary of this exact Cart is waiting.
  const summaryWaiting = ctx.confirmableFingerprint !== null && ctx.confirmableFingerprint === cartFingerprint(ctx.cart);

  if (/\b(confirm|place (the |my )?order)\b/.test(text) || (saysYes && summaryWaiting)) {
    const r = call("confirm_order");
    return reply(r.isError ? String(r.data.error) : `Your order ${r.data.order_id} has been placed successfully! It's arriving in ${DELIVERY_ETA_MINUTES} minutes.`);
  }

  if ((saysYes || /\b(checkout|check out|proceed|that'?s all)\b/.test(text)) && ctx.cart.length > 0) {
    const r = call("show_order_summary");
    return reply(r.isError ? String(r.data.error) : `Here's your order summary. The total is ${r.data.total}. Would you like to confirm your order?`);
  }

  if (/\b(usual|usuals|reorder|buy again)\b/.test(text)) {
    const r = call("get_usual_items");
    const items = (r.data.items as { variant_id: string; product: string; size: string; out_of_stock: boolean }[]) ?? [];
    if (items.length === 0) return reply("You haven't ordered with us yet, so there are no usuals. Want me to show what's popular?");
    const picks = items.slice(0, 5);
    const skipped = picks.filter((i) => i.out_of_stock);
    for (const item of picks.filter((i) => !i.out_of_stock)) call("add_to_cart", { variant_id: item.variant_id, quantity: 1 });
    const added = picks.length - skipped.length;
    let answer = `I've added ${added} of your usual items to your cart.`;
    if (skipped[0]) answer += ` ${skipped[0].product} ${skipped[0].size} is out of stock right now, so I skipped it.`;
    return reply(`${answer} Would you like to checkout?`);
  }

  if (/\b(remove|delete)\b/.test(text)) {
    const query = text.replace(/\b(remove|delete|from|my|the|cart)\b/g, " ").trim();
    const match = ctx.cart.find((l) => {
      const item = getCatalogItem(l.variantId);
      return item && searchProducts(query).some((r) => r.product.id === item.product.id);
    });
    if (!match) return reply("I couldn't find that in your cart.");
    call("update_cart_item", { variant_id: match.variantId, quantity: 0 });
    return reply("Done, I've removed it from your cart.");
  }

  if (/\b(cart|basket)\b/.test(text) && !/\b(add|put)\b/.test(text)) {
    const r = call("view_cart");
    return reply(ctx.cart.length === 0 ? "Your cart is empty." : `Here's your cart. The total is ${r.data.total}.`);
  }

  // Product requests: "I want to order Coke", "add two 750 ml bottles", "add 3 maggi"
  const quantityToken = text.match(/\b(\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten)\b(?!\s?(ml|l|g|kg|pcs)\b)/);
  const quantity = quantityToken ? Number(quantityToken[1]) || NUMBER_WORDS[quantityToken[1] ?? ""] || 1 : 1;
  const size = text.match(SIZE_PATTERN);
  const wantsAdd = /\b(add|put)\b/.test(text) || Boolean(quantityToken && size);
  const query = text.replace(SIZE_PATTERN, " ").replace(/\b\d+\b/g, " ").replace(FILLER, " ").replace(/\b(a|an|one|two|three|four|five|six|seven|eight|nine|ten)\b/g, " ").replace(/\s+/g, " ").trim();

  let candidates: string[] = [];
  if (query) {
    const results = searchProducts(query, { limit: 1 });
    const first = results[0];
    if (first) candidates = first.variants.map((v) => v.id);
  }
  // Follow-ups like "add two 750 ml" refer to the product shown last.
  if (candidates.length === 0) candidates = variantsOfProductOf(lastShownVariantIds(transcript)[0] ?? "").map((v) => v.id);

  if (candidates.length === 0) {
    const r = call("search_products", { query: query || text });
    const results = (r.data.results as unknown[]) ?? [];
    return reply(results.length ? "Here's what I found. Which one would you like?" : "I couldn't find that. Try a product name like milk, chips or Coke.");
  }

  const variants = candidates.map((id) => getCatalogItem(id)).filter((i): i is NonNullable<typeof i> => Boolean(i));
  const productName = variants[0]?.product.name ?? "that";
  const inStock = variants.filter((v) => !v.variant.outOfStock);
  const chosen = size
    ? variants.find((v) => normalizeSize(v.variant.label).startsWith(normalizeSize(size[0])) && v.variant.packSize === 1) ??
      variants.find((v) => normalizeSize(v.variant.label).startsWith(normalizeSize(size[0])))
    : wantsAdd && inStock.length === 1
      ? inStock[0]
      : undefined;

  if (!chosen) {
    if (size) {
      call("search_products", { query: productName });
      return reply(`I couldn't find ${size[0]} for ${productName}. Here are the sizes available.`);
    }
    call("search_products", { query: productName });
    const oos = variants.filter((v) => v.variant.outOfStock).map((v) => v.variant.label);
    return reply(
      `Here are the available ${productName} options. Which one would you like?${oos.length ? ` (${oos.join(", ")} is out of stock right now.)` : ""}`,
    );
  }

  const r = call("add_to_cart", { variant_id: chosen.variant.id, quantity });
  if (r.isError) {
    const alternatives = (r.data.alternatives as { product: string; size: string; price: string }[]) ?? [];
    const alt = alternatives[0];
    return reply(
      `Sorry, ${chosen.product.name} ${chosen.variant.label} is out of stock.${alt ? ` ${alt.product} ${alt.size} is available for ${alt.price}. Want that instead?` : ""}`,
    );
  }
  const summary = priceCart(ctx.cart, { isFirstOrder: ctx.orderHistory.length === 0 });
  const nudge = summary.freeDeliveryShortfall > 0 ? ` Add ${formatRupees(summary.freeDeliveryShortfall)} more for free delivery.` : "";
  return reply(`I've added ${quantity} × ${chosen.product.name} ${chosen.variant.label} to your cart.${nudge} Would you like to checkout?`);
}
