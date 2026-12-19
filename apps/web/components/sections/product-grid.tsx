import type { CardStyle, CatalogItem } from "@fairdeal/shared";
import { ProductCard } from "@/components/commerce/product-card";
import { SectionHeader } from "./section-header";

export function ProductGrid({ title, subtitle, items, cardStyle }: { title: string; subtitle?: string; items: CatalogItem[]; cardStyle: CardStyle }) {
  const cols = cardStyle === "compact" ? "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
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
