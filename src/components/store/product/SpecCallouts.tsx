"use client";
import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

export type Callout = { label: string; value: string; at: [number, number] }; // `at` in 400x300 schematic coords

/**
 * Precision Lab figure: line drawing in the middle, spec labels left/right, leader lines that draw
 * in (stroke-dashoffset) as the section scrolls into view. Reduced motion: lines shown static.
 */
export function SpecCallouts({ figure, callouts }: { figure: ReactNode; callouts: Callout[] }) {
  const root = useRef<HTMLDivElement>(null);
  const left = callouts.filter((_, i) => i % 2 === 0);
  const right = callouts.filter((_, i) => i % 2 === 1);
  // schematic occupies x 25-75%, y 12.5-87.5% of the 2:1 figure
  const ax = (x: number) => 25 + (x / 400) * 50;
  const ay = (y: number) => 12.5 + (y / 300) * 75;
  const rowY = (i: number, n: number) => 14 + ((i + 0.5) / n) * 72;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const lines = gsap.utils.toArray<SVGPathElement>("[data-lead]");
      gsap.set(lines, { strokeDashoffset: 1 });
      gsap.set("[data-callout]", { opacity: 0 });
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 70%",
        once: true,
        onEnter: () => {
          gsap.to(lines, { strokeDashoffset: 0, duration: 0.7, ease: "lensRing", stagger: 0.08 });
          gsap.to("[data-callout]", { opacity: 1, duration: 0.28, stagger: 0.08, delay: 0.3 });
        },
      });
    },
    { scope: root },
  );

  const col = (items: Callout[], side: "l" | "r") =>
    items.map((c, i) => (
      <div
        key={c.label}
        data-callout
        className="absolute w-[22%] -translate-y-1/2"
        style={{
          top: `${rowY(i, items.length)}%`,
          [side === "l" ? "left" : "right"]: 0,
          textAlign: side === "l" ? "left" : "right",
        }}
      >
        <p className="font-mono text-[0.6875rem] tracking-[0.08em] uppercase opacity-60">{c.label}</p>
        <p className="mt-1 font-display text-lg leading-tight font-semibold tracking-[-0.01em] xl:text-xl">
          {c.value}
        </p>
      </div>
    ));

  return (
    <div ref={root}>
      <div className="relative hidden aspect-[2/1] lg:block">
        <div className="absolute top-[12.5%] left-1/4 w-1/2">{figure}</div>
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {[...left.map((c, i) => [c, i, "l"] as const), ...right.map((c, i) => [c, i, "r"] as const)].map(
            ([c, i, side]) => {
              const n = side === "l" ? left.length : right.length;
              const y = rowY(i, n);
              const x0 = side === "l" ? 22.5 : 77.5;
              const elbow = side === "l" ? 24 : 76;
              return (
                <g key={c.label}>
                  <path
                    data-lead
                    pathLength={1}
                    strokeDasharray="1"
                    d={`M${x0},${y} H${elbow} L${ax(c.at[0])},${ay(c.at[1])}`}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={0.55}
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle cx={ax(c.at[0])} cy={ay(c.at[1])} r={0.35} fill="var(--signal)" />
                </g>
              );
            },
          )}
        </svg>
        {col(left, "l")}
        {col(right, "r")}
      </div>
      <div className="lg:hidden">
        {figure}
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
          {callouts.map((c) => (
            <div key={c.label}>
              <dt className="font-mono text-[0.6875rem] tracking-[0.08em] uppercase opacity-60">{c.label}</dt>
              <dd className="mt-1 font-display text-lg font-semibold">{c.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
