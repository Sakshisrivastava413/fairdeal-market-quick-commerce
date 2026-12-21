import type { CardStyle, CatalogItem } from "@fairdeal/shared";
import { ProductCard } from "@/components/commerce/product-card";
import { SectionHeader } from "./section-header";

export function ProductGrid({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
  // 4 columns on desktop: section sizes (8, 12) fill complete rows.
  const cols = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
  return (
    <section>
      <SectionHeader title={title} subtitle={subtitle} />
      <div className={`grid gap-3 ${cols}`}>
        {items.map((item) => (
          <ProductCard key={item.variant.id} item={item} cardStyle={cardStyle} />
        ))}
      </div>
    </section>
  );
}
