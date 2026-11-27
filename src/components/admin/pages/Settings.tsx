"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Switch } from "@/components/admin/ui/switch";
import { Textarea } from "@/components/admin/ui/textarea";
import type { MountCompat, SiteSettings, SpecField, SpecTemplate, User } from "@/lib/data/schemas";
import { useAdmin } from "@/lib/store/admin";
import { useData } from "../AdminData";
import { Bars, Field, PageHeader, Stat, selectCls } from "../kit";

export function SettingsPage() {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [s, setS] = useState<SiteSettings>(d.settings);
  const [saved, setSaved] = useState(false);
  const up = (patch: Partial<SiteSettings>) => (setS({ ...s, ...patch }), setSaved(false));
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Settings"
        actions={
          <Button onClick={() => (set(() => ({ settings: s })), setSaved(true))}>
            {saved ? "Saved" : "Save settings"}
          </Button>
        }
      />
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Store name" htmlFor="s-n">
          <Input id="s-n" value={s.storeName} onChange={(e) => up({ storeName: e.target.value })} />
        </Field>
        <Field label="Tagline" htmlFor="s-t">
          <Input id="s-t" value={s.tagline} onChange={(e) => up({ tagline: e.target.value })} />
        </Field>
        <div className="md:col-span-2">
          <Field label="Address" htmlFor="s-a">
            <Textarea id="s-a" value={s.address} onChange={(e) => up({ address: e.target.value })} />
          </Field>
        </div>
        <Field label="Phones (comma separated)" htmlFor="s-p">
          <Input
            id="s-p"
            value={s.phones.join(", ")}
            onChange={(e) => up({ phones: e.target.value.split(",").map((x) => x.trim()) })}
          />
        </Field>
        <Field label="WhatsApp number (country code, digits only)" htmlFor="s-w">
          <Input
            id="s-w"
            inputMode="numeric"
            value={s.whatsapp}
            onChange={(e) => up({ whatsapp: e.target.value.replace(/\D/g, "") })}
          />
        </Field>
        <Field label="GST %" htmlFor="s-g">
          <Input
            id="s-g"
            type="number"
            value={s.gstPercent}
            onChange={(e) => up({ gstPercent: Number(e.target.value) })}
          />
        </Field>
        <Field label="Free delivery above (rupees)" htmlFor="s-f">
          <Input
            id="s-f"
            type="number"
            value={s.delivery.freeAbove}
            onChange={(e) => up({ delivery: { ...s.delivery, freeAbove: Number(e.target.value) } })}
          />
        </Field>
        <Field label="Delivery fee (rupees)" htmlFor="s-df">
          <Input
            id="s-df"
            type="number"
            value={s.delivery.fee}
            onChange={(e) => up({ delivery: { ...s.delivery, fee: Number(e.target.value) } })}
          />
        </Field>
        <Field label="EMI interest (% per year)" htmlFor="s-e">
          <Input
            id="s-e"
            type="number"
            value={s.emi.annualRate}
            onChange={(e) => up({ emi: { ...s.emi, annualRate: Number(e.target.value) } })}
          />
        </Field>
        <Field label="GSTIN" htmlFor="s-gst">
          <Input
            id="s-gst"
            value={s.legal.gstin}
            onChange={(e) => up({ legal: { ...s.legal, gstin: e.target.value } })}
            className="font-mono"
          />
        </Field>
        {s.hours.map((h, i) => (
          <Field key={i} label={`Hours: ${h.days}`} htmlFor={`s-h${i}`}>
            <Input
              id={`s-h${i}`}
              value={h.time}
              onChange={(e) =>
                up({ hours: s.hours.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })
              }
            />
          </Field>
        ))}
      </div>
    </div>
  );
}

