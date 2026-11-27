"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/admin/ui/badge";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Switch } from "@/components/admin/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/admin/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/admin/ui/tabs";
import { Textarea } from "@/components/admin/ui/textarea";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductSchematic } from "@/components/store/ProductSchematic";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { Tag } from "@/components/ui/Tag";
import type { ProductListing } from "@/lib/data/schemas";
import { formatINR, sensorLabel } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useData } from "../AdminData";
import { Field, PageHeader, selectCls } from "../kit";

export function ProductsList() {
  const d = useData();
  const router = useRouter();
  const set = useAdmin((s) => s.set);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const rows = d.products.filter(
    (p) => (!cat || p.categoryId === cat) && p.name.toLowerCase().includes(q.toLowerCase()),
  );

  const create = () => {
    const base = d.products[0];
    const id = `p-new-${Date.now()}`;
    const p: ProductListing = {
      ...base,
      id,
      slug: `new-product-${Date.now()}`,
      name: "New product",
      pitch: "One line in the shop-owner voice.",
      status: "draft",
      featured: false,
      isNew: true,
      showOnHome: false,
      pairings: [],
      variants: base.variants.slice(0, 1).map((v) => ({
        ...v,
        id: `v-${id}`,
        productId: id,
        sku: `NEW-${Date.now() % 10000}`,
        label: "Standard",
        stock: 0,
      })),
    };
    set((s) => ({ newProducts: [...s.newProducts, p] }));
    router.push(`/admin/products/${id}`);
  };

  return (
    <div>
      <PageHeader
        title="Products"
        sub={`${d.products.length} products`}
        actions={<Button onClick={create}>New product</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Input
          placeholder="Search products…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
          aria-label="Search products"
        />
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className={`${selectCls} max-w-xs`}
          aria-label="Category"
        >
          <option value="">All categories</option>
          {d.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <Link href={`/admin/products/${p.id}`} className="font-medium hover:underline">
                    {p.name}
                  </Link>
                  <span className="ml-2 text-xs text-muted-foreground">{p.brand.name}</span>
                </TableCell>
                <TableCell>{d.categories.find((c) => c.id === p.categoryId)?.name}</TableCell>
                <TableCell>
                  <Badge variant={p.status === "published" ? "secondary" : "outline"}>{p.status}</Badge>
                  {p.condition === "used" && (
                    <Badge variant="outline" className="ml-1">
                      used
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {formatINR(p.variants[0]?.price.price ?? 0)}
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {p.variants.reduce((s, v) => s + v.stock, 0)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export function ProductEditor({ id }: { id: string }) {
  const d = useData();
  const a = useAdmin();
  const original = d.products.find((p) => p.id === id);
  const [draft, setDraft] = useState<ProductListing | null>(original ?? null);
  const [saved, setSaved] = useState(false);
  if (!original || !draft) return <p>Product not found.</p>;
  const tpl = d.templates.find(
    (t) => t.id === d.categories.find((c) => c.id === draft.categoryId)?.specTemplateId,
  );
  const up = (patch: Partial<ProductListing>) => {
    setDraft({ ...draft, ...patch });
    setSaved(false);
  };
  const upVariant = (vid: string, patch: { price?: number; mrp?: number; stock?: number; label?: string }) =>
    up({
      variants: draft.variants.map((v) =>
        v.id === vid
          ? {
              ...v,
              label: patch.label ?? v.label,
              stock: patch.stock ?? v.stock,
              price: { ...v.price, price: patch.price ?? v.price.price, mrp: patch.mrp ?? v.price.mrp },
            }
          : v,
      ),
    });
  const canPrice = a.role === "owner";
  const isNew = original.id.startsWith("p-new-");

  const save = () => {
    const { variants, brand: _b, mount: _m, ...rest } = draft;
    void _b;
    void _m;
    a.set((s) =>
      isNew
        ? { newProducts: s.newProducts.map((p) => (p.id === draft.id ? draft : p)) }
        : { products: { ...s.products, [draft.id]: rest } },
    );
    variants.forEach((v) => {
      const o = original.variants.find((x) => x.id === v.id);
      if (canPrice && o && (o.price.price !== v.price.price || o.price.mrp !== v.price.mrp))
        a.setPrice(v.id, { price: v.price.price, mrp: v.price.mrp });
      if (o && o.stock !== v.stock) a.set((s) => ({ stock: { ...s.stock, [v.id]: v.stock } }));
    });
    setSaved(true);
  };

  // draft prices must win over saved admin overrides in the preview, so give them a preview-only id
  const preview = {
    ...draft,
    brand: d.brands.find((b) => b.id === draft.brandId) ?? draft.brand,
    variants: draft.variants.map((v) => ({ ...v, price: { ...v.price, variantId: `${v.id}:draft` } })),
  };

  return (
    <div>
      <PageHeader
        title={draft.name}
        sub={`${draft.status} / ${preview.brand.name} / /product/${draft.slug}`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href={`/product/${draft.slug}`} target="_blank">
                Open on storefront
              </Link>
            </Button>
            <Button onClick={save}>{saved ? "Saved" : "Save changes"}</Button>
          </>
        }
      />
      <div className="grid gap-8 xl:grid-cols-[1fr_26rem]">
        <Tabs defaultValue="basics">
          <TabsList className="flex-wrap">
            {["basics", "media", "specs", "pricing", "variants", "pairings", "seo"].map((t) => (
              <TabsTrigger key={t} value={t} className="capitalize">
                {t === "pricing" ? "Pricing & stock" : t === "seo" ? "SEO" : t}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="basics" className="mt-6 grid content-start gap-5 md:grid-cols-2">
            <Field label="Name" htmlFor="name">
              <Input id="name" value={draft.name} onChange={(e) => up({ name: e.target.value })} />
            </Field>
            <Field label="Slug" htmlFor="slug">
              <Input
                id="slug"
                value={draft.slug}
                onChange={(e) => up({ slug: e.target.value })}
                className="font-mono"
              />
            </Field>
            <div className="md:col-span-2">
              <Field label="Pitch (one line, shop-owner voice)" htmlFor="pitch">
                <Input id="pitch" value={draft.pitch} onChange={(e) => up({ pitch: e.target.value })} />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Description" htmlFor="desc">
                <Textarea
                  id="desc"
                  rows={5}
                  value={draft.description}
                  onChange={(e) => up({ description: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Brand" htmlFor="brand">
              <select
                id="brand"
                className={selectCls}
                value={draft.brandId}
                onChange={(e) => up({ brandId: e.target.value })}
              >
                {d.brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Category" htmlFor="cat">
              <select
                id="cat"
                className={selectCls}
                value={draft.categoryId}
                onChange={(e) => up({ categoryId: e.target.value })}
              >
                {d.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status" htmlFor="status">
              <select
                id="status"
                className={selectCls}
                value={draft.status}
                onChange={(e) => up({ status: e.target.value as ProductListing["status"] })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </Field>
            <Field
              label="Accent colour"
              htmlFor="accent"
              hint="Tints the product hero and spec callout lines only."
            >
              <input
                id="accent"
                type="color"
                value={draft.accentColor ?? "#8a8f98"}
                onChange={(e) => up({ accentColor: e.target.value })}
                className="h-9 w-20 rounded-md border bg-card"
              />
            </Field>
            <div className="flex flex-wrap gap-6 md:col-span-2">
              {(
                [
                  ["showOnHome", "Show on home"],
                  ["featured", "Featured"],
                  ["isNew", "New arrival"],
                  ["priceOnRequest", "Price on request"],
                ] as const
              ).map(([k, l]) => (
                <label key={k} className="flex items-center gap-2 text-sm">
                  <Switch checked={!!draft[k]} onCheckedChange={(v) => up({ [k]: v })} />
                  {l}
                </label>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="media" className="mt-6 space-y-3 text-sm">
            <p>
              {draft.media.images.length} images, {draft.media.model3d ? "3D model attached" : "no 3D model"}.
            </p>
            <p className="text-muted-foreground">
              Until real photos arrive the storefront shows the category line drawing. Upload images in Media,
              then attach them here (Phase 2 stores them in Blob storage).
            </p>
            <Button variant="outline" asChild>
              <Link href="/admin/media">Open media library</Link>
            </Button>
          </TabsContent>

          <TabsContent value="specs" className="mt-6 grid content-start gap-4 md:grid-cols-2">
            {tpl?.fields.map((f) => (
              <Field
                key={f.key}
                label={`${f.label}${f.unit ? ` (${f.unit})` : ""}`}
                htmlFor={`spec-${f.key}`}
                hint={f.group}
              >
                {f.type === "bool" ? (
                  <Switch
                    id={`spec-${f.key}`}
                    checked={!!draft.specs[f.key]}
                    onCheckedChange={(v) => up({ specs: { ...draft.specs, [f.key]: v } })}
                  />
                ) : f.type === "select" ? (
                  <select
                    id={`spec-${f.key}`}
                    className={selectCls}
                    value={String(draft.specs[f.key] ?? "")}
                    onChange={(e) => up({ specs: { ...draft.specs, [f.key]: e.target.value } })}
                  >
                    <option value="">—</option>
                    {f.options?.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id={`spec-${f.key}`}
                    type={f.type === "number" ? "number" : "text"}
                    value={String(draft.specs[f.key] ?? "")}
                    onChange={(e) =>
                      up({
                        specs: {
                          ...draft.specs,
                          [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value,
                        },
                      })
                    }
                  />
                )}
              </Field>
            ))}
          </TabsContent>

          <TabsContent value="pricing" className="mt-6 space-y-4">
            {!canPrice && (
              <p className="text-sm text-destructive">Your role can update stock but not prices.</p>
            )}
            {draft.variants.map((v) => (
              <div key={v.id} className="grid items-end gap-3 rounded-md border bg-card p-4 md:grid-cols-4">
                <p className="text-sm font-medium md:col-span-4">
                  {v.label} <span className="font-mono text-xs text-muted-foreground">{v.sku}</span>
                </p>
                <Field label="Price (incl. GST)" htmlFor={`p-${v.id}`}>
                  <Input
                    id={`p-${v.id}`}
                    type="number"
                    disabled={!canPrice}
                    value={v.price.price}
                    onChange={(e) => upVariant(v.id, { price: Number(e.target.value) })}
                    className="font-mono"
                  />
                </Field>
                <Field label="MRP" htmlFor={`m-${v.id}`}>
                  <Input
                    id={`m-${v.id}`}
                    type="number"
                    disabled={!canPrice}
                    value={v.price.mrp ?? ""}
                    onChange={(e) => upVariant(v.id, { mrp: Number(e.target.value) || undefined })}
                    className="font-mono"
                  />
                </Field>
                <Field label="Stock" htmlFor={`s-${v.id}`}>
                  <Input
                    id={`s-${v.id}`}
                    type="number"
                    value={v.stock}
                    onChange={(e) => upVariant(v.id, { stock: Number(e.target.value) })}
                    className="font-mono"
                  />
                </Field>
                <Field label="Cost (admin only)" htmlFor={`c-${v.id}`}>
                  <Input id={`c-${v.id}`} disabled value={v.price.cost ?? ""} className="font-mono" />
                </Field>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="variants" className="mt-6 space-y-3">
            {draft.variants.map((v) => (
              <Field key={v.id} label={`Variant label (${v.sku})`} htmlFor={`l-${v.id}`}>
                <Input
                  id={`l-${v.id}`}
                  value={v.label}
                  onChange={(e) => upVariant(v.id, { label: e.target.value })}
                />
              </Field>
            ))}
          </TabsContent>

          <TabsContent value="pairings" className="mt-6">
            <p className="mb-3 text-sm text-muted-foreground">
              Shown under “Goes great with”, after mount-compatible products.
            </p>
            <div className="grid max-h-96 gap-1 overflow-y-auto rounded-md border bg-card p-3 sm:grid-cols-2">
              {d.products
                .filter((p) => p.id !== draft.id && p.condition === "new")
                .map((p) => (
                  <label key={p.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.pairings.includes(p.id)}
                      onChange={() =>
                        up({
                          pairings: draft.pairings.includes(p.id)
                            ? draft.pairings.filter((x) => x !== p.id)
                            : [...draft.pairings, p.id],
                        })
                      }
                    />
                    {p.name}
                  </label>
                ))}
            </div>
          </TabsContent>

          <TabsContent value="seo" className="mt-6 grid content-start gap-4">
            <Field label="SEO title" htmlFor="seo-t" hint={`${(draft.seo?.title ?? draft.name).length}/60`}>
              <Input
                id="seo-t"
                value={draft.seo?.title ?? ""}
                placeholder={draft.name}
                onChange={(e) => up({ seo: { ...draft.seo, title: e.target.value } })}
              />
            </Field>
            <Field
              label="Meta description"
              htmlFor="seo-d"
              hint={`${(draft.seo?.description ?? draft.pitch).length}/155`}
            >
              <Textarea
                id="seo-d"
                value={draft.seo?.description ?? ""}
                placeholder={draft.pitch}
                onChange={(e) => up({ seo: { ...draft.seo, description: e.target.value } })}
              />
            </Field>
          </TabsContent>
        </Tabs>

        <aside aria-label="Live preview" className="xl:sticky xl:top-6 xl:self-start">
          <p className="mb-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
            Live preview / unsaved
          </p>
          <div className="space-y-6 rounded-md bg-ink p-5 text-bone">
            <div>
              <ProductSchematic product={{ ...preview, mountName: preview.mount?.name }} />
              <p className="mt-4 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
                {preview.brand.name}
              </p>
              <p className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em]">{preview.name}</p>
              <p className="mt-2 text-bone/80">{preview.pitch}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {preview.mount && <Tag>{preview.mount.name}</Tag>}
                {preview.sensor && <Tag>{sensorLabel[preview.sensor]}</Tag>}
              </div>
              {preview.variants[0] && (
                <PriceBlock
                  price={preview.variants[0].price}
                  now={d.now}
                  priceOnRequest={preview.priceOnRequest}
                  size="lg"
                  className="mt-4"
                />
              )}
            </div>
            <div className="border-t border-rule pt-5">
              <p className="mb-3 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
                As a card
              </p>
              <ProductCard product={preview} now={d.now} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
