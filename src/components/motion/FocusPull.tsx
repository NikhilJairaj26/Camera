"use client";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { duration, prefersReducedMotion } from "@/lib/motion";

/** Focus pull on enter: blur(12px) -> 0 over 700ms lensRing, then a one-pass focus-peaking sheen. Reduced motion: none. */
export function FocusPull({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = ref.current!;
      const sheen = el.querySelector("[data-sheen]");
      gsap.set(el, { filter: "blur(12px)" });
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap
            .timeline()
            .to(el, { filter: "blur(0px)", duration: duration.focus, ease: "lensRing", clearProps: "filter" })
            .fromTo(
              sheen,
              { xPercent: -100, opacity: 1 },
              { xPercent: 100, opacity: 0, duration: 0.3, ease: "none" },
              0.5,
            );
        },
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {children}
      <span
        data-sheen
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0"
        // the one sanctioned gradient: focus-peaking edge shimmer (MOTION.md #3)
        style={{
          background:
            "linear-gradient(100deg, transparent 42%, color-mix(in srgb, var(--focus) 30%, transparent) 50%, transparent 58%)",
        }}
      />
    </div>
  );
}
