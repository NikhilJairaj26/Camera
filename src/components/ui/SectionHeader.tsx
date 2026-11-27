import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionHeader({
  index,
  eyebrow,
  title,
  action,
  className,
  id,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  action?: { href: string; label: string };
  className?: string;
  id?: string;
}) {
  return (
    <header className={cn("grid grid-cols-12 gap-x-6 gap-y-4 border-t border-current/15 pt-5", className)}>
      <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] uppercase opacity-60 md:col-span-3">
        {index && <span className="mr-3 tabular-nums">{index}</span>}
        {eyebrow}
      </p>
      <h2 id={id} className="col-span-12 text-[2rem] font-semibold md:col-span-7 md:text-[3rem]">
        {title}
      </h2>
      {action && (
        <Link
          href={action.href}
          className="col-span-12 self-end font-mono text-[0.75rem] tracking-[0.08em] uppercase underline-offset-4 hover:underline md:col-span-2 md:justify-self-end"
        >
          {action.label} <span aria-hidden>-&gt;</span>
        </Link>
      )}
    </header>
  );
}
