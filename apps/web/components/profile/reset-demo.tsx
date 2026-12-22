"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";

export function ResetDemo({ onReset }: { onReset: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-dashed border-line p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold">Reset demo</p>
        <p className="text-sm text-ink-muted">Clears every cart and the orders placed in this browser, back to the seed data.</p>
      </div>
      {confirming ? (
        <div className="flex gap-2">
          <button type="button" onClick={() => setConfirming(false)} className="rounded-xl px-4 py-2 text-sm font-semibold hover:bg-line/50">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onReset();
              setConfirming(false);
            }}
            className="rounded-xl bg-danger px-4 py-2 text-sm font-bold text-white"
          >
            Yes, reset
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-surface px-4 py-2 text-sm font-semibold shadow-card hover:bg-line/40"
        >
          <RotateCcw className="size-4" /> Reset demo
        </button>
      )}
    </section>
  );
}
