"use client";
import { useState } from "react";
import { PriceFlip } from "@/components/motion/PriceFlip";
import { Button } from "@/components/ui/Button";

export function PriceFlipDemo({
  base,
  items,
}: {
  base: { name: string; price: number };
  items: { name: string; price: number }[];
}) {
  const [added, setAdded] = useState<string[]>([]);
  const total = base.price + items.filter((i) => added.includes(i.name)).reduce((s, i) => s + i.price, 0);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
          Kit total / {base.name}
        </p>
        <PriceFlip value={total} className="mt-3 text-5xl font-medium md:text-6xl" />
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((i) => {
          const on = added.includes(i.name);
          return (
            <Button
              key={i.name}
              variant="secondary"
              aria-pressed={on}
              className={on ? "border-bone" : undefined}
              onClick={() => setAdded((a) => (on ? a.filter((x) => x !== i.name) : [...a, i.name]))}
            >
              {on ? "Remove" : "Add"} {i.name}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
