"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Kit, MountCompat, ProductListing } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { useShop } from "@/lib/store/shop";
import { PriceFlip } from "@/components/motion/PriceFlip";
import { Button } from "@/components/ui/Button";
import { ProductSchematic } from "../ProductSchematic";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const ACC = ["lighting", "support", "audio", "storage-power", "bags", "drones-gimbals"];
const STEPS = ["Body", "Lenses", "Accessories", "Summary"] as const;
const price = (p: ProductListing) => p.variants[0]?.price.price ?? 0;

function Option({
  p,
  on,
  onClick,
  note,
}: {
  p: ProductListing;
  on: boolean;
  onClick: () => void;
  note?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "group flex w-full items-center gap-4 border p-3 text-left transition-colors duration-150",
        on ? "border-bone bg-graphite" : "border-rule hover:border-steel",
      )}
    >
      <ProductSchematic product={{ ...p, mountName: p.mount?.name }} className="w-24 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className={`${label} block text-steel`}>{p.brand.name}</span>
        <span className="block font-medium">{p.name}</span>
        {note && (
          <span className={cn(label, "mt-1 block", note === "Native" ? "text-steel" : "text-amber")}>
            {note}
          </span>
        )}
      </span>
      <span className="font-mono text-[0.875rem] tabular-nums">{formatINR(price(p))}</span>
    </button>
  );
}

