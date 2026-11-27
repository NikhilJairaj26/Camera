"use client";
import type { Price } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { mergePrice, useAdmin } from "@/lib/store/admin";
import { PRICE_HIDDEN_DAYS, PRICE_STALE_DAYS, ageDays, formatAgo, formatINR } from "@/lib/format";

/** Price + MRP + savings + "updated X ago". `now` comes from repo.settings.now() so render stays deterministic. */
export function PriceBlock({
  price: base,
  now,
  priceOnRequest,
  size = "sm",
  className,
}: {
  price: Price;
  now: number;
  priceOnRequest?: boolean;
  size?: "sm" | "lg";
  className?: string;
}) {
  const patch = useAdmin((s) => s.prices[base.variantId]);
  const price = mergePrice(base, patch);
  const big = size === "lg";
  const age = ageDays(price.verifiedAt, now);
  const stale = age > PRICE_STALE_DAYS;
  const stamp = (
    <p className={cn("font-mono text-[0.6875rem] tracking-[0.04em]", stale ? "text-amber" : "text-steel")}>
      Price updated {formatAgo(price.verifiedAt, now)}
    </p>
  );

  if (priceOnRequest || age > PRICE_HIDDEN_DAYS) {
    return (
      <div className={cn("space-y-1", className)}>
        <p className={cn("font-mono font-medium", big ? "text-2xl" : "text-base")}>
          {priceOnRequest ? "Request price" : "Call for best price"}
        </p>
        <p className="font-mono text-[0.6875rem] tracking-[0.04em] text-steel">
          {priceOnRequest ? "Allocation and pricing on request" : "Re-verifying with the distributor"}
        </p>
      </div>
    );
  }

  const t = now;
  const onSale = price.sale && t >= Date.parse(price.sale.from) && t <= Date.parse(price.sale.to);
  const current = onSale ? price.sale!.price : price.price;
  const ref = onSale ? price.price : price.mrp;
  const saving = ref && ref > current ? ref - current : 0;

  return (
    <div className={cn("space-y-1", className)}>
      <p
        className={cn(
          "flex flex-wrap items-baseline gap-x-3 font-mono tabular-nums",
          big ? "text-4xl" : "text-base",
        )}
      >
        <span className="font-medium">{formatINR(current)}</span>
        {saving > 0 && (
          <span className={cn("text-steel line-through", big ? "text-lg" : "text-[0.8125rem]")}>
            <span className="sr-only">MRP </span>
            {formatINR(ref!)}
          </span>
        )}
      </p>
      {saving > 0 && big && (
        <p className="font-mono text-[0.8125rem] text-signal">Save {formatINR(saving)} incl. GST</p>
      )}
      {stamp}
    </div>
  );
}
