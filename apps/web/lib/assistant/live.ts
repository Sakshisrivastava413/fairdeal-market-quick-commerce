import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { executeTool, SYSTEM_PROMPT, TOOL_DEFINITIONS, type ToolContext } from "@fairdeal/shared";

type MessageParam = Anthropic.Beta.Messages.BetaMessageParam;

const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5"; // `||`: an empty line in .env counts as unset
// Haiku has no server-side refusal fallback; Opus, Sonnet and Fable do.
const FALLBACK = MODEL.includes("haiku") ? {} : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const };
const MAX_STEPS = 8;

/** Strict schemas guarantee the model's tool inputs match; the executor still validates values. */
const TOOLS: Anthropic.Beta.Messages.BetaTool[] = TOOL_DEFINITIONS.map((tool) => ({ ...tool, strict: true }));

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

export interface LiveTurn {
  text: string;
  transcript: MessageParam[];
}

/**
 * Runs one shopper turn against Claude with a manual tool loop. The transcript is
 * append-only: every response's content (thinking and fallback blocks included) is
 * kept unchanged, as preserved thinking requires.
 */
export async function runLiveTurn(transcript: MessageParam[], ctx: ToolContext): Promise<LiveTurn> {
  const messages = [...transcript];
  const texts: string[] = [];

  for (let step = 0; step < MAX_STEPS; step++) {
    const response = await getClient().beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      // Chat is latency-sensitive and the tools carry the facts: low effort is enough.
      output_config: { effort: "low" },
      // If a safety classifier declines, the API re-runs the turn on a fallback model (where supported).
      ...FALLBACK,
      // Automatic caching: each step and turn re-reads the conversation so far from cache.
      cache_control: { type: "ephemeral" },
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
    });

    messages.push({ role: "assistant", content: response.content });
    for (const block of response.content) if (block.type === "text" && block.text.trim()) texts.push(block.text.trim());

    if (response.stop_reason === "refusal") {
      return { text: "Sorry, I can't help with that. I can help you find products, manage your cart, or check out.", transcript: messages };
    }
    if (response.stop_reason === "pause_turn") continue;
    if (response.stop_reason !== "tool_use") {
      return { text: texts.join("\n\n") || "Done. Anything else?", transcript: messages }; // end_turn, max_tokens
    }

    const results: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      const input = block.input && typeof block.input === "object" ? (block.input as Record<string, unknown>) : {};
      const result = executeTool(block.name, input, ctx);
      results.push({ type: "tool_result", tool_use_id: block.id, content: result.content, is_error: result.isError });
    }
    // All results for one assistant turn go back in a single user message.
    messages.push({ role: "user", content: results });
  }

  // Out of steps: say so rather than implying the request was finished.
  console.warn("Assistant turn hit MAX_STEPS");
  return { text: "Sorry, that took longer than expected. Please check your cart and try again.", transcript: messages };
}
