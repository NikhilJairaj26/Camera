import type { SiteSettings } from "@/lib/data/schemas";

export const COUPONS: Record<string, number> = { DEMO5: 0.05, KOCHI10: 0.1 }; // shortcut: mock coupons until Phase 2

/** Totals for GST-inclusive prices. */
export function cartTotals(
  lines: { price: number; qty: number }[],
  settings: SiteSettings,
  opts: { coupon?: string | null; pickup?: boolean } = {},
) {
  const gross = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discount = Math.round(gross * (opts.coupon ? (COUPONS[opts.coupon] ?? 0) : 0));
  const net = gross - discount;
  const shipping = opts.pickup || net === 0 || net >= settings.delivery.freeAbove ? 0 : settings.delivery.fee;
  const gst = Math.round(net - net / (1 + settings.gstPercent / 100));
  return { gross, discount, gst, shipping, total: net + shipping };
}

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];
