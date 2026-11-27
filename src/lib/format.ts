const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatINR = (n: number) => inr.format(n);

const DAY = 86_400_000;
export const PRICE_STALE_DAYS = 7;
export const PRICE_HIDDEN_DAYS = 30;

/** "3 h ago" style relative stamp. `now` is passed in so server prerender stays deterministic. */
export function formatAgo(iso: string, now: number): string {
  const ms = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(ms / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(ms / DAY);
  if (d < 30) return `${d} ${d === 1 ? "day" : "days"} ago`;
  const mo = Math.floor(d / 30);
  return `${mo} ${mo === 1 ? "month" : "months"} ago`;
}

export const ageDays = (iso: string, now: number) => (now - new Date(iso).getTime()) / DAY;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export const sensorLabel: Record<string, string> = {
  "full-frame": "Full frame",
  "aps-c": "APS-C",
  m43: "MFT",
  "medium-format": "Medium format",
  "1-inch": "1-inch",
};

/** Monthly EMI (reducing balance). */
export function emi(amount: number, months: number, annualRate: number) {
  const r = annualRate / 12 / 100;
  return Math.ceil((amount * r * (1 + r) ** months) / ((1 + r) ** months - 1));
}
