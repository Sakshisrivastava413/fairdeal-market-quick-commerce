import type { CardStyle, HomeSection } from "@fairdeal/shared";
import { CategoryTiles } from "./category-tiles";
import { DiscountStrip } from "./discount-strip";
import { ProductCarousel } from "./product-carousel";
import { PromoCarousel } from "./promo-carousel";
import { ProductGrid } from "./product-grid";
import { SaleBanner } from "./sale-banner";
import { WelcomeBanner } from "./welcome-banner";

/**
 * The section registry: maps each Section type from the Layout to a component.
 * Adding a Section type means adding one entry here (and one on mobile).
 */
export function SectionRenderer({ section, cardStyle }: { section: HomeSection; cardStyle: CardStyle }) {
  switch (section.type) {
    case "banner":
      return section.banner === "welcome-coupon" ? <WelcomeBanner /> : <SaleBanner />;
    case "promos":
      return <PromoCarousel title={section.title} promos={section.promos} />;
    case "categories":
      return <CategoryTiles title={section.title} categories={section.categories} />;
    case "carousel":
      return <ProductCarousel title={section.title} subtitle={section.subtitle} items={section.items} cardStyle={cardStyle} />;
    case "grid":
      return <ProductGrid title={section.title} subtitle={section.subtitle} items={section.items} cardStyle={cardStyle} />;
    case "discount-strip":
      return <DiscountStrip title={section.title} subtitle={section.subtitle} items={section.items} />;
    default:
      return null; // Unknown types are skipped, so older clients survive new Section types.
  }
}
