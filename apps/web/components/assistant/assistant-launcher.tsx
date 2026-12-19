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
      className={`fixed right-4 z-30 flex h-14 items-center gap-2 rounded-full bg-gradient-to-br from-brand to-calm pl-4 pr-5 font-bold text-white shadow-raised transition hover:scale-105 sm:right-6 ${
        lifted ? "bottom-24 lg:bottom-6" : "bottom-6"
      }`}
    >
      <Sparkles className="size-5" />
      <span className="hidden sm:inline">Ask AI</span>
    </button>
  );
}
