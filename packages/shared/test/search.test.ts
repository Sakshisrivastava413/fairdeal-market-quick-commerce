import { describe, expect, it } from "vitest";
import { findAlternatives, searchProducts } from "../src/index";

describe("searchProducts", () => {
  it("finds Coca-Cola from 'I want to order Coke' with all Variants, in-stock first", () => {
    const [top] = searchProducts("I want to order Coke");
    expect(top?.product.id).toBe("coca-cola");
    expect(top?.variants.map((v) => v.id)).toContain("coca-cola-750ml");
    expect(top?.variants.at(-1)?.id).toBe("coca-cola-2l"); // Out of Stock last
  });

  it("matches synonyms, plurals and categories", () => {
    expect(searchProducts("chips").map((r) => r.product.id)).toContain("lays-classic");
    expect(searchProducts("eggs")[0]?.product.id).toBe("farm-eggs");
    expect(searchProducts("anything", { categoryId: "dairy" })).toHaveLength(0);
    expect(searchProducts("", { categoryId: "dairy" }).length).toBeGreaterThan(0);
  });

  it("returns nothing for stop words only", () => {
    expect(searchProducts("I want to order")).toEqual([]);
  });

  it("ranks bigger Discounts first when asked", () => {
    const relevance = searchProducts("soft drink").map((r) => r.product.id);
    const discount = searchProducts("soft drink", { rank: "discount" }).map((r) => r.product.id);
    expect(new Set(discount)).toEqual(new Set(relevance));
    expect(discount[0]).toBe("coca-cola"); // 15% off the 6-pack
  });
});

describe("findAlternatives", () => {
  it("suggests in-stock Variants of the same Product first", () => {
    const alts = findAlternatives("coca-cola-2l");
    expect(alts.every((a) => a.product.id === "coca-cola" && !a.variant.outOfStock)).toBe(true);
  });

  it("suggests similar Products when the whole Product is Out of Stock", () => {
    const alts = findAlternatives("tropicana-orange-1l");
    expect(alts.length).toBeGreaterThan(0);
    expect(alts.every((a) => a.product.categoryId === "beverages" && a.product.id !== "tropicana-orange")).toBe(true);
  });
});
