"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CardStyle, CatalogItem } from "@fairdeal/shared";
import { ProductCard } from "@/components/commerce/product-card";
import { SectionHeader } from "./section-header";

const WIDTH: Record<CardStyle, string> = {
  large: "w-[46%] sm:w-[220px]",
  compact: "w-[38%] sm:w-[170px]",
  "price-led": "w-[46%] sm:w-[210px]",
};

export function ProductCarousel({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section>
      <SectionHeader
        title={title}
        subtitle={subtitle}
        action={
          <div className="hidden gap-2 sm:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                aria-label={dir === -1 ? "Scroll left" : "Scroll right"}
                onClick={() => scroll(dir)}
                className="flex size-9 items-center justify-center rounded-full bg-surface shadow-card transition hover:bg-line/50"
              >
                {dir === -1 ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" />}
              </button>
            ))}
          </div>
        }
      />
      <div ref={scroller} className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {items.map((item) => (
          <div key={item.variant.id} className={`shrink-0 snap-start ${WIDTH[cardStyle]}`}>
            <ProductCard item={item} cardStyle={cardStyle} />
          </div>
        ))}
      </div>
    </section>
  );
}
