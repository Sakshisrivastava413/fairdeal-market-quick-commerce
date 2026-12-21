import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import layouts from "../src/data/layouts.json";
import usersData from "../src/data/users.json";
import {
  getAllVariants, getCategories, getCategory, getProduct, getProducts, getPromos, getVariant, getVariantsOf,
  isProductOutOfStock, isValuePack,
} from "../src/index";

describe("seed data integrity", () => {
  it("has unique ids", () => {
    for (const ids of [getCategories(), getProducts(), getAllVariants()].map((l) => l.map((x) => x.id))) {
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("links every Product to a category and gives it at least one Variant", () => {
    for (const p of getProducts()) {
      expect(getCategory(p.categoryId), p.id).toBeDefined();
      expect(getVariantsOf(p.id).length, p.id).toBeGreaterThan(0);
    }
  });

  it("keeps Selling Price at or below MRP, in whole paise", () => {
    for (const v of getAllVariants()) {
      expect(getProduct(v.productId), v.id).toBeDefined();
      expect(v.sellingPrice, v.id).toBeLessThanOrEqual(v.mrp);
      expect(Number.isInteger(v.mrp) && Number.isInteger(v.sellingPrice), v.id).toBe(true);
    }
  });

  it("references only real Variants in seed Orders", () => {
    for (const order of usersData.seedOrders) {
      for (const line of order.lines) expect(getVariant(line.variantId), `${order.id}/${line.variantId}`).toBeDefined();
    }
  });

  it("uses only known source types in layouts", () => {
    const known = ["trending", "new-arrivals", "buy-again", "recommended", "discounted", "value-packs"];
    for (const layout of Object.values(layouts)) {
      for (const s of layout.sections) if ("source" in s) expect(known).toContain(s.source);
    }
  });

  it("includes the four agreed Out of Stock demo cases", () => {
    expect(getVariant("coca-cola-2l")?.outOfStock).toBe(true); // Coke conversation
    expect(getVariant("amul-butter-500g")?.outOfStock).toBe(true); // Meera's Buy Again
    const pack = getVariant("lays-classic-52g-x5");
    expect(pack?.outOfStock && isValuePack(pack)).toBe(true); // a Value Pack
    expect(isProductOutOfStock("tropicana-orange")).toBe(true); // a whole Product
  });

  it("has a photo for every Product and promo, on web and in the mobile bundle", () => {
    const mobileMap = readFileSync(new URL("../../../apps/mobile/src/lib/images.ts", import.meta.url), "utf8");
    const paths = [...getProducts().map((p) => p.image), ...getPromos().flatMap((p) => (p.image ? [p.image] : []))];
    for (const path of paths) {
      expect(existsSync(new URL(`../../../apps/web/public${path}`, import.meta.url)), `web ${path}`).toBe(true);
      expect(mobileMap.includes(JSON.stringify(path)), `mobile ${path}`).toBe(true);
    }
  });

  it("links promos to real categories and layouts to real promos", () => {
    const promoIds = new Set(getPromos().map((p) => p.id));
    for (const promo of getPromos()) expect(getCategory(promo.categoryId), promo.id).toBeDefined();
    for (const layout of Object.values(layouts)) {
      for (const s of layout.sections) if ("promoIds" in s) for (const id of s.promoIds ?? []) expect(promoIds.has(id), id).toBe(true);
    }
  });
});
