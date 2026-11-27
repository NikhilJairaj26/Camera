"use client";
import { Heart } from "lucide-react";
import { useState } from "react";
import type { PriceHistory, ProductListing, SiteSettings } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { emi, formatINR } from "@/lib/format";
import { mergePrice, useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { AddToCart } from "../AddToCart";
import { Sparkline } from "./Sparkline";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";

function deliveryEstimate(pin: string) {
  // shortcut: Kerala PINs (67-69) next day, metros 2 days, rest 4; a courier API replaces this in Phase 3
  const days = /^6[7-9]/.test(pin) ? 1 : /^(11|40|56|60|70|50)/.test(pin) ? 2 : 4;
  const d = new Date();
  d.setDate(d.getDate() + days + (d.getDay() === 6 ? 1 : 0));
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short" }).format(d);
}

export function BuyPanel({
  product,
  history,
  settings,
  now,
}: {
  product: ProductListing;
  history: PriceHistory[];
  settings: SiteSettings;
  now: number;
}) {
  const [vid, setVid] = useState(product.variants[0]?.id);
  const [pin, setPin] = useState("");
  const [eta, setEta] = useState<string | null>(null);
  const adminHistory = useAdmin((s) => s.history);
  const stockPatch = useAdmin((s) => s.stock);
  const pricePatch = useAdmin((s) => s.prices);
  const wished = useShop((s) => s.wishlist.includes(product.id));
  const toggleWish = useShop((s) => s.toggleWish);
  const v = product.variants.find((x) => x.id === vid) ?? product.variants[0];
  if (!v) return null;
  const stock = stockPatch[v.id] ?? v.stock;
  const price = mergePrice(v.price, pricePatch[v.id]);
  const points = [
    ...history.filter((h) => h.variantId === v.id),
    ...adminHistory.filter((h) => h.variantId === v.id),
  ];
  const monthly = emi(price.price, Math.max(...settings.emi.months), settings.emi.annualRate);
  const wa = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(`Hi, I'm looking at the ${product.name} (${v.label}).`)}`;

  return (
    <div className="space-y-8">
      <PriceBlock price={v.price} now={now} priceOnRequest={product.priceOnRequest} size="lg" />
      {!product.priceOnRequest && <Sparkline points={points} />}

      {product.variants.length > 1 && (
        <fieldset>
          <legend className={`${label} mb-3 text-steel`}>Option</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {product.variants.map((x) => (
              <label key={x.id} className="cursor-pointer">
                <input
                  type="radio"
                  name="variant"
                  value={x.id}
                  checked={x.id === v.id}
                  onChange={() => setVid(x.id)}
                  className="peer sr-only"
                />
                <span className="flex min-h-14 flex-col justify-center border border-rule px-4 py-2 transition-colors duration-150 peer-checked:border-bone peer-checked:bg-graphite peer-focus-visible:outline-2 peer-focus-visible:outline-bone hover:border-steel">
                  <span className="text-[0.9375rem]">{x.label}</span>
                  <span className="font-mono text-[0.75rem] text-steel tabular-nums">
                    {formatINR(mergePrice(x.price, pricePatch[x.id]).price)}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="space-y-3 border-y border-rule py-5">
        <p
          className={cn(
            label,
            "flex items-center gap-2",
            stock > 2 ? "text-bone" : stock > 0 ? "text-amber" : "text-steel",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full",
              stock > 2 ? "bg-focus" : stock > 0 ? "bg-amber" : "bg-steel",
            )}
          />
          {stock > 2
            ? "In stock at Kochi"
            : stock > 0
              ? `Only ${stock} left`
              : "Sold out, back in about 10 days"}
        </p>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (/^\d{6}$/.test(pin)) setEta(deliveryEstimate(pin));
          }}
        >
          <label htmlFor="pin" className="sr-only">
            Delivery PIN code
          </label>
          <input
            id="pin"
            name="postal-code"
            autoComplete="postal-code"
            inputMode="numeric"
            pattern="\d{6}"
            maxLength={6}
            placeholder="PIN code, e.g. 682035"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, ""));
              setEta(null);
            }}
            className="min-h-11 min-w-0 flex-1 rounded-xs border border-rule bg-ink px-3 font-mono text-[0.875rem] placeholder:text-steel"
          />
          <Button type="submit" variant="secondary">
            Check
          </Button>
        </form>
        <p className="min-h-5 text-[0.875rem] text-bone/80" role="status">
          {eta &&
            (stock > 0
              ? `Delivered by ${eta}. Free above ${formatINR(settings.delivery.freeAbove)}.`
              : `Ships when back in stock, usually by ${eta} + 10 days.`)}
        </p>
        {!product.priceOnRequest && price.price >= settings.emi.minAmount && (
          <p className="text-[0.875rem] text-bone/80">
            EMI from <span className="font-mono text-bone tabular-nums">{formatINR(monthly)}</span>/month for{" "}
            {Math.max(...settings.emi.months)} months. No-cost EMI on select cards.
          </p>
        )}
      </div>

      <div className="space-y-3">
        <AddToCart product={product} variantId={v.id} mediaSelector="[data-product-media]" />
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
          <Button href={`/contact?topic=quote&product=${product.slug}`} variant="secondary">
            Request quote
          </Button>
          <Button href={wa} variant="secondary" target="_blank" rel="noopener noreferrer">
            WhatsApp us
          </Button>
          <button
            type="button"
            aria-pressed={wished}
            aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
            onClick={() => toggleWish(product.id)}
            className="inline-flex size-11 items-center justify-center border border-rule transition-colors duration-150 hover:border-steel"
          >
            <Heart className={cn("size-4", wished && "fill-signal text-signal")} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <ul className={`${label} grid grid-cols-2 gap-3 text-steel`}>
        <li>Authorised dealer warranty</li>
        <li>GST invoice</li>
        <li>7-day DOA replacement</li>
        <li>Sensor clean at 6 months</li>
      </ul>
    </div>
  );
}
