"use client";
import { useRef, type ReactNode } from "react";

/**
 * Out-of-focus 404 (MOTION.md #12): the page is blurred 16px and a circle around the cursor is in
 * focus. Touch, keyboard focus and reduced motion get the sharp page, since there is no cursor to aim.
 */
export function OutOfFocus({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = ref.current!.getBoundingClientRect();
        ref.current!.style.setProperty("--fx", `${e.clientX - r.left}px`);
        ref.current!.style.setProperty("--fy", `${e.clientY - r.top}px`);
      }}
      className="group relative min-h-dvh [--fx:50%] [--fy:45%]"
    >
      {/* accessible layer: blur is visual only, removed on keyboard focus / coarse pointers / reduced motion */}
      <div className="min-h-dvh blur-[16px] transition-[filter] duration-[280ms] group-focus-within:blur-none motion-reduce:blur-none pointer-coarse:blur-none">
        {children}
      </div>
      <div
        aria-hidden
        inert
        className="pointer-events-none absolute inset-0 group-focus-within:hidden motion-reduce:hidden pointer-coarse:hidden"
        style={{
          maskImage: "radial-gradient(circle 160px at var(--fx) var(--fy), #000 55%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(circle 160px at var(--fx) var(--fy), #000 55%, transparent 100%)",
        }}
      >
        {children}
      </div>
      <div aria-hidden className="pointer-events-none fixed inset-3 md:inset-4">
        {[
          "top-0 left-0 border-t border-l",
          "top-0 right-0 border-t border-r",
          "bottom-0 left-0 border-b border-l",
          "right-0 bottom-0 border-r border-b",
        ].map((c) => (
          <span key={c} className={`absolute size-5 border-bone/40 ${c}`} />
        ))}
        <p className="absolute bottom-3 left-4 flex items-center gap-2 font-mono text-[0.75rem] tracking-[0.08em] text-signal uppercase md:bottom-4 md:left-6">
          <span className="size-2 rounded-full bg-signal motion-safe:animate-[blink_1s_steps(1)_infinite]" />
          <span className="motion-safe:animate-[blink_1s_steps(1)_infinite]">No card</span>
        </p>
      </div>
    </div>
  );
}
