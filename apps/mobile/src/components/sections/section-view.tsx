import type { CardStyle, HomeSection } from "@fairdeal/shared";
import { CategoryTiles } from "./category-tiles";
import { DiscountStrip, ProductGrid, ProductRow } from "./product-rows";
import { PromoCarousel } from "./promo-carousel";
import { SaleBanner, WelcomeBanner } from "./banners";

/** Maps each Section type from the Layout to a component. Unknown types are skipped. */
export function HomeSectionView({ section, cardStyle }: { section: HomeSection; cardStyle: CardStyle }) {
  switch (section.type) {
    case "banner":
      return section.banner === "welcome-coupon" ? <WelcomeBanner /> : <SaleBanner />;
    case "promos":
      return <PromoCarousel title={section.title} promos={section.promos} />;
    case "categories":
      return <CategoryTiles title={section.title} categories={section.categories} />;
    case "carousel":
      return <ProductRow title={section.title} subtitle={section.subtitle} items={section.items} cardStyle={cardStyle} />;
    case "grid":
      return <ProductGrid title={section.title} subtitle={section.subtitle} items={section.items} cardStyle={cardStyle} />;
    case "discount-strip":
      return <DiscountStrip title={section.title} subtitle={section.subtitle} items={section.items} />;
    default:
      return null;
  }
}
