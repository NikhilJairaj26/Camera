"use client";
import { Minus, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { COUPONS, cartTotals } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { useShop } from "@/lib/store/shop";
import { useCatalog } from "./CatalogProvider";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";

/** Cart line items + coupon + GST breakdown. Shared by the drawer and the /cart page. */
export function CartLines({ compact = false, pickup = false }: { compact?: boolean; pickup?: boolean }) {
  const { get, settings } = useCatalog();
  const cart = useShop((s) => s.cart);
  const coupon = useShop((s) => s.coupon);
  const { setQty, remove, set } = useShop();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const lines = cart.map((l) => ({ ...l, info: get(l.variantId) })).filter((l) => l.info);
  const t = cartTotals(
    lines.map((l) => ({ price: l.info!.price.price, qty: l.qty })),
    settings,
    { coupon, pickup },
  );

  if (!lines.length)
    return (
      <div className="py-10">
        <p className="font-display text-2xl font-semibold">Your cart is empty.</p>
        <p className="mt-2 text-bone/70">Start with a body, or let the kit builder do the thinking.</p>
        <div className="mt-6 flex gap-4">
          <Link href="/shop" className={`${label} underline underline-offset-4`}>
            Shop all gear
          </Link>
          <Link href="/kit-builder" className={`${label} underline underline-offset-4`}>
            Kit builder
          </Link>
        </div>
      </div>
    );

  return (
    <div>
      <ul className="border-t border-current/15">
        {lines.map((l) => (
          <li
            key={l.variantId}
            className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 border-b border-current/15 py-4"
          >
            <div className="min-w-0">
              <Link href={`/product/${l.slug}`} className="font-medium hover:underline">
                {l.name}
              </Link>
              <p className={`${label} mt-1 opacity-60`}>{l.label}</p>
            </div>
            <p className="text-right font-mono tabular-nums">{formatINR(l.info!.price.price * l.qty)}</p>
            <div className="col-span-2 flex items-center gap-1">
              <button
                type="button"
                aria-label={`Decrease quantity of ${l.name}`}
                onClick={() => setQty(l.variantId, l.qty - 1)}
                className="inline-flex size-9 items-center justify-center border border-current/20 hover:border-current/50"
              >
                <Minus className="size-3.5" />
              </button>
              <span
                className="w-8 text-center font-mono tabular-nums"
                aria-live="polite"
                aria-label={`Quantity ${l.qty}`}
              >
                {l.qty}
              </span>
              <button
                type="button"
                aria-label={`Increase quantity of ${l.name}`}
                onClick={() => setQty(l.variantId, l.qty + 1)}
                className="inline-flex size-9 items-center justify-center border border-current/20 hover:border-current/50"
              >
                <Plus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(l.variantId)}
                className={`${label} ml-auto inline-flex min-h-9 items-center gap-1 opacity-60 hover:opacity-100`}
              >
                <X className="size-3.5" /> Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      {!compact && (
        <form
          className="mt-6 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const c = code.trim().toUpperCase();
            if (COUPONS[c]) {
              set({ coupon: c });
              setErr("");
            } else setErr("That code is not active. Try DEMO5 for the demo.");
          }}
        >
          <label htmlFor="coupon" className="sr-only">
            Coupon code
          </label>
          <input
            id="coupon"
            name="coupon"
            autoComplete="off"
            spellCheck={false}
            placeholder={coupon ? `Applied: ${coupon}` : "Coupon code…"}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-11 min-w-0 flex-1 rounded-xs border border-current/20 bg-transparent px-3 font-mono text-[0.875rem] uppercase"
          />
          <button
            type="submit"
            className={`${label} min-h-11 border border-current/20 px-4 hover:border-current/50`}
          >
            Apply
          </button>
        </form>
      )}
      {err && (
        <p role="alert" className="mt-2 text-[0.875rem] text-signal">
          {err}
        </p>
      )}

      <dl className="mt-6 space-y-2 font-mono text-[0.875rem] tabular-nums">
        <div className="flex justify-between">
          <dt className="opacity-70">Items</dt>
          <dd>{formatINR(t.gross)}</dd>
        </div>
        {t.discount > 0 && (
          <div className="flex justify-between text-signal">
            <dt>
              Coupon {coupon}{" "}
              <button type="button" onClick={() => set({ coupon: null })} className="underline">
                remove
              </button>
            </dt>
            <dd>-{formatINR(t.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="opacity-70">{pickup ? "Store pickup" : "Delivery"}</dt>
          <dd>{t.shipping ? formatINR(t.shipping) : "Free"}</dd>
        </div>
        <div className="flex justify-between opacity-70">
          <dt>Includes GST ({settings.gstPercent}%)</dt>
          <dd>{formatINR(t.gst)}</dd>
        </div>
        <div className={cn("flex justify-between border-t border-current/30 pt-3 text-base")}>
          <dt>Total</dt>
          <dd className="font-medium">{formatINR(t.total)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-[0.8125rem] opacity-60">
        {settings.delivery.days}. Free delivery above {formatINR(settings.delivery.freeAbove)}.
      </p>
    </div>
  );
}
