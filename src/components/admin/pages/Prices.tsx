"use client";
import Papa from "papaparse";
import { useMemo, useRef, useState } from "react";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/admin/ui/sheet";
import { Sparkline } from "@/components/store/product/Sparkline";
import { cn } from "@/lib/cn";
import { ageDays, formatAgo, formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useData } from "../AdminData";
import { PageHeader, selectCls } from "../kit";

type Row = {
  variantId: string;
  sku: string;
  name: string;
  label: string;
  category: string;
  price: number;
  mrp?: number;
  stock: number;
  verifiedAt: string;
};
type Diff = { row: Row; price: number; stock?: number; jump: number };

export function Prices() {
  const d = useData();
  const a = useAdmin();
  const canPrice = a.role === "owner";
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [pct, setPct] = useState("");
  const [diff, setDiff] = useState<Diff[] | null>(null);
  const [historyFor, setHistoryFor] = useState<Row | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const file = useRef<HTMLInputElement>(null);
  const [now] = useState(() => Date.now()); // admin renders client-only (behind the login gate)

  const all: Row[] = useMemo(
    () =>
      d.products.flatMap((p) =>
        p.variants.map((v) => ({
          variantId: v.id,
          sku: v.sku,
          name: p.name,
          label: v.label,
          category: p.categoryId,
          price: v.price.price,
          mrp: v.price.mrp,
          stock: v.stock,
          verifiedAt: v.price.verifiedAt,
        })),
      ),
    [d.products],
  );
  const rows = all.filter(
    (r) => (!cat || r.category === cat) && `${r.name} ${r.sku}`.toLowerCase().includes(q.toLowerCase()),
  );

  const commit = (r: Row, field: "price" | "stock", raw: string) => {
    const n = Math.round(Number(raw));
    setDrafts((x) => {
      const { [`${r.variantId}:${field}`]: _, ...rest } = x;
      void _;
      return rest;
    });
    if (!raw || Number.isNaN(n) || n < 0) return;
    if (field === "price" && n !== r.price) a.setPrice(r.variantId, { price: n });
    if (field === "stock" && n !== r.stock) a.set((s) => ({ stock: { ...s.stock, [r.variantId]: n } }));
  };

  // spreadsheet keys: Enter/ArrowDown next row, ArrowUp previous row, same column
  const onKey = (e: React.KeyboardEvent<HTMLInputElement>, i: number, col: string) => {
    const dir = e.key === "ArrowDown" || e.key === "Enter" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    e.currentTarget.blur();
    document.querySelector<HTMLInputElement>(`[data-cell="${i + dir}:${col}"]`)?.focus();
  };

  const bulk = () => {
    const p = Number(pct);
    if (!p || !canPrice) return;
    rows.forEach((r) =>
      a.setPrice(r.variantId, { price: Math.round((r.price * (1 + p / 100)) / 10) * 10 - 1 }, "manual"),
    );
    setPct("");
  };

  const exportCsv = () => {
    const csv = Papa.unparse(
      rows.map(({ sku, name, label, price, mrp, stock, verifiedAt }) => ({
        sku,
        name,
        variant: label,
        price,
        mrp: mrp ?? "",
        stock,
        verifiedAt,
      })),
    );
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `prices-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importCsv = (f: File) =>
    Papa.parse<Record<string, string>>(f, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const out: Diff[] = [];
        for (const r of res.data) {
          const row = all.find((x) => x.sku === r.sku?.trim());
          const price = Number(r.price);
          if (!row || !price) continue;
          const stock = r.stock !== undefined && r.stock !== "" ? Number(r.stock) : undefined;
          if (price !== row.price || (stock !== undefined && stock !== row.stock))
            out.push({ row, price, stock, jump: (price - row.price) / row.price });
        }
        setDiff(out);
      },
    });

  return (
    <div>
      <PageHeader
        title="Prices & stock"
        sub="Edit inline: Enter or arrows move down the column. Every change stamps the price as verified now."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}>
              Export CSV
            </Button>
            <Button variant="outline" disabled={!canPrice} onClick={() => file.current?.click()}>
              Import CSV
            </Button>
            <input
              ref={file}
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])}
            />
            <Button
              disabled={!canPrice}
              onClick={() => rows.forEach((r) => a.setPrice(r.variantId, {}, "manual"))}
              title="Stamp every visible price as checked today"
            >
              Mark all verified
            </Button>
          </>
        }
      />
      {!canPrice && (
        <p className="mb-4 text-sm text-destructive">
          Viewing as staff: prices are read-only, stock is editable.
        </p>
      )}

      {diff && (
        <section className="mb-6 rounded-md border bg-card p-5" aria-label="CSV import preview">
          <h2 className="font-medium">Import preview: {diff.length} changes</h2>
          <p className="text-sm text-muted-foreground">
            Rows with a jump over 15% are flagged. Nothing changes until you apply.
          </p>
          <ul className="mt-3 max-h-64 divide-y overflow-y-auto text-sm">
            {diff.map((x) => (
              <li key={x.row.variantId} className="flex items-center justify-between gap-3 py-2">
                <span className="truncate">
                  {x.row.name} <span className="text-muted-foreground">({x.row.label})</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                  {formatINR(x.row.price)} → {formatINR(x.price)}
                  {Math.abs(x.jump) > 0.15 && (
                    <Badge variant="destructive">{Math.round(x.jump * 100)}%</Badge>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            <Button
              onClick={() => {
                diff.forEach((x) => {
                  a.setPrice(x.row.variantId, { price: x.price }, "csv");
                  if (x.stock !== undefined)
                    a.set((s) => ({ stock: { ...s.stock, [x.row.variantId]: x.stock! } }));
                });
                setDiff(null);
              }}
            >
              Apply {diff.length} changes
            </Button>
            <Button variant="outline" onClick={() => setDiff(null)}>
              Discard
            </Button>
          </div>
        </section>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          placeholder="Search name or SKU…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
          aria-label="Search"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className={`${selectCls} max-w-[12rem]`}
          aria-label="Category"
        >
          <option value="">All categories</option>
          {d.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <form
          className="ml-auto flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            bulk();
          }}
        >
          <label htmlFor="pct" className="text-sm text-muted-foreground">
            Bulk change {rows.length} rows by
          </label>
          <Input
            id="pct"
            type="number"
            step="0.5"
            placeholder="%"
            value={pct}
            onChange={(e) => setPct(e.target.value)}
            className="w-20 font-mono"
            disabled={!canPrice}
          />
          <Button type="submit" variant="outline" disabled={!canPrice || !pct}>
            Apply %
          </Button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-md border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">SKU</th>
              <th className="px-3 py-2 font-medium">Product</th>
              <th className="px-3 py-2 text-right font-medium">Price</th>
              <th className="px-3 py-2 text-right font-medium">Stock</th>
              <th className="px-3 py-2 font-medium">Verified</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const age = ageDays(r.verifiedAt, now);
              return (
                <tr key={r.variantId} className="border-b last:border-0 hover:bg-secondary/50">
                  <td className="px-3 py-1.5 font-mono text-xs">{r.sku}</td>
                  <td className="px-3 py-1.5">
                    {r.name}{" "}
                    <span className="text-muted-foreground">{r.label !== "Standard" && `/ ${r.label}`}</span>
                  </td>
                  {(["price", "stock"] as const).map((col) => (
                    <td key={col} className="px-1 py-1 text-right">
                      <input
                        data-cell={`${i}:${col}`}
                        aria-label={`${col} for ${r.name} ${r.label}`}
                        type="number"
                        inputMode="numeric"
                        disabled={col === "price" && !canPrice}
                        value={drafts[`${r.variantId}:${col}`] ?? String(r[col])}
                        onChange={(e) =>
                          setDrafts((x) => ({ ...x, [`${r.variantId}:${col}`]: e.target.value }))
                        }
                        onBlur={(e) => commit(r, col, e.target.value)}
                        onKeyDown={(e) => onKey(e, i, col)}
                        className={cn(
                          "h-8 rounded-sm border border-transparent bg-transparent px-2 text-right font-mono tabular-nums hover:border-border focus:border-foreground focus:bg-card",
                          col === "price" ? "w-28" : "w-16",
                          col === "stock" && r.stock <= 2 && "text-[#a86a0c]",
                        )}
                      />
                    </td>
                  ))}
                  <td
                    className={cn(
                      "px-3 py-1.5 font-mono text-xs",
                      age > 30 ? "text-destructive" : age > 7 ? "text-[#a86a0c]" : "text-muted-foreground",
                    )}
                  >
                    {formatAgo(r.verifiedAt, now)}
                  </td>
                  <td className="px-3 py-1.5 text-right">
                    <Button variant="ghost" size="sm" onClick={() => setHistoryFor(r)}>
                      History
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Sheet open={!!historyFor} onOpenChange={(o) => !o && setHistoryFor(null)}>
        <SheetContent className="admin w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{historyFor?.name}</SheetTitle>
          </SheetHeader>
          {historyFor && (
            <div className="space-y-4 px-4">
              <div className="rounded-md bg-ink p-4 text-bone">
                <Sparkline points={d.history.filter((h) => h.variantId === historyFor.variantId)} />
              </div>
              <ul className="divide-y text-sm">
                {d.history
                  .filter((h) => h.variantId === historyFor.variantId)
                  .sort((x, y) => y.at.localeCompare(x.at))
                  .map((h, i) => (
                    <li key={i} className="flex justify-between py-2">
                      <span className="text-muted-foreground">
                        {new Date(h.at).toLocaleDateString("en-IN")}
                      </span>
                      <span className="font-mono">{formatINR(h.price)}</span>
                      <Badge variant="outline">{h.source}</Badge>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
