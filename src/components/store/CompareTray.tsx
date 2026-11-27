"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { COMPARE_MAX, useShop } from "@/lib/store/shop";

/** Bottom tray listing up to 3 products picked for comparison. */
export function CompareTray() {
  const items = useShop((s) => s.compare);
  const toggle = useShop((s) => s.toggleCompare);
  const clear = useShop((s) => s.clearCompare);
  const pathname = usePathname();
  if (!items.length || pathname.startsWith("/compare") || pathname.startsWith("/checkout")) return null;
  return (
    <aside
      aria-label="Compare tray"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-graphite"
    >
      <div className="container-grid flex flex-wrap items-center gap-3 py-3 pr-40 md:pr-48">
        <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase tabular-nums">
          Compare {items.length}/{COMPARE_MAX}
        </p>
        <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
          {items.map((i) => (
            <li
              key={i.id}
              className="flex min-h-9 max-w-[16rem] items-center gap-1 border border-rule pl-3 text-[0.875rem]"
            >
              <span className="truncate">{i.name}</span>
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-label={`Remove ${i.name} from compare`}
                className="inline-flex size-9 shrink-0 items-center justify-center text-steel hover:text-bone"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={clear}
          className="font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase hover:text-bone"
        >
          Clear
        </button>
        <Link
          href={`/compare?ids=${items.map((i) => i.slug).join(",")}`}
          aria-disabled={items.length < 2}
          className="inline-flex min-h-11 items-center rounded-xs bg-signal px-5 font-mono text-[0.8125rem] tracking-[0.08em] text-bone uppercase aria-disabled:pointer-events-none aria-disabled:opacity-40"
        >
          Compare now
        </Link>
      </div>
    </aside>
  );
}
