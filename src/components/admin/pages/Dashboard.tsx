"use client";
import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/admin/ui/badge";
import { ageDays, formatAgo, formatINR } from "@/lib/format";
import { useData } from "../AdminData";
import { Bars, PageHeader, Stat } from "../kit";

export function Dashboard() {
  const d = useData();
  const [now] = useState(() => Date.now()); // admin renders client-only (behind the login gate)
  const today = d.orders.filter((o) => now - Date.parse(o.createdAt) < 86_400_000);
  const lowStock = d.products.flatMap((p) => p.variants.filter((v) => v.stock <= 2).map((v) => ({ p, v })));
  const stale = d.products.flatMap((p) =>
    p.variants.filter((v) => ageDays(v.price.verifiedAt, now) > 7).map((v) => ({ p, v })),
  );
  const activity = [
    ...d.orders.map((o) => ({
      at: o.createdAt,
      text: `Order ${o.number} from ${o.customer.name}`,
      href: "/admin/orders",
      status: o.status,
    })),
    ...d.quotes.map((q) => ({
      at: q.createdAt,
      text: `Quote request from ${q.customer.name}`,
      href: "/admin/quotes",
      status: q.status,
    })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now - (6 - i) * 86_400_000);
    return {
      k: day.toLocaleDateString("en-IN", { weekday: "short" }),
      v:
        d.orders
          .filter((o) => new Date(o.createdAt).toDateString() === day.toDateString())
          .reduce((s, o) => s + o.totals.total, 0) / 1000,
    };
  });

  return (
    <div>
      <PageHeader title="Dashboard" sub={`${d.settings.storeName} / today`} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Orders today" value={today.length} />
        <Stat
          label="Open quotes"
          value={d.quotes.filter((q) => q.status === "new" || q.status === "replied").length}
        />
        <Stat
          label="Rentals out"
          value={d.rentals.filter((r) => r.status === "out" || r.status === "confirmed").length}
        />
        <Stat label="Low stock" value={lowStock.length} tone={lowStock.length ? "warn" : undefined} />
        <Stat label="Stale prices (>7d)" value={stale.length} tone={stale.length ? "bad" : undefined} />
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <section className="rounded-md border bg-card p-5 xl:col-span-2">
          <Bars data={days} label="Revenue, last 7 days (thousand rupees)" />
        </section>
        <section className="rounded-md border bg-card p-5">
          <h2 className="mb-3 text-sm font-medium">Needs attention</h2>
          <ul className="space-y-2 text-sm">
            {stale.slice(0, 4).map(({ p, v }) => (
              <li key={v.id} className="flex justify-between gap-2">
                <Link href="/admin/prices" className="truncate hover:underline">
                  {p.name}
                </Link>
                <span className="shrink-0 font-mono text-xs text-destructive">
                  {formatAgo(v.price.verifiedAt, now)}
                </span>
              </li>
            ))}
            {lowStock.slice(0, 4).map(({ p, v }) => (
              <li key={v.id} className="flex justify-between gap-2">
                <Link href="/admin/prices" className="truncate hover:underline">
                  {p.name} <span className="text-muted-foreground">({v.label})</span>
                </Link>
                <span className="shrink-0 font-mono text-xs text-[#a86a0c]">{v.stock} left</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <section className="mt-6 rounded-md border bg-card p-5">
        <h2 className="mb-3 text-sm font-medium">Recent activity</h2>
        <ul className="divide-y text-sm">
          {activity.map((a, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-2.5">
              <Link href={a.href} className="hover:underline">
                {a.text}
              </Link>
              <span className="flex items-center gap-3">
                <Badge variant="outline">{a.status}</Badge>
                <span className="font-mono text-xs text-muted-foreground">{formatAgo(a.at, now)}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Top viewed this week (mock):{" "}
          {d.products
            .filter((p) => p.featured)
            .slice(0, 3)
            .map((p) => p.name)
            .join(", ")}
          . Average order{" "}
          {formatINR(d.orders.reduce((s, o) => s + o.totals.total, 0) / Math.max(1, d.orders.length))}.
        </p>
      </section>
    </div>
  );
}
