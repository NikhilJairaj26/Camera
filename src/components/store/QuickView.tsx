"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProductListing } from "@/lib/data/schemas";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { AddToCart } from "./AddToCart";
import { ProductSchematic } from "./ProductSchematic";

/** Quick-view drawer on a native <dialog>: focus trap, Escape and inert background for free. */
export function QuickView({
  product,
  now,
  onClose,
}: {
  product: ProductListing | null;
  now: number;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<string>("");

  useEffect(() => {
    const d = ref.current!;
    if (product && !d.open) d.showModal();
    if (!product && d.open) d.close();
  }, [product]);

  const p = product;
  const vid = p?.variants.some((v) => v.id === variant) ? variant : (p?.variants[0]?.id ?? "");
  const v = p?.variants.find((x) => x.id === vid);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-label={p ? `Quick view: ${p.name}` : "Quick view"}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-lg overscroll-contain border-l border-rule bg-ink p-0 text-bone backdrop:bg-ink/70 sm:w-[32rem]"
    >
      {p && v && (
        <div className="flex h-full flex-col overflow-y-auto p-6" data-lenis-prevent>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
                {p.brand.name}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold">{p.name}</h2>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Close quick view"
              className="inline-flex size-11 shrink-0 items-center justify-center hover:bg-graphite-2"
            >
              <X className="size-5" strokeWidth={1.5} />
            </button>
          </div>
          <div ref={media} className="mt-6">
            <ProductSchematic product={{ ...p, mountName: p.mount?.name }} />
          </div>
          <p className="mt-6 text-bone/80">{p.pitch}</p>
          <PriceBlock
            price={v.price}
            now={now}
            priceOnRequest={p.priceOnRequest}
            size="lg"
            className="mt-6"
          />
          {p.variants.length > 1 && (
            <fieldset className="mt-6">
              <legend className="mb-2 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
                Option
              </legend>
              <div className="flex flex-wrap gap-2">
                {p.variants.map((x) => (
                  <label key={x.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="qv-variant"
                      value={x.id}
                      checked={x.id === vid}
                      onChange={() => setVariant(x.id)}
                      className="peer sr-only"
                    />
                    <span className="inline-flex min-h-11 items-center border border-rule px-4 text-[0.9375rem] peer-checked:border-bone peer-focus-visible:outline-2 peer-focus-visible:outline-bone">
                      {x.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <AddToCart product={p} variantId={vid} mediaRef={media} className="mt-8" />
          <Link
            href={`/product/${p.slug}`}
            className="mt-2 font-mono text-[0.75rem] tracking-[0.08em] uppercase underline-offset-4 hover:underline"
          >
            Full specs and details -&gt;
          </Link>
        </div>
      )}
    </dialog>
  );
}
