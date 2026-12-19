import { getCategory, type Product } from "@fairdeal/shared";

/**
 * Placeholder product artwork: the product's emoji on its category tint.
 * Swap for real photography by rendering next/image from product.image here.
 */
export function ProductArt({
  product,
  outOfStock = false,
  className = "",
  emojiClassName = "text-5xl",
}: {
  product: Product;
  outOfStock?: boolean;
  className?: string;
  emojiClassName?: string;
}) {
  const tint = getCategory(product.categoryId)?.tint ?? "#F1F3F2";
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 50% 20%, #ffffff 0%, ${tint} 70%)` }}
    >
      <span
        role="img"
        aria-label={product.name}
        className={`select-none drop-shadow-[0_6px_10px_rgba(14,27,23,0.18)] transition-transform duration-300 group-hover:scale-110 ${emojiClassName} ${
          outOfStock ? "opacity-40 grayscale" : ""
        }`}
      >
        {product.emoji}
      </span>
    </div>
  );
}
