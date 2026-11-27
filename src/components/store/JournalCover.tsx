import { cn } from "@/lib/cn";
import type { JournalPost } from "@/lib/data/schemas";
import { FrameCorners } from "@/components/ui/FrameCorners";

/** Typographic cover until real photography is supplied (uses the image when `cover.url` is set). */
export function JournalCover({
  post,
  index,
  className,
}: {
  post: JournalPost;
  index: number;
  className?: string;
}) {
  return (
    <FrameCorners
      className={cn("flex aspect-[4/3] flex-col justify-between bg-graphite p-6", className)}
      cornerClassName="m-3"
      size={12}
    >
      <span className="flex justify-between font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase tabular-nums">
        <span>No. {String(index + 1).padStart(2, "0")}</span>
        <span>Journal</span>
      </span>
      <span className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight font-semibold tracking-[-0.02em] text-bone/90">
        {post.title}
      </span>
    </FrameCorners>
  );
}
