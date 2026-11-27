"use client";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Odometer price: each digit is a vertical strip that rolls to its value (280ms lensRing, 20ms stagger).
 * Reduced motion: global CSS collapses the transition, so the value just changes.
 */
export function PriceFlip({ value, className }: { value: number; className?: string }) {
  const text = formatINR(value);
  const chars = [...text];

  return (
    <span className={cn("inline-flex font-mono leading-none tabular-nums", className)}>
      <span className="sr-only" aria-live="polite">
        {text}
      </span>
      <span aria-hidden className="inline-flex">
        {chars.map((c, i) => {
          const fromRight = chars.length - i; // stable identity as the number grows
          const d = Number(c);
          if (c < "0" || c > "9") return <span key={`s${fromRight}`}>{c}</span>;
          return (
            <span key={`d${fromRight}`} className="relative inline-block h-[1em] overflow-hidden">
              <span
                className="flex flex-col transition-transform duration-[280ms] ease-lens"
                style={{ transform: `translateY(-${d * 10}%)`, transitionDelay: `${fromRight * 20}ms` }}
              >
                {DIGITS.map((n) => (
                  <span key={n} className="h-[1em]">
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
