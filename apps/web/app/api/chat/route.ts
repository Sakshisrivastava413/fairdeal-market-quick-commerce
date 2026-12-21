import Anthropic from "@anthropic-ai/sdk";
import {
  buildTurnContext,
  findConfirmableFingerprint,
  getSeedOrders,
  getUser,
  newestFirst,
  newOrderId,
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

/**
 * Browsers may call this route only from origins in ALLOWED_ORIGINS (comma-separated,
 * e.g. the Expo web dev server). Native apps send no Origin header and are unaffected.
 */
const ALLOWED_ORIGINS = new Set((process.env.ALLOWED_ORIGINS ?? "").split(",").map((o) => o.trim()).filter(Boolean));

function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("origin");
  const headers: Record<string, string> = { Vary: "Origin", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
  if (origin && ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

/**
 * Best-effort per-IP limit: 20 turns a minute per instance. Serverless instances do
 * not share memory, so the host's rate limit (e.g. the Vercel firewall) is the real control.
 */
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
const hits = new Map<string, { count: number; windowStart: number }>();

function overRateLimit(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    hits.set(ip, { count: 1, windowStart: now });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX;
}

export function OPTIONS(request: Request) {
  return new Response(null, { status: 204, headers: corsHeaders(request) });
}

/**
 * Request limits. The route is public and live mode spends model tokens, so the
 * transcript a client sends back is bounded and must look like Messages API turns.
 */
const MAX_BODY_CHARS = 256_000;
const MAX_TRANSCRIPT_ENTRIES = 150;
const MAX_MESSAGE_CHARS = 2_000;
const ROLES = new Set(["user", "assistant", "system"]);

const isCartLine = (l: unknown): l is CartLine =>
  !!l && typeof (l as CartLine).variantId === "string" && Number.isInteger((l as CartLine).quantity);
const isOrder = (o: unknown): o is Order =>
  !!o && typeof (o as Order).placedAt === "string" && Array.isArray((o as Order).lines) && (o as Order).lines.every(isCartLine);
const isEntry = (e: unknown) => !!e && ROLES.has((e as { role?: string }).role ?? "");

function parseRequest(raw: string): ChatRequest | null {
  if (raw.length > MAX_BODY_CHARS) return null;
  let b: Partial<ChatRequest>;
  try {
    b = JSON.parse(raw) as Partial<ChatRequest>;
  } catch {
    return null;
  }
  if (typeof b.userId !== "string" || typeof b.message !== "string") return null;
  const message = b.message.trim();
  const transcript = Array.isArray(b.transcript) ? b.transcript : [];
  if (!message || message.length > MAX_MESSAGE_CHARS) return null;
  if (transcript.length > MAX_TRANSCRIPT_ENTRIES || !transcript.every(isEntry)) return null;
  return {
    userId: b.userId,
    message,
    transcript,
    cart: Array.isArray(b.cart) ? b.cart.filter(isCartLine) : [],
    placedOrders: Array.isArray(b.placedOrders) ? b.placedOrders.filter(isOrder) : [],
  };
}

export async function POST(request: Request) {
  const CORS = corsHeaders(request);
  if (overRateLimit(request)) {
    return Response.json({ error: "The assistant is busy. Please try again in a moment." }, { status: 429, headers: CORS });
  }
  const req = parseRequest(await request.text());
  const user = req && getUser(req.userId);
  if (!req || !user) {
    return Response.json({ error: "Invalid request. If the conversation is very long, start a new one." }, { status: 400, headers: CORS });
  }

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
    generateOrderId: newOrderId,
  };

  try {
    if (MODE === "demo") {
      const turn = runDemoTurn(req.message, req.transcript, ctx);
      return respond({ transcript: [...req.transcript, ...turn.entries], text: turn.text, parts: ctx.parts, actions: ctx.actions, mode: "demo" }, CORS);
    }

    const transcript = [
      ...(req.transcript as Anthropic.Beta.Messages.BetaMessageParam[]),
      { role: "user", content: req.message },
      { role: "system", content: buildTurnContext(user, ctx) },
    ] as Anthropic.Beta.Messages.BetaMessageParam[];
    const turn = await runLiveTurn(transcript, ctx);
    return respond({ transcript: turn.transcript, text: turn.text, parts: ctx.parts, actions: ctx.actions, mode: "live" }, CORS);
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

const respond = (body: ChatResponse, headers: Record<string, string>) => Response.json(body, { headers });
