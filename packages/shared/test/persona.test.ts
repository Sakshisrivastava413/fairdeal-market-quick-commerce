import { describe, expect, it } from "vitest";
import { getSeedOrders, isDiscountedOrder, resolvePersona, type Order } from "../src/index";

const order = (lines: [mrp: number, price: number][]): Order => ({
  id: "x", userId: "u", placedAt: "2026-12-01T00:00:00Z", status: "placed",
  lines: lines.map(([mrp, sellingPrice], i) => ({ variantId: `v${i}`, quantity: 1, mrp, sellingPrice })),
  summary: {} as Order["summary"],
});
const discounted = order([[100, 90], [100, 90], [100, 100]]);
const fullPrice = order([[100, 100], [100, 90], [100, 100]]);

describe("isDiscountedOrder", () => {
  it("needs more than half the lines discounted", () => {
    expect(isDiscountedOrder(discounted)).toBe(true);
    expect(isDiscountedOrder(fullPrice)).toBe(false);
    expect(isDiscountedOrder(order([[100, 90], [100, 100]]))).toBe(false); // exactly half
  });
});

describe("resolvePersona", () => {
  it("is New user with no Orders", () => {
    expect(resolvePersona([]).persona).toBe("new");
  });

  it("is Deal Seeker when at least half of Orders are Discounted Orders", () => {
    expect(resolvePersona([discounted, fullPrice]).persona).toBe("dealSeeker");
  });

  it("is Regular otherwise", () => {
    expect(resolvePersona([discounted, fullPrice, fullPrice]).persona).toBe("regular");
  });

  it("puts each seed User in the intended Persona", () => {
    expect(resolvePersona(getSeedOrders("aarav")).persona).toBe("new");
    expect(resolvePersona(getSeedOrders("meera")).persona).toBe("regular");
    const rohan = resolvePersona(getSeedOrders("rohan"));
    expect(rohan.persona).toBe("dealSeeker");
    expect(rohan.reason).toBe("3 of 4 orders mostly discounted");
  });
});
