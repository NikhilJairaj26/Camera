import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Viewfinder corner brackets around featured media. */
export function FrameCorners({
  children,
  className,
  cornerClassName,
  size = 14,
}: {
  children?: ReactNode;
  className?: string;
  cornerClassName?: string;
  size?: number;
}) {
  const c = cn("pointer-events-none absolute border-bone/60", cornerClassName);
  const s = { width: size, height: size };
  return (
    <div className={cn("relative", className)}>
      {children}
      <span aria-hidden className={cn(c, "top-0 left-0 border-t border-l")} style={s} />
      <span aria-hidden className={cn(c, "top-0 right-0 border-t border-r")} style={s} />
      <span aria-hidden className={cn(c, "bottom-0 left-0 border-b border-l")} style={s} />
      <span aria-hidden className={cn(c, "right-0 bottom-0 border-r border-b")} style={s} />
    </div>
  );
}
