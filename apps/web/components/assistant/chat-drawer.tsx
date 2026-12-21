"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp, Sparkles, X } from "lucide-react";
import { useHomeLayout, useHydrated } from "@/lib/hooks";
import { ChatPartView } from "./chat-parts";
import type { ChatMessage } from "@fairdeal/shared";
import { useChat } from "./chat-provider";

export function ChatDrawer() {
  const hydrated = useHydrated();
  const { isOpen } = useChat();
  if (!hydrated || !isOpen) return null;
  return <Drawer />;
}

function Drawer() {
  const { close, conversation, send } = useChat();
  const layout = useHomeLayout();
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const aside = useRef<HTMLElement>(null);
  const lastAssistantIndex = conversation.messages.map((m) => m.role).lastIndexOf("assistant");
  const pathname = usePathname();
  const startPath = useRef(pathname);

  // Any link from the assistant that changes the page also closes the chat.
  useEffect(() => {
    if (pathname !== startPath.current) close();
  }, [pathname, close]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [conversation.messages.length, conversation.pending]);

  useEffect(() => {
    input.current?.focus();
    const dialog = aside.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // Keep Tab inside the dialog while it is open (it is modal).
      if (e.key === "Tab" && dialog) {
        const focusable = [...dialog.querySelectorAll<HTMLElement>("button, textarea, a[href]")].filter((el) => !el.hasAttribute("disabled"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  const submit = () => {
    if (!draft.trim() || conversation.pending) return;
    void send(draft);
    setDraft("");
  };

  return (
    <div className="fixed inset-0 z-[45] flex justify-end sm:inset-y-0 sm:left-auto sm:right-0">
      <button type="button" aria-label="Close assistant" onClick={close} className="fixed inset-0 hidden animate-fade bg-ink/20 sm:block lg:hidden" />
      <aside
        ref={aside}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping assistant"
        onClickCapture={(e) => {
          // A plain click on a link inside the chat (checkout, view orders) closes it, even to the current page.
          // Ctrl/Cmd/Shift-clicks open a new tab or window and keep the chat open.
          const link = (e.target as HTMLElement).closest("a");
          if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) close();
        }}
        className="relative flex h-full w-full animate-rise flex-col bg-canvas shadow-raised sm:w-[420px] sm:border-l sm:border-line"
      >
        <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-calm text-white">
            <Sparkles className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold leading-tight">Fairdeal Assistant</p>
            <p className="text-xs text-ink-muted">
              {conversation.mode === "demo" ? "Demo mode: rule-based, no API key set" : "Search, add to cart and check out by chat"}
            </p>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="flex size-9 items-center justify-center rounded-full hover:bg-line/60">
            <X className="size-5" />
          </button>
        </header>

        <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
          {conversation.messages.length === 0 && (
            <div className="animate-fade">
              <p className="text-lg font-bold">{layout.greeting.split(",")[0]}! What can I get you?</p>
              <p className="mt-1 text-sm text-ink-muted">Ask in your own words. I can find products, fill your cart and place the order.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {layout.assistantSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    className="rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-medium transition hover:border-brand hover:text-brand"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {conversation.messages.map((m, i) => (
            <Message key={m.id} message={m} latest={i === lastAssistantIndex} />
          ))}
          {conversation.pending && <TypingIndicator />}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="border-t border-line bg-surface p-3"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-canvas p-1.5 focus-within:border-brand">
            <textarea
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={1}
              placeholder="Try “I want to order Coke”"
              aria-label="Message the assistant"
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-ink-subtle"
            />
            <button
              type="submit"
              disabled={!draft.trim() || conversation.pending}
              aria-label="Send"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition hover:bg-brand-strong disabled:bg-line disabled:text-ink-subtle"
            >
              <ArrowUp className="size-5" strokeWidth={2.5} />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function Message({ message, latest }: { message: ChatMessage; latest: boolean }) {
  if (message.role === "user") {
    return (
      <div className="flex animate-fade justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-sm text-white">{message.text}</p>
      </div>
    );
  }
  return (
    <div className="animate-fade space-y-2.5">
      <div
        className={`max-w-[92%] space-y-2 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm shadow-card ${
          message.error ? "bg-danger/10 text-danger" : "bg-surface"
        }`}
      >
        {message.text.split(/\n{2,}/).map((p, i) => (
          <p key={i} className="whitespace-pre-wrap">
            {p}
          </p>
        ))}
      </div>
      {message.parts?.map((part, i) => <ChatPartView key={i} part={part} latest={latest} />)}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-surface px-4 py-3 shadow-card" aria-label="Assistant is typing">
      {[0, 150, 300].map((d) => (
        <span key={d} className="size-2 animate-bounce rounded-full bg-ink-subtle" style={{ animationDelay: `${d}ms` }} />
      ))}
    </div>
  );
}
