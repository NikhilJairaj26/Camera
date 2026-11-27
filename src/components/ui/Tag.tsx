import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const dots = { focus: "bg-focus", amber: "bg-amber", signal: "bg-signal", steel: "bg-steel" } as const;

/** Small mono pill. The only rounded-full element in the system. */
export function Tag({
  children,
  dot,
  className,
}: {
  children: ReactNode;
  dot?: keyof typeof dots;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full border border-rule px-2.5 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase",
        className,
      )}
    >
      {dot && <span aria-hidden className={cn("size-1.5 rounded-full", dots[dot])} />}
      {children}
    </span>
  );
}
