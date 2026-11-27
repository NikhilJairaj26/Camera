"use client";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useUi } from "@/lib/store/ui";

// Real full-stop scales, so the readout always shows values a camera would.
const F = ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"];
const SHUTTER = ["1/30", "1/60", "1/125", "1/250", "1/500", "1/1000", "1/2000", "1/4000"];
const ISO = ["100", "200", "400", "800", "1600", "3200"];
const METER = 8;

const at = <T,>(xs: T[], p: number) => xs[Math.min(xs.length - 1, Math.floor(p * xs.length))];
const meter = (p: number) => {
  const n = Math.round(p * METER);
  return `[${"|".repeat(n)}${" ".repeat(METER - n)}]`;
};

/**
 * Fixed viewfinder overlay: corner brackets, centre AF point, exposure readout that steps with scroll
 * progress, shots-left counter. pointer-events none. Reduced motion: static readout.
 */
export function ViewfinderHUD() {
  const on = useUi((s) => s.hud);
  const shots = useUi((s) => s.shotsLeft);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!on || prefersReducedMotion()) return;
      const el = ref.current!;
      const slots = {
        f: el.querySelector<HTMLElement>("[data-f]")!,
        s: el.querySelector<HTMLElement>("[data-s]")!,
        iso: el.querySelector<HTMLElement>("[data-iso]")!,
        m: el.querySelector<HTMLElement>("[data-m]")!,
      };
      // write straight to the DOM: no React render per scroll tick
      const render = (p: number) => {
        slots.f.textContent = `f/${at(F, p)}`;
        slots.s.textContent = at(SHUTTER, 1 - p);
        slots.iso.textContent = `ISO ${at(ISO, p)}`;
        slots.m.textContent = meter(1 - Math.abs(p - 0.5) * 2);
      };
      const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => render(self.progress) });
      render(st.progress); // new route: start from this page's position, not the last one's
    },
    { scope: ref, dependencies: [on, pathname], revertOnUpdate: true },
  );

  if (!on) return null;

  const corner = "absolute size-5 border-bone/40";
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-3 z-50 md:inset-4">
      <span className={`${corner} top-0 left-0 border-t border-l`} />
      <span className={`${corner} top-0 right-0 border-t border-r`} />
      <span className={`${corner} bottom-0 left-0 border-b border-l`} />
      <span className={`${corner} right-0 bottom-0 border-r border-b`} />
      <span className="absolute top-1/2 left-1/2 hidden size-7 -translate-1/2 md:block">
        {[
          "top-0 left-0 border-t border-l",
          "top-0 right-0 border-t border-r",
          "bottom-0 left-0 border-b border-l",
          "right-0 bottom-0 border-r border-b",
        ].map((c) => (
          <span key={c} className={`absolute size-1.5 border-bone/40 ${c}`} />
        ))}
      </span>
      <p className="absolute bottom-3 left-4 flex gap-4 font-mono text-[0.6875rem] tracking-[0.06em] whitespace-pre text-bone/70 tabular-nums md:bottom-4 md:left-6">
        <span data-f>f/1.4</span>
        <span data-s>1/4000</span>
        <span data-iso>ISO 100</span>
        <span data-m className="hidden sm:inline">
          {meter(0)}
        </span>
        <span>{shots}</span>
      </p>
    </div>
  );
}
