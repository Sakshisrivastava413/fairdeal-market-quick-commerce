"use client";

import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useCartCount, useHydrated } from "@/lib/hooks";
import { useChat } from "./chat-provider";

/** "Ask the assistant" pill for the header. */
export function AssistantPill() {
  const { open } = useChat();
  return (
    <button
      type="button"
      onClick={() => open()}
      className="hidden h-10 flex-1 items-center gap-2 rounded-xl border border-line bg-canvas px-3.5 text-left text-sm text-ink-subtle transition hover:border-brand md:flex lg:max-w-md"
    >
      <Sparkles className="size-4 text-brand" />
      <span className="truncate">Ask the assistant: “add milk and bread”</span>
    </button>
  );
}

/** Floating button, lifted above the cart bar on small screens. */
export function AssistantFab() {
  const hydrated = useHydrated();
  const { open, isOpen } = useChat();
  const count = useCartCount();
  const pathname = usePathname();
  if (!hydrated || isOpen) return null;
  const lifted = count > 0 && pathname !== "/checkout";
  return (
    <button
      type="button"
      onClick={() => open()}
      aria-label="Open shopping assistant"
      style={{ bottom: lifted ? "calc(6rem + env(safe-area-inset-bottom))" : "calc(1.5rem + env(safe-area-inset-bottom))" }}
      className={`fixed right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-gradient-to-br from-brand to-calm pl-4 pr-5 font-bold text-white shadow-raised ring-4 ring-canvas/80 transition hover:scale-105 sm:right-6 ${
        lifted ? "lg:!bottom-6" : ""
      }`}
    >
      <Sparkles className="size-5" />
      <span>Ask AI</span>
    </button>
  );
}
