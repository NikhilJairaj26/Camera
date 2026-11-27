import { expect, test } from "@playwright/test";
import { cartTotals } from "../src/lib/cart";

const settings = { gstPercent: 18, delivery: { freeAbove: 5000, fee: 149, days: "" } } as Parameters<
  typeof cartTotals
>[1];

test("cart totals: GST-inclusive breakdown, free shipping threshold, coupon", () => {
  expect(cartTotals([{ price: 1180, qty: 1 }], settings)).toEqual({
    gross: 1180,
    discount: 0,
    gst: 180,
    shipping: 149,
    total: 1329,
  });
  expect(cartTotals([{ price: 3000, qty: 2 }], settings).shipping).toBe(0);
  expect(cartTotals([{ price: 1000, qty: 1 }], settings, { pickup: true }).shipping).toBe(0);
  expect(cartTotals([{ price: 10000, qty: 1 }], settings, { coupon: "DEMO5" }).discount).toBe(500);
  expect(cartTotals([{ price: 10000, qty: 1 }], settings, { coupon: "NOPE" }).discount).toBe(0);
});