export function UsersPage() {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [users, setUsers] = useState<User[]>(d.users);
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Users"
        sub="Owner: everything. Staff: no price edits. Editor: journal only. Use “View as” at the top to try each role."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                setUsers([
                  ...users,
                  { id: `u-${Date.now()}`, name: "New user", email: "new@example.com", role: "staff" },
                ])
              }
            >
              Add user
            </Button>
            <Button onClick={() => set(() => ({ users }))}>Save</Button>
          </>
        }
      />
      <ul className="divide-y rounded-md border bg-card">
        {users.map((u, i) => (
          <li key={u.id} className="grid items-center gap-3 p-3 md:grid-cols-[1fr_1fr_10rem]">
            <Input
              aria-label="Name"
              value={u.name}
              onChange={(e) => setUsers(users.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
            />
            <Input
              aria-label="Email"
              type="email"
              value={u.email}
              onChange={(e) => setUsers(users.map((x, j) => (j === i ? { ...x, email: e.target.value } : x)))}
            />
            <select
              aria-label="Role"
              className={selectCls}
              value={u.role}
              onChange={(e) =>
                setUsers(users.map((x, j) => (j === i ? { ...x, role: e.target.value as User["role"] } : x)))
              }
            >
              <option value="owner">Owner</option>
              <option value="staff">Staff</option>
              <option value="editor">Editor</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}

// deterministic mock series so the demo looks the same every time
const series = (seed: number, n: number, base: number) =>
  Array.from({ length: n }, (_, i) => Math.round(base * (0.7 + ((Math.sin(seed + i * 1.7) + 1) / 2) * 0.6)));

export function Analytics() {
  const d = useData();
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const visits = series(3, 7, 820);
  const top = d.products.filter((p) => p.featured).slice(0, 6);
  const views = series(9, top.length, 300);
  const won = d.quotes.filter((q) => q.status === "won").length;
  return (
    <div>
      <PageHeader
        title="Analytics"
        sub="Mock data in Phase 1. Phase 3 connects Vercel Analytics and the order database."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Visits, 7 days" value={visits.reduce((a, b) => a + b, 0).toLocaleString("en-IN")} />
        <Stat label="Product views" value={views.reduce((a, b) => a + b, 0).toLocaleString("en-IN")} />
        <Stat label="Quote conversion" value={`${Math.round((won / Math.max(1, d.quotes.length)) * 100)}%`} />
        <Stat label="Zero-result searches" value={3} tone="warn" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-md border bg-card p-5">
          <Bars label="Visits per day" data={days.map((k, i) => ({ k, v: visits[i] }))} />
        </section>
        <section className="rounded-md border bg-card p-5">
          <Bars
            label="Product views, featured items"
            data={top.map((p, i) => ({ k: p.name.split(" ").slice(-2).join(" "), v: views[i] }))}
          />
        </section>
        <section className="rounded-md border bg-card p-5 xl:col-span-2">
          <h2 className="mb-3 text-sm font-medium">Searches with no results</h2>
          <ul className="divide-y text-sm">
            {[
              ["hasselblad x2d", 14],
              ["leica q3", 9],
              ["sony 200-600", 6],
            ].map(([t, n]) => (
              <li key={t} className="flex justify-between py-2">
                <span className="font-mono">{t}</span>
                <span className="text-muted-foreground">{n} searches, consider stocking</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function Media() {
  const media = useAdmin((s) => s.media);
  const set = useAdmin((s) => s.set);
  const [type, setType] = useState("");
  return (
    <div>
      <PageHeader
        title="Media"
        sub="Phase 1 keeps uploads in this browser session only. Phase 2 stores them in Vercel Blob."
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="inline-flex h-9 cursor-pointer items-center rounded-md border bg-card px-3 text-sm hover:bg-secondary">
          Upload files
          <input
            type="file"
            multiple
            accept="image/*,.glb,model/gltf-binary"
            hidden
            onChange={(e) => {
              const files = [...(e.target.files ?? [])];
              set((s) => ({
                media: [
                  ...s.media,
                  ...files.map((f) => ({
                    id: `m-${Date.now()}-${f.name}`,
                    url: URL.createObjectURL(f),
                    alt: "",
                    name: f.name,
                    type: f.name.endsWith(".glb") ? "glb" : /^frame_\d+/.test(f.name) ? "sequence" : "image",
                  })),
                ],
              }));
            }}
          />
        </label>
        <select
          aria-label="Type"
          className={`${selectCls} max-w-40`}
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All types</option>
          <option value="image">Images</option>
          <option value="360">360 sets</option>
          <option value="glb">3D models</option>
          <option value="sequence">Sequences</option>
        </select>
      </div>
      {media.length === 0 ? (
        <p className="rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">
          No uploads yet. Product photos, 360 sets, .glb models and hero frames all live here.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {media
            .filter((m) => !type || m.type === type)
            .map((m) => (
              <li key={m.id} className="rounded-md border bg-card p-3">
                {m.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
                  <img
                    src={m.url}
                    alt={m.alt || m.name}
                    width={300}
                    height={225}
                    className="aspect-[4/3] w-full rounded-sm object-cover"
                  />
                ) : (
                  <div className="grid aspect-[4/3] place-items-center rounded-sm bg-secondary font-mono text-xs uppercase">
                    {m.type}
                  </div>
                )}
                <p className="mt-2 truncate text-xs text-muted-foreground">{m.name}</p>
                <Input
                  aria-label={`Alt text for ${m.name}`}
                  placeholder="Alt text: what is in the photo…"
                  value={m.alt}
                  onChange={(e) =>
                    set((s) => ({
                      media: s.media.map((x) => (x.id === m.id ? { ...x, alt: e.target.value } : x)),
                    }))
                  }
                  className="mt-2"
                />
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

export function Specs() {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [tpls, setTpls] = useState<SpecTemplate[]>(d.templates);
  const [cat, setCat] = useState(d.categories[0]?.id);
  const tplId = d.categories.find((c) => c.id === cat)?.specTemplateId;
  const tpl = tpls.find((t) => t.id === tplId);
  const upField = (i: number, patch: Partial<SpecField>) =>
    setTpls(
      tpls.map((t) =>
        t.id === tplId ? { ...t, fields: t.fields.map((f, j) => (j === i ? { ...f, ...patch } : f)) } : t,
      ),
    );
  return (
    <div>
      <PageHeader
        title="Spec templates"
        sub="Fields per category drive the product editor, spec table and compare page."
        actions={<Button onClick={() => set(() => ({ specTemplates: tpls }))}>Save templates</Button>}
      />
      <select
        aria-label="Category"
        className={`${selectCls} mb-4 max-w-xs`}
        value={cat}
        onChange={(e) => setCat(e.target.value)}
      >
        {d.categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      {tpl && (
        <div className="overflow-x-auto rounded-md border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr>
                {["Label", "Key", "Type", "Unit", "Group", "In compare"].map((h) => (
                  <th key={h} className="px-3 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tpl.fields.map((f, i) => (
                <tr key={f.key} className="border-b last:border-0">
                  <td className="p-2">
                    <Input
                      aria-label={`Label for ${f.key}`}
                      value={f.label}
                      onChange={(e) => upField(i, { label: e.target.value })}
                    />
                  </td>
                  <td className="p-2 font-mono text-xs">{f.key}</td>
                  <td className="p-2">
                    <select
                      aria-label={`Type for ${f.key}`}
                      className={selectCls}
                      value={f.type}
                      onChange={(e) => upField(i, { type: e.target.value as SpecField["type"] })}
                    >
                      {["text", "number", "bool", "select"].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">
                    <Input
                      aria-label={`Unit for ${f.key}`}
                      value={f.unit ?? ""}
                      onChange={(e) => upField(i, { unit: e.target.value || undefined })}
                      className="w-20"
                    />
                  </td>
                  <td className="p-2">
                    <Input
                      aria-label={`Group for ${f.key}`}
                      value={f.group}
                      onChange={(e) => upField(i, { group: e.target.value })}
                    />
                  </td>
                  <td className="p-2">
                    <Switch
                      aria-label={`Show ${f.key} in compare`}
                      checked={f.showInCompare}
                      onCheckedChange={(v) => upField(i, { showInCompare: v })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function Taxonomy({ tab }: { tab: "categories" | "brands" | "mounts" }) {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [cats, setCats] = useState(d.categories);
  const [brands, setBrands] = useState(d.brands);
  const [compat, setCompat] = useState<MountCompat[]>(d.compat);
  const cell = (lens: string, body: string) =>
    compat.find((c) => c.lensMountId === lens && c.bodyMountId === body);
  const setCell = (lens: string, body: string, af: string, adapter?: string) =>
    setCompat([
      ...compat.filter((c) => !(c.lensMountId === lens && c.bodyMountId === body)),
      ...(af
        ? [
            {
              lensMountId: lens,
              bodyMountId: body,
              af: af as MountCompat["af"],
              adapter: lens === body ? undefined : (adapter ?? cell(lens, body)?.adapter ?? "Adapter"),
            },
          ]
        : []),
    ]);
  return (
    <div>
      <PageHeader
        title="Taxonomy"
        actions={
          <Button onClick={() => set(() => ({ categories: cats, brands, mountCompat: compat }))}>Save</Button>
        }
      />
      <nav aria-label="Taxonomy" className="mb-6 flex gap-1">
        {(["categories", "brands", "mounts"] as const).map((t) => (
          <Button key={t} variant={t === tab ? "secondary" : "ghost"} size="sm" asChild>
            <Link href={`/admin/${t}`} className="capitalize">
              {t}
            </Link>
          </Button>
        ))}
      </nav>
      {tab === "categories" && (
        <ul className="max-w-xl divide-y rounded-md border bg-card">
          {cats.map((c, i) => (
            <li key={c.id} className="flex items-center gap-3 p-3">
              <Input
                aria-label={`Name for ${c.slug}`}
                value={c.name}
                onChange={(e) => setCats(cats.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
              />
              <span className="font-mono text-xs text-muted-foreground">/{c.slug}</span>
            </li>
          ))}
        </ul>
      )}
      {tab === "brands" && (
        <ul className="max-w-xl divide-y rounded-md border bg-card">
          {brands.map((b, i) => (
            <li key={b.id} className="flex items-center gap-3 p-3">
              <Input
                aria-label={`Name for ${b.slug}`}
                value={b.name}
                onChange={(e) =>
                  setBrands(brands.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                }
              />
              <label className="flex shrink-0 items-center gap-2 text-sm">
                <Switch
                  checked={b.authorised}
                  onCheckedChange={(v) =>
                    setBrands(brands.map((x, j) => (j === i ? { ...x, authorised: v } : x)))
                  }
                />
                Authorised
              </label>
            </li>
          ))}
        </ul>
      )}
      {tab === "mounts" && (
        <div className="overflow-x-auto rounded-md border bg-card p-4">
          <p className="mb-4 text-sm text-muted-foreground">
            Rows: lens mount. Columns: camera body mount. Drives Mount Finder, Kit Builder and “Goes great
            with”.
          </p>
          <table className="text-sm">
            <thead>
              <tr>
                <th className="p-2 text-left text-xs font-medium text-muted-foreground">Lens \ Body</th>
                {d.mounts.map((m) => (
                  <th key={m.id} className="p-2 text-left font-medium">
                    {m.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.mounts.map((lens) => (
                <tr key={lens.id} className="border-t">
                  <th className="p-2 text-left font-medium">{lens.name}</th>
                  {d.mounts.map((body) => {
                    const c = cell(lens.id, body.id);
                    return (
                      <td key={body.id} className="space-y-1 p-2 align-top">
                        <select
                          aria-label={`${lens.name} lenses on ${body.name}`}
                          className={selectCls}
                          value={c?.af ?? ""}
                          onChange={(e) => setCell(lens.id, body.id, e.target.value)}
                        >
                          <option value="">Not compatible</option>
                          <option value="full">Full AF</option>
                          <option value="limited">Limited AF</option>
                          <option value="manual">Manual only</option>
                        </select>
                        {c && lens.id !== body.id && (
                          <Input
                            aria-label="Adapter"
                            value={c.adapter ?? ""}
                            onChange={(e) => setCell(lens.id, body.id, c.af, e.target.value)}
                            className="h-8 text-xs"
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
