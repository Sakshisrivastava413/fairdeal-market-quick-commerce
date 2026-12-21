import { getCategory, type Product } from "@fairdeal/shared";

/**
 * Placeholder product artwork: the product's emoji on a white "plate" over its
 * category tint. Swap for real photography by rendering next/image from product.image here.
 */
export function ProductArt({
  product,
  outOfStock = false,
  className = "",
  emojiClassName = "text-6xl",
}: {
  product: Product;
  outOfStock?: boolean;
  className?: string;
  emojiClassName?: string;
}) {
  const tint = getCategory(product.categoryId)?.tint ?? "#F1F3F2";
  return (
    <div
      className={`group relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 50% 15%, #ffffff 0%, ${tint} 75%)` }}
    >
      <span className="flex aspect-square w-[60%] max-w-36 items-center justify-center rounded-full bg-white/80 shadow-[0_10px_30px_rgba(14,27,23,0.10)] ring-1 ring-white">
        <span
          role="img"
          aria-label={product.name}
          className={`select-none drop-shadow-[0_6px_8px_rgba(14,27,23,0.15)] transition-transform duration-300 group-hover:scale-110 ${emojiClassName} ${
            outOfStock ? "opacity-40 grayscale" : ""
          }`}
        >
          {product.emoji}
        </span>
      </span>
    </div>
  );
}
