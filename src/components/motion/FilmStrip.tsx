"use client";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

// Sprocket holes as an SVG pattern (no gradients).
const SPROCKETS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='14'%3E%3Crect x='6' y='3' width='12' height='8' rx='1.5' fill='%230B0B0C'/%3E%3C/svg%3E")`;

/**
 * Horizontal scroll-snapped strip of frames with sprocket rails. Each snap lands with a 2px
 * film-advance jolt. Reduced motion: plain horizontal scroll.
 */
export function FilmStrip({
  children,
  label,
  className,
}: {
  children: ReactNode[];
  label: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
      const inner = track.firstElementChild as HTMLElement;
      const jolt = () =>
        gsap.fromTo(inner, { x: -2 }, { x: 0, duration: 0.18, ease: "power3.out", overwrite: true });
      track.addEventListener("scrollend", jolt);
      return () => track.removeEventListener("scrollend", jolt);
    },
    { scope: root },
  );

  const step = (dir: 1 | -1) => {
    const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
    const frame = track.querySelector<HTMLElement>("li");
    track.scrollBy({
      left: dir * (frame?.offsetWidth ?? 300),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <div ref={root} className={cn("relative", className)}>
      <div className="mb-4 flex justify-end gap-2">
        {([-1, 1] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => step(d)}
            aria-label={d < 0 ? "Previous frames" : "Next frames"}
            className="inline-flex size-11 items-center justify-center rounded-xs border border-rule font-mono text-sm transition-colors duration-150 hover:border-steel hover:bg-graphite-2"
          >
            {d < 0 ? "<-" : "->"}
          </button>
        ))}
      </div>
      <div
        data-track
        tabIndex={0}
        role="region"
        aria-label={label}
        className="snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain bg-graphite-2 focus-visible:outline-offset-4"
      >
        <div className="w-max">
          <div aria-hidden className="h-3.5 bg-repeat-x" style={{ backgroundImage: SPROCKETS }} />
          <ul className="flex gap-1.5 px-1.5">
            {children.map((child, i) => (
              <li
                key={i}
                className="w-[78vw] shrink-0 snap-start bg-ink sm:w-[42vw] lg:w-[23vw] lg:max-w-[340px]"
              >
                {child}
              </li>
            ))}
          </ul>
          <div aria-hidden className="h-3.5 bg-repeat-x" style={{ backgroundImage: SPROCKETS }} />
        </div>
      </div>
    </div>
  );
}
