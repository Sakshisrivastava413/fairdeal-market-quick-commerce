"use client";

import type { Category } from "@fairdeal/shared";
import { useSheets } from "@/components/commerce/sheets";
import { SectionHeader } from "./section-header";

export function CategoryTiles({ title, categories }: { title: string; categories: Category[] }) {
  const { openCategory } = useSheets();
  return (
    <section id="shop-by-category" className="scroll-mt-24">
      <SectionHeader title={title} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => openCategory(c.id)}
            className="group flex flex-col items-center gap-2 rounded-2xl p-3 text-center transition hover:-translate-y-0.5 hover:shadow-card"
            style={{ background: c.tint }}
          >
            <span className="text-4xl transition-transform duration-300 group-hover:scale-110 sm:text-5xl">{c.emoji}</span>
            <span className="text-xs font-semibold leading-tight sm:text-sm">{c.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
