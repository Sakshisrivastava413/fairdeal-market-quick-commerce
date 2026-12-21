import { describe, expect, it } from "vitest";
import { getHomeLayout, getSeedOrders, getUser, type HomeSection, type User } from "../src/index";

const user = (id: string) => getUser(id) as User;
const itemSections = (sections: HomeSection[]) =>
  sections.filter((s): s is Extract<HomeSection, { items: unknown }> => "items" in s);

describe("getHomeLayout", () => {
  it("gives the New user a welcome Banner, categories and discovery Sections", () => {
    const layout = getHomeLayout(user("aarav"), []);
    expect(layout.persona.persona).toBe("new");
    expect(layout.greeting).toBe("Welcome to Fairdeal, Aarav");
    expect(layout.sections.map((s) => s.id)).toEqual(["welcome", "shop-by-category", "offers", "trending", "new-arrivals"]);
  });

  it("leads with Buy Again for a Regular, most-ordered Variant first", () => {
    const layout = getHomeLayout(user("meera"), getSeedOrders("meera"));
    expect(layout.persona.persona).toBe("regular");
    const buyAgain = layout.sections[0];
    expect(buyAgain?.id).toBe("buy-again");
    const ids = itemSections([buyAgain!])[0]!.items.map((i) => i.variant.id);
    expect(ids[0]).toBe("amul-taaza-1l");
    // Out of Stock usual stays visible, moved to the end.
    expect(ids.at(-1)).toBe("amul-butter-500g");
  });

  it("recommends only Products the Regular has not ordered", () => {
    const history = getSeedOrders("meera");
    const ordered = new Set(history.flatMap((o) => o.lines.map((l) => l.variantId.split("-").slice(0, -1).join("-"))));
    const rec = itemSections(getHomeLayout(user("meera"), history).sections).find((s) => s.id === "recommended")!;
    expect(rec.items.length).toBeGreaterThan(0);
    for (const item of rec.items) expect(ordered.has(item.product.id)).toBe(false);
  });

  it("gives a Deal Seeker price-led Sections sorted by Discount", () => {
    const layout = getHomeLayout(user("rohan"), getSeedOrders("rohan"));
    expect(layout.persona.persona).toBe("dealSeeker");
    expect(layout.cardStyle).toBe("price-led");
    const strip = itemSections(layout.sections).find((s) => s.type === "discount-strip")!;
    const pct = strip.items.map((i) => (i.variant.mrp - i.variant.sellingPrice) / i.variant.mrp);
    expect(pct).toEqual([...pct].sort((a, b) => b - a));
  });

  it("never shows the same Variant in two Sections", () => {
    for (const id of ["aarav", "meera", "rohan"]) {
      const ids = itemSections(getHomeLayout(user(id), getSeedOrders(id)).sections).flatMap((s) => s.items.map((i) => i.variant.id));
      expect(new Set(ids).size, id).toBe(ids.length);
    }
  });

  it("keeps Out of Stock Variants at the end of every Section", () => {
    for (const id of ["aarav", "meera", "rohan"]) {
      for (const s of itemSections(getHomeLayout(user(id), getSeedOrders(id)).sections)) {
        const flags = s.items.map((i) => i.variant.outOfStock);
        expect(flags, `${id}/${s.id}`).toEqual([...flags].sort((a, b) => Number(a) - Number(b)));
      }
    }
  });
});
