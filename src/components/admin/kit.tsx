"use client";
// Small shared admin building blocks on top of shadcn primitives.
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.02em]">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export const selectCls = "h-9 w-full rounded-md border bg-card px-2 text-sm shadow-xs";

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "warn" | "bad" }) {
  return (
    <div className="rounded-md border bg-card p-4">
      <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{label}</p>
      <p
        className={cn(
          "mt-2 font-mono text-3xl tabular-nums",
          tone === "warn" && "text-[#a86a0c]",
          tone === "bad" && "text-destructive",
        )}
      >
        {value}
      </p>
    </div>
  );
}

/** Tiny dependency-free bar chart for the mock analytics and dashboard. */
export function Bars({ data, label }: { data: { k: string; v: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.v));
  return (
    <figure>
      <figcaption className="mb-3 text-sm font-medium">{label}</figcaption>
      <div
        className="flex h-40 items-end gap-1"
        role="img"
        aria-label={`${label}: ${data.map((d) => `${d.k} ${d.v}`).join(", ")}`}
      >
        {data.map((d) => (
          <div key={d.k} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-t-sm bg-foreground/80"
              style={{ height: `${(d.v / max) * 100}%` }}
              title={`${d.k}: ${d.v}`}
            />
            <span className="font-mono text-[10px] text-muted-foreground">{d.k}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
