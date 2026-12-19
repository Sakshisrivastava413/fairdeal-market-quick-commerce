import { describe, expect, it } from "vitest";
import { DELIVERY_FEE, formatRupees, priceCart, priceLines } from "../src/index";

const line = (mrp: number, sellingPrice: number, quantity = 1) => ({ mrp, sellingPrice, quantity });

describe("priceLines", () => {
  it("returns zeros and no delivery fee for an empty Cart", () => {
    const s = priceLines([], { isFirstOrder: true });
    expect(s).toMatchObject({ total: 0, deliveryFee: 0, coupon: null, freeDeliveryShortfall: 0 });
  });

  it("computes Discount from MRP minus Selling Price", () => {
    const s = priceLines([line(4500, 4200, 2)], { isFirstOrder: false });
    expect(s.mrpTotal).toBe(9000);
    expect(s.discount).toBe(600);
    expect(s.itemTotal).toBe(8400);
  });

  it("charges delivery below ₹199 and reports the shortfall", () => {
    const s = priceLines([line(16000, 15900)], { isFirstOrder: false });
    expect(s.deliveryFee).toBe(DELIVERY_FEE);
    expect(s.freeDeliveryShortfall).toBe(4000);
    expect(s.total).toBe(15900 + DELIVERY_FEE);
  });

  it("makes delivery free at exactly ₹199 after Discounts", () => {
    const s = priceLines([line(25000, 19900)], { isFirstOrder: false });
    expect(s.deliveryFee).toBe(0);
    expect(s.freeDeliveryShortfall).toBe(0);
  });

  it("applies the welcome Coupon only to a first Order of ₹199 or more", () => {
    expect(priceLines([line(19900, 19900)], { isFirstOrder: true }).coupon?.amount).toBe(10000);
    expect(priceLines([line(19800, 19800)], { isFirstOrder: true }).coupon).toBeNull();
    expect(priceLines([line(19900, 19900)], { isFirstOrder: false }).coupon).toBeNull();
  });

  it("counts the Coupon in total and savings", () => {
    const s = priceLines([line(30000, 25000)], { isFirstOrder: true });
    expect(s.total).toBe(25000 - 10000);
    expect(s.totalSavings).toBe(5000 + 10000);
  });
});

describe("priceCart", () => {
  it("uses current catalog prices", () => {
    const s = priceCart([{ variantId: "coca-cola-750ml", quantity: 2 }], { isFirstOrder: false });
    expect(s.itemTotal).toBe(8400);
  });
});

describe("formatRupees", () => {
  it("formats paise as Indian rupees", () => {
    expect(formatRupees(4200)).toBe("₹42");
    expect(formatRupees(4250)).toBe("₹42.5");
    expect(formatRupees(1234500)).toBe("₹12,345");
  });
});
