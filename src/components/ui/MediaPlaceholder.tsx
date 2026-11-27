import { cn } from "@/lib/cn";
import { FrameCorners } from "./FrameCorners";

/** Deliberate placeholder for missing photos/renders (docs/ASSETS.md placeholder policy). */
export function MediaPlaceholder({
  label,
  kind = "PHOTO",
  className,
}: {
  label: string;
  kind?: "PHOTO" | "RENDER";
  className?: string;
}) {
  return (
    <FrameCorners
      className={cn("aspect-[4/3] bg-graphite", className)}
      cornerClassName="border-steel/50 m-3"
      size={12}
    >
      <div role="img" aria-label={`${kind.toLowerCase()} pending: ${label}`} className="absolute inset-0">
        <span aria-hidden className="absolute top-1/2 left-1/2 h-px w-4 -translate-1/2 bg-rule" />
        <span aria-hidden className="absolute top-1/2 left-1/2 h-4 w-px -translate-1/2 bg-rule" />
        <span className="absolute right-6 bottom-5 left-6 truncate font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
          {kind} pending — {label}
        </span>
      </div>
    </FrameCorners>
  );
}