export function KitBuilder({
  products,
  compat,
  kits,
}: {
  products: ProductListing[];
  compat: MountCompat[];
  kits: Kit[];
}) {
  const sp = useSearchParams();
  const reduce = useReducedMotion();
  const fresh = products.filter((p) => p.condition === "new" && !p.priceOnRequest);
  const preset = kits.find((k) => k.slug === sp.get("kit"));
  const presetItems =
    preset?.productIds.map((id) => fresh.find((p) => p.id === id)).filter((p): p is ProductListing => !!p) ??
    [];
  const [step, setStep] = useState(preset ? 3 : 0);
  const [body, setBody] = useState<ProductListing | null>(
    presetItems.find((p) => p.categoryId === "cameras") ?? null,
  );
  const [lenses, setLenses] = useState<ProductListing[]>(
    presetItems.filter((p) => p.categoryId === "lenses"),
  );
  const [acc, setAcc] = useState<ProductListing[]>(presetItems.filter((p) => ACC.includes(p.categoryId)));
  const [saved, setSaved] = useState(false);
  const shop = useShop();

  const bodies = fresh.filter((p) => p.categoryId === "cameras" && p.mountId);
  const lensOpts = body
    ? compat
        .filter((c) => c.bodyMountId === body.mountId)
        .flatMap((c) =>
          fresh
            .filter((p) => p.categoryId === "lenses" && p.mountId === c.lensMountId)
            .map((p) => ({ p, note: c.adapter ? `Needs ${c.adapter}, ${c.af} AF` : "Native" })),
        )
    : [];
  const accOpts = fresh.filter((p) => ACC.includes(p.categoryId));
  const items = [body, ...lenses, ...acc].filter((p): p is ProductListing => !!p);
  const total = items.reduce((s, p) => s + price(p), 0);

  const toggle = (list: ProductListing[], set: (l: ProductListing[]) => void, p: ProductListing, max = 99) =>
    set(
      list.some((x) => x.id === p.id)
        ? list.filter((x) => x.id !== p.id)
        : list.length >= max
          ? list
          : [...list, p],
    );

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-10">
      <div className="col-span-12 lg:col-span-8">
        <ol className="mb-8 grid grid-cols-4 border-b border-rule" aria-label="Steps">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                aria-current={step === i ? "step" : undefined}
                disabled={i > 0 && !body}
                onClick={() => setStep(i)}
                className={cn(
                  label,
                  "w-full border-b-2 py-3 text-left tabular-nums disabled:opacity-40",
                  step === i ? "border-signal text-bone" : "border-transparent text-steel hover:text-bone",
                )}
              >
                {String(i + 1).padStart(2, "0")} {s}
              </button>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section aria-label="Choose a body" className="grid gap-2">
            <p className="mb-2 text-bone/80">
              Start with the body. Lenses in the next step are filtered to its mount.
            </p>
            {bodies.map((p) => (
              <Option
                key={p.id}
                p={p}
                on={body?.id === p.id}
                note={p.mount?.name}
                onClick={() => {
                  if (body?.mountId !== p.mountId) setLenses([]);
                  setBody(p);
                  setStep(1);
                }}
              />
            ))}
          </section>
        )}
        {step === 1 && body && (
          <section aria-label="Choose lenses" className="grid gap-2">
            <p className="mb-2 text-bone/80">
              Up to two lenses for the {body.name}. Adapted options note the adapter and how well autofocus
              works.
            </p>
            {lensOpts.map(({ p, note }) => (
              <Option
                key={p.id}
                p={p}
                note={note}
                on={lenses.some((x) => x.id === p.id)}
                onClick={() => toggle(lenses, setLenses, p, 2)}
              />
            ))}
            <Button variant="secondary" className="mt-4 justify-self-start" onClick={() => setStep(2)}>
              Next: accessories
            </Button>
          </section>
        )}
        {step === 2 && (
          <section aria-label="Choose accessories" className="grid gap-2">
            <p className="mb-2 text-bone/80">
              Cards, power, support, light, sound and something to carry it in.
            </p>
            {accOpts.map((p) => (
              <Option
                key={p.id}
                p={p}
                on={acc.some((x) => x.id === p.id)}
                onClick={() => toggle(acc, setAcc, p)}
              />
            ))}
            <Button variant="secondary" className="mt-4 justify-self-start" onClick={() => setStep(3)}>
              Review kit
            </Button>
          </section>
        )}
        {step === 3 && (
          <section aria-label="Summary">
            {preset && <p className={`${label} mb-4 text-amber`}>Started from: {preset.name}</p>}
            <ul className="border-t border-rule">
              {items.map((p) => (
                <li
                  key={p.id}
                  className="flex items-baseline justify-between gap-4 border-b border-rule py-4"
                >
                  <Link href={`/product/${p.slug}`} className="font-medium hover:underline">
                    {p.name}
                  </Link>
                  <span className="font-mono tabular-nums">{formatINR(price(p))}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                disabled={!items.length}
                onClick={() => {
                  items.forEach(
                    (p) =>
                      p.variants[0] &&
                      shop.add({
                        variantId: p.variants[0].id,
                        productId: p.id,
                        slug: p.slug,
                        name: p.name,
                        label: p.variants[0].label,
                      }),
                  );
                  shop.set({ cartOpen: true });
                }}
              >
                Add all to cart
              </Button>
              <Button
                variant="secondary"
                href={`/contact?topic=quote&kit=${items.map((p) => p.slug).join(",")}`}
              >
                Request a kit quote
              </Button>
              <Button
                variant="secondary"
                disabled={!items.length}
                onClick={() => {
                  shop.set({
                    savedKits: [
                      ...shop.savedKits,
                      {
                        id: crypto.randomUUID(),
                        name: `${body?.name ?? "Custom"} kit`,
                        productIds: items.map((p) => p.id),
                        at: new Date().toISOString(),
                      },
                    ],
                  });
                  setSaved(true);
                }}
              >
                {saved ? "Saved to account" : "Save kit"}
              </Button>
            </div>
            <p role="status" className="mt-3 text-[0.875rem] text-bone/70">
              {saved && (
                <>
                  Saved. Find it under{" "}
                  <Link href="/account" className="underline">
                    Account
                  </Link>
                  .
                </>
              )}
            </p>
          </section>
        )}
      </div>

      <aside className="col-span-12 lg:col-span-4" aria-label="Your kit">
        <div className="border border-rule p-5 lg:sticky lg:top-24">
          <p className={`${label} text-steel`}>Your kit / {items.length} items</p>
          <PriceFlip value={total} className="mt-3 text-4xl font-medium" />
          <ul className="relative mt-6 h-96">
            <AnimatePresence>
              {items.map((p, i) => (
                <motion.li
                  key={p.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: -24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, x: 24 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute w-3/5 border border-rule bg-ink"
                  style={{ left: `${(i % 3) * 18}%`, top: `${Math.min(i, 7) * 7.5}%`, zIndex: i }}
                >
                  <ProductSchematic product={{ ...p, mountName: p.mount?.name }} />
                </motion.li>
              ))}
            </AnimatePresence>
            {!items.length && <li className="text-bone/60">Pick a body to start the stack.</li>}
          </ul>
        </div>
      </aside>
    </div>
  );
}
