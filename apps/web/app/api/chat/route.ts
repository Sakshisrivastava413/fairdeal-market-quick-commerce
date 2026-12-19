import Anthropic from "@anthropic-ai/sdk";
import {
  buildTurnContext,
  findConfirmableFingerprint,
  getSeedOrders,
  getUser,
  newestFirst,
  resolvePersona,
  runDemoTurn,
  type CartLine,
  type ChatRequest,
  type ChatResponse,
  type Order,
  type ToolContext,
} from "@fairdeal/shared";
import { runLiveTurn } from "@/lib/assistant/live";

/**
 * POST /api/chat: one shopper turn (ADR-0005). The only server code in the app;
 * the model key never leaves the server. Web and mobile both call this.
 *
 * ASSISTANT_MODE: "live" uses Claude, "demo" uses the rule-based assistant.
 * Unset: live when ANTHROPIC_API_KEY is set, demo otherwise.
 */
const MODE: "live" | "demo" =
  process.env.ASSISTANT_MODE === "live" || process.env.ASSISTANT_MODE === "demo"
    ? process.env.ASSISTANT_MODE
    : process.env.ANTHROPIC_API_KEY
      ? "live"
      : "demo";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

const isCartLine = (l: unknown): l is CartLine =>
  !!l && typeof (l as CartLine).variantId === "string" && Number.isInteger((l as CartLine).quantity);

function parseRequest(body: unknown): ChatRequest | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Partial<ChatRequest>;
  if (typeof b.userId !== "string" || typeof b.message !== "string") return null;
  const message = b.message.trim();
  if (!message || message.length > 2000) return null;
  return {
    userId: b.userId,
    message,
    transcript: Array.isArray(b.transcript) ? b.transcript : [],
    cart: Array.isArray(b.cart) ? b.cart.filter(isCartLine) : [],
    placedOrders: Array.isArray(b.placedOrders) ? (b.placedOrders as Order[]) : [],
  };
}

export async function POST(request: Request) {
  const req = parseRequest(await request.json().catch(() => null));
  const user = req && getUser(req.userId);
  if (!req || !user) return Response.json({ error: "Invalid request" }, { status: 400, headers: CORS });

  const orderHistory = [...req.placedOrders.filter((o) => o.userId === user.id), ...getSeedOrders(user.id)].sort(newestFirst);
  const ctx: ToolContext = {
    userId: user.id,
    persona: resolvePersona(orderHistory).persona,
    orderHistory,
    cart: req.cart.map((l) => ({ ...l })),
    // Only a summary shown before this message can be confirmed by it.
    confirmableFingerprint: findConfirmableFingerprint(req.transcript),
    actions: [],
    parts: [],
    generateOrderId: () => `FD-${Date.now().toString(36).toUpperCase()}`,
  };

  try {
    if (MODE === "demo") {
      const turn = runDemoTurn(req.message, req.transcript, ctx);
      return respond({ transcript: [...req.transcript, ...turn.entries], text: turn.text, parts: ctx.parts, actions: ctx.actions, mode: "demo" });
    }

    const transcript = [
      ...(req.transcript as Anthropic.Beta.Messages.BetaMessageParam[]),
      { role: "user", content: req.message },
      { role: "system", content: buildTurnContext(user, ctx) },
    ] as Anthropic.Beta.Messages.BetaMessageParam[];
    const turn = await runLiveTurn(transcript, ctx);
    return respond({ transcript: turn.transcript, text: turn.text, parts: ctx.parts, actions: ctx.actions, mode: "live" });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: "The assistant's API key is invalid." }, { status: 502, headers: CORS });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "The assistant is busy. Please try again in a moment." }, { status: 503, headers: CORS });
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Claude API error", error.status, error.message);
      return Response.json({ error: "The assistant couldn't respond. Please try again." }, { status: 502, headers: CORS });
    }
    console.error("Chat route error", error);
    return Response.json({ error: "Something went wrong." }, { status: 500, headers: CORS });
  }
}

const respond = (body: ChatResponse) => Response.json(body, { headers: CORS });
