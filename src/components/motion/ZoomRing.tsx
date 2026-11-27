"use client";
import { useRef } from "react";
import { cn } from "@/lib/cn";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";

const STEP = 64; // px of drag per gallery frame
const RIDGES = 56;

/**
 * Zoom-ring scrubber (MOTION.md #6): a ridged lens ring drawn as a cylinder. Drag, wheel or arrow
 * keys rotate it; it settles on the nearest frame with inertia. role=slider for assistive tech.
 */
export function ZoomRing({
  count,
  index,
  onChange,
  labels,
  className,
}: {
  count: number;
  index: number;
  onChange: (i: number) => void;
  labels: string[];
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const state = useRef({ rot: index * STEP, dragging: false, lastX: 0, v: 0, lastT: 0 });

  const paint = (rot: number) => {
    const lines = svg.current?.querySelectorAll<SVGLineElement>("line[data-r]");
    lines?.forEach((l, i) => {
      // ridge angle on the cylinder; project to x with cos for depth
      const a = ((i / RIDGES) * Math.PI * 2 + rot / 60) % (Math.PI * 2);
      const visible = Math.sin(a) > 0;
      const x = 200 - Math.cos(a) * 190;
      l.setAttribute("x1", String(x));
      l.setAttribute("x2", String(x));
      l.style.opacity = visible ? String(0.25 + Math.sin(a) * 0.75) : "0";
    });
  };

  const settle = (target: number) => {
    const i = Math.max(0, Math.min(count - 1, Math.round(target / STEP)));
    const s = state.current;
    if (prefersReducedMotion()) {
      s.rot = i * STEP;
      paint(s.rot);
    } else
      gsap.to(s, {
        rot: i * STEP,
        duration: 0.5,
        ease: "lensRing",
        overwrite: true,
        onUpdate: () => paint(s.rot),
      });
    if (i !== index) onChange(i);
  };

  return (
    <div className={cn("select-none", className)}>
      <svg
        ref={(el) => {
          svg.current = el;
          if (el) paint(state.current.rot);
        }}
        viewBox="0 0 400 44"
        preserveAspectRatio="none"
        role="slider"
        tabIndex={0}
        aria-label="Gallery zoom ring"
        aria-valuemin={1}
        aria-valuemax={count}
        aria-valuenow={index + 1}
        aria-valuetext={`${labels[index]}, ${index + 1} of ${count}`}
        className="h-11 w-full cursor-grab touch-none text-bone active:cursor-grabbing"
        onKeyDown={(e) => {
          const d =
            e.key === "ArrowRight" || e.key === "ArrowUp"
              ? 1
              : e.key === "ArrowLeft" || e.key === "ArrowDown"
                ? -1
                : 0;
          if (!d) return;
          e.preventDefault();
          settle((index + d) * STEP);
        }}
        onWheel={(e) => settle(state.current.rot + Math.sign(e.deltaY || e.deltaX) * STEP)}
        onPointerDown={(e) => {
          const s = state.current;
          gsap.killTweensOf(s);
          Object.assign(s, { dragging: true, lastX: e.clientX, v: 0, lastT: e.timeStamp });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = state.current;
          if (!s.dragging) return;
          const dx = s.lastX - e.clientX;
          s.v = dx / Math.max(1, e.timeStamp - s.lastT);
          s.rot = Math.max(-STEP / 2, Math.min((count - 0.5) * STEP, s.rot + dx));
          s.lastX = e.clientX;
          s.lastT = e.timeStamp;
          paint(s.rot);
        }}
        onPointerUp={() => {
          const s = state.current;
          s.dragging = false;
          settle(s.rot + s.v * 120); // inertia
        }}
      >
        <rect x={4} y={2} width={392} height={40} rx={4} fill="var(--graphite)" stroke="var(--rule)" />
        {Array.from({ length: RIDGES }, (_, i) => (
          <line key={i} data-r y1={8} y2={36} stroke="currentColor" strokeWidth={1.2} />
        ))}
        <line x1={200} y1={0} x2={200} y2={6} stroke="var(--signal)" strokeWidth={2} />
      </svg>
      <p className="mt-2 flex justify-between font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase tabular-nums">
        <span>{labels[index]}</span>
        <span>
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
      </p>
    </div>
  );
}
