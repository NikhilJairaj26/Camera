"use client";
import { useState } from "react";
import type { PriceHistory } from "@/lib/data/schemas";
import { formatDate, formatINR } from "@/lib/format";

const W = 320;
const H = 56;

/** 90-day price history. Pointer or arrow keys move the readout. */
export function Sparkline({ points }: { points: PriceHistory[] }) {
  const pts = [...points].sort((a, b) => a.at.localeCompare(b.at));
  const [i, setI] = useState(pts.length - 1);
  if (pts.length < 2) return null;
  const t0 = Date.parse(pts[0].at);
  const t1 = Date.parse(pts.at(-1)!.at);
  const prices = pts.map((p) => p.price);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const x = (p: PriceHistory) => ((Date.parse(p.at) - t0) / Math.max(1, t1 - t0)) * (W - 8) + 4;
  const y = (p: PriceHistory) => (hi === lo ? H / 2 : 6 + ((hi - p.price) / (hi - lo)) * (H - 12));
  // step line: a price holds until the next change
  const d = pts.map((p, k) => (k === 0 ? `M${x(p)},${y(p)}` : `H${x(p)}V${y(p)}`)).join("");
  const cur = pts[Math.min(i, pts.length - 1)];
  const drop = pts.at(-1)!.price < pts[0].price;

  return (
    <figure className="space-y-2">
      <figcaption className="flex justify-between font-mono text-[0.6875rem] tracking-[0.06em] text-steel uppercase tabular-nums">
        <span>90-day price</span>
        <span>
          {formatDate(cur.at)} / <span className="text-bone">{formatINR(cur.price)}</span>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-14 w-full touch-none"
        role="img"
        tabIndex={0}
        aria-label={`Price history over 90 days: from ${formatINR(pts[0].price)} to ${formatINR(pts.at(-1)!.price)}, lowest ${formatINR(lo)}. Use arrow keys to step through changes.`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
          if (e.key === "ArrowRight") setI((v) => Math.min(pts.length - 1, v + 1));
        }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          let best = 0;
          pts.forEach((p, k) => {
            if (Math.abs(x(p) - px) < Math.abs(x(pts[best]) - px)) best = k;
          });
          setI(best);
        }}
      >
        <line x1={0} x2={W} y1={H - 1} y2={H - 1} stroke="var(--rule)" />
        <path
          d={d}
          fill="none"
          stroke="var(--bone)"
          strokeOpacity={0.7}
          strokeWidth={1.25}
          vectorEffect="non-scaling-stroke"
        />
        <line x1={x(cur)} x2={x(cur)} y1={0} y2={H} stroke="var(--steel)" strokeDasharray="2 3" />
        <circle
          cx={x(cur)}
          cy={y(cur)}
          r={3}
          fill={drop && cur === pts.at(-1) ? "var(--signal)" : "var(--bone)"}
        />
      </svg>
    </figure>
  );
}
