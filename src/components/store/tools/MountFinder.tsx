"use client";
import { useState } from "react";
import type { MountCompat, ProductListing } from "@/lib/data/schemas";
import { ProductCard } from "../ProductCard";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const AF = {
  full: "Full autofocus",
  limited: "Autofocus works, slower and less reliable",
  manual: "Manual focus only",
};

export function MountFinder({
  products,
  compat,
  now,
}: {
  products: ProductListing[];
  compat: MountCompat[];
  now: number;
}) {
  const bodies = products.filter((p) => p.categoryId === "cameras" && p.mountId);
  const [id, setId] = useState("");
  const body = bodies.find((b) => b.id === id);
  const groups = body
    ? compat
        .filter((c) => c.bodyMountId === body.mountId)
        .map((c) => ({
          c,
          lenses: products.filter((p) => p.categoryId === "lenses" && p.mountId === c.lensMountId),
        }))
        .filter((g) => g.lenses.length)
        .sort((a, b) => Number(!!a.c.adapter) - Number(!!b.c.adapter))
    : [];
  return (
    <div>
      <label className="block max-w-md">
        <span className={`${label} text-steel`}>Your camera</span>
        <select
          value={id}
          onChange={(e) => setId(e.target.value)}
          className="mt-2 min-h-12 w-full rounded-xs border border-rule bg-ink px-3 text-base text-bone"
        >
          <option value="">Choose a body…</option>
          {bodies.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.mount?.name})
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite">
        {groups.map(({ c, lenses }) => (
          <section key={c.lensMountId} className="mt-16">
            <div className="grid gap-2 border-t border-rule pt-5 md:grid-cols-12 md:gap-6">
              <p className={`${label} text-steel md:col-span-3`}>{c.adapter ? "Adapted" : "Native"}</p>
              <div className="md:col-span-9">
                <h2 className="text-2xl font-semibold">
                  {c.adapter
                    ? `${lenses[0].mount?.name} lenses via ${c.adapter}`
                    : `${lenses[0].mount?.name} lenses`}
                </h2>
                <p className="mt-2 text-bone/70">{AF[c.af]}.</p>
              </div>
            </div>
            <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {lenses.map((p) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} now={now} className="w-full" />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
