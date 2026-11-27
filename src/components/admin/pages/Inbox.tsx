"use client";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/admin/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/admin/ui/table";
import { cn } from "@/lib/cn";
import { formatAgo, formatDate, formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useData } from "../AdminData";
import { PageHeader } from "../kit";

export type InboxKind = "orders" | "quotes" | "rentals" | "trade-ins";
const STATUSES: Record<InboxKind, string[]> = {
  orders: ["new", "paid", "packed", "shipped", "delivered", "cancelled"],
  quotes: ["new", "replied", "won", "lost"],
  rentals: ["requested", "confirmed", "out", "returned", "cancelled"],
  "trade-ins": ["new", "inspecting", "offered", "accepted", "declined"],
};
type Item = {
  id: string;
  status: string;
  customer: { name: string; email: string; phone: string; city: string };
  title: string;
  amount?: number;
  at?: string;
  detail: React.ReactNode;
};

export function Inbox({ kind }: { kind: InboxKind }) {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [open, setOpen] = useState<Item | null>(null);
  const [filter, setFilter] = useState("");
  const name = (vid: string) => {
    const p = d.products.find((x) => x.variants.some((v) => v.id === vid));
    return p ? `${p.name} (${p.variants.find((v) => v.id === vid)?.label})` : vid;
  };
  const lines = (items: { variantId: string; qty: number; price: number }[]) => (
    <ul className="divide-y text-sm">
      {items.map((l, i) => (
        <li key={i} className="flex justify-between gap-3 py-2">
          <span>
            {l.qty} x {name(l.variantId)}
          </span>
          <span className="font-mono">{formatINR(l.price * l.qty)}</span>
        </li>
      ))}
    </ul>
  );

  const items: Item[] =
    kind === "orders"
      ? d.orders.map((o) => ({
          id: o.id,
          status: o.status,
          customer: o.customer,
          title: o.number,
          amount: o.totals.total,
          at: o.createdAt,
          detail: lines(o.items),
        }))
      : kind === "quotes"
        ? d.quotes.map((q) => ({
            id: q.id,
            status: q.status,
            customer: q.customer,
            title: q.message,
            amount: q.items.reduce((s, l) => s + l.price * l.qty, 0),
            at: q.createdAt,
            detail: lines(q.items),
          }))
        : kind === "rentals"
          ? d.rentals.map((r) => ({
              id: r.id,
              status: r.status,
              customer: r.customer,
              title: d.products.find((p) => p.id === r.productId)?.name ?? r.productId,
              amount: r.deposit,
              at: r.from,
              detail: (
                <p className="text-sm">
                  {formatDate(r.from)} to {formatDate(r.to)}, deposit {formatINR(r.deposit)}
                </p>
              ),
            }))
          : d.tradeIns.map((t) => ({
              id: t.id,
              status: t.status,
              customer: t.customer,
              title: t.item,
              amount: t.estimate[1],
              detail: (
                <p className="text-sm">
                  Condition: {t.condition}. Estimate {formatINR(t.estimate[0])} to {formatINR(t.estimate[1])}.{" "}
                  {t.photos.length} photos.
                </p>
              ),
            }));
  const rows = items.filter((i) => !filter || i.status === filter);
  const setStatus = (id: string, status: string) => {
    set((s) => ({ status: { ...s.status, [id]: status } }));
    setOpen((o) => (o && o.id === id ? { ...o, status } : o));
  };

  const quoteToOrder = (it: Item) => {
    const q = d.quotes.find((x) => x.id === it.id);
    if (!q) return;
    const total = q.items.reduce((s, l) => s + l.price * l.qty, 0);
    const gst = Math.round(total - total / (1 + d.settings.gstPercent / 100));
    set((s) => ({
      status: { ...s.status, [q.id]: "won" },
      added: {
        ...s.added,
        orders: [
          {
            id: `o-from-${q.id}`,
            number: `AC-Q${q.id.slice(-4)}`,
            customer: q.customer,
            items: q.items,
            totals: { subtotal: total - gst, gst, shipping: 0, total },
            status: "new",
            createdAt: new Date().toISOString(),
          },
          ...s.added.orders,
        ],
      },
    }));
    setOpen(null);
  };

  return (
    <div>
      <PageHeader
        title="Inbox"
        sub="Everything customers sent from the storefront lands here, including during this demo."
      />
      <nav aria-label="Inbox sections" className="mb-4 flex flex-wrap gap-1">
        {(["orders", "quotes", "rentals", "trade-ins"] as const).map((k) => (
          <Button key={k} variant={k === kind ? "secondary" : "ghost"} size="sm" asChild>
            <Link href={`/admin/${k}`} aria-current={k === kind ? "page" : undefined} className="capitalize">
              {k.replace("-", " ")}
            </Link>
          </Button>
        ))}
      </nav>
      <div className="mb-4 flex flex-wrap gap-1">
        {["", ...STATUSES[kind]].map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
            className={cn(
              "rounded-full border px-3 py-1 text-xs",
              filter === s && "border-foreground bg-secondary",
            )}
          >
            {s || "all"} ({items.filter((i) => !s || i.status === s).length})
          </button>
        ))}
      </div>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="text-right">When</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((it) => (
              <TableRow key={it.id} className="cursor-pointer" onClick={() => setOpen(it)}>
                <TableCell className="max-w-72 truncate">
                  <button
                    type="button"
                    className="text-left font-medium hover:underline"
                    onClick={() => setOpen(it)}
                  >
                    {it.title}
                  </button>
                  {it.id.includes("-web-") && <Badge className="ml-2">from site</Badge>}
                </TableCell>
                <TableCell>{it.customer.name}</TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <select
                    aria-label={`Status of ${it.title}`}
                    value={it.status}
                    onChange={(e) => setStatus(it.id, e.target.value)}
                    className="h-8 rounded-sm border bg-card px-2 text-xs"
                  >
                    {STATUSES[kind].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {it.amount ? formatINR(it.amount) : "—"}
                </TableCell>
                <TableCell className="text-right font-mono text-xs text-muted-foreground">
                  {it.at ? formatAgo(it.at, d.now) : ""}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="admin w-full sm:max-w-md">
          {open && (
            <>
              <SheetHeader>
                <SheetTitle>{open.title}</SheetTitle>
              </SheetHeader>
              <div className="space-y-5 px-4">
                <div className="text-sm">
                  <p className="font-medium">{open.customer.name}</p>
                  <p className="text-muted-foreground">
                    {open.customer.email} / {open.customer.phone}{" "}
                    {open.customer.city && `/ ${open.customer.city}`}
                  </p>
                </div>
                {open.detail}
                <div className="flex flex-wrap gap-2">
                  <Button asChild>
                    <a
                      href={`https://wa.me/${open.customer.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${open.customer.name.split(" ")[0]}, this is ${d.settings.storeName} about ${open.title}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Reply on WhatsApp
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a
                      href={`mailto:${open.customer.email}?subject=${encodeURIComponent(`${d.settings.storeName}: ${open.title}`)}`}
                    >
                      Email
                    </a>
                  </Button>
                  {kind === "quotes" && open.status !== "won" && (
                    <Button variant="outline" onClick={() => quoteToOrder(open)}>
                      Convert to order
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
