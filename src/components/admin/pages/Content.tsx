"use client";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { GripVertical } from "lucide-react";
import { Reorder } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Switch } from "@/components/admin/ui/switch";
import { Textarea } from "@/components/admin/ui/textarea";
import type { HomeSection, JournalPost, Kit } from "@/lib/data/schemas";
import { formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useData } from "../AdminData";
import { Field, PageHeader, selectCls } from "../kit";

const NAMES: Record<HomeSection["type"], string> = {
  hero: "Hero sequence",
  shootBy: "Shop by what you shoot",
  featured: "Featured gear",
  newArrivals: "New arrivals film strip",
  brands: "Brands rail",
  shotOn: "Shot on",
  kitTeaser: "Kit builder teaser",
  trust: "Trust strip",
};

export function HomeBuilder() {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [list, setList] = useState(() => [...d.home].sort((a, b) => a.order - b.order));
  const [saved, setSaved] = useState(false);
  const hero = list.find((s) => s.type === "hero")!;
  const upHero = (k: string, v: string) => {
    setList(list.map((s) => (s.type === "hero" ? { ...s, config: { ...s.config, [k]: v } } : s)));
    setSaved(false);
  };
  const save = () => {
    set(() => ({ homeSections: list.map((s, i) => ({ ...s, order: i })) }));
    setSaved(true);
  };
  return (
    <div>
      <PageHeader
        title="Home builder"
        sub="Drag to reorder, toggle to hide. Saving updates the storefront home immediately, in every open tab."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/" target="_blank">
                Open home
              </Link>
            </Button>
            <Button onClick={save}>{saved ? "Published" : "Publish changes"}</Button>
          </>
        }
      />
      <div className="grid gap-8 xl:grid-cols-2">
        <Reorder.Group
          axis="y"
          values={list}
          onReorder={(l) => (setList(l), setSaved(false))}
          className="space-y-2"
        >
          {list.map((s, i) => (
            <Reorder.Item
              key={s.id}
              value={s}
              className="flex items-center gap-3 rounded-md border bg-card p-3"
            >
              <GripVertical className="size-4 cursor-grab text-muted-foreground" aria-hidden />
              <span className="w-6 font-mono text-xs text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 text-sm font-medium">{NAMES[s.type]}</span>
              <span className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Move ${NAMES[s.type]} up`}
                  disabled={i === 0}
                  onClick={() => setList(move(list, i, -1))}
                >
                  Up
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Move ${NAMES[s.type]} down`}
                  disabled={i === list.length - 1}
                  onClick={() => setList(move(list, i, 1))}
                >
                  Down
                </Button>
              </span>
              <Switch
                aria-label={`Show ${NAMES[s.type]}`}
                checked={s.enabled}
                onCheckedChange={(v) => (
                  setList(list.map((x) => (x.id === s.id ? { ...x, enabled: v } : x))),
                  setSaved(false)
                )}
              />
            </Reorder.Item>
          ))}
        </Reorder.Group>
        <section className="space-y-4 rounded-md border bg-card p-5">
          <h2 className="font-medium">Hero copy</h2>
          <p className="text-sm text-muted-foreground">
            Live HTML over the render, never baked into the image.
          </p>
          <Field label="Eyebrow" htmlFor="h-e">
            <Input
              id="h-e"
              value={String(hero.config.eyebrow ?? "")}
              onChange={(e) => upHero("eyebrow", e.target.value)}
            />
          </Field>
          <Field label="Headline" htmlFor="h-h">
            <Input
              id="h-h"
              value={String(hero.config.headline ?? "")}
              onChange={(e) => upHero("headline", e.target.value)}
            />
          </Field>
          <Field label="Supporting line" htmlFor="h-s">
            <Textarea
              id="h-s"
              rows={3}
              value={String(hero.config.sub ?? "")}
              onChange={(e) => upHero("sub", e.target.value)}
            />
          </Field>
          <p className="text-sm text-muted-foreground">
            Featured gear comes from the Featured switch on each product.{" "}
            <Link href="/admin/products" className="underline">
              Products
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
const move = <T,>(xs: T[], i: number, d: number) => {
  const out = [...xs];
  [out[i], out[i + d]] = [out[i + d], out[i]];
  return out;
};

export function Kits() {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [kits, setKits] = useState<Kit[]>(d.kits);
  const [open, setOpen] = useState(kits[0]?.id);
  const k = kits.find((x) => x.id === open);
  const up = (patch: Partial<Kit>) => setKits(kits.map((x) => (x.id === open ? { ...x, ...patch } : x)));
  const total = (x: Kit) =>
    x.productIds.reduce(
      (s, id) => s + (d.products.find((p) => p.id === id)?.variants[0]?.price.price ?? 0),
      0,
    );
  return (
    <div>
      <PageHeader
        title="Kits"
        sub="Curated kits per shoot type. They appear on shoot pages and seed the kit builder."
        actions={<Button onClick={() => set(() => ({ kits }))}>Save kits</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <ul className="space-y-1">
          {kits.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => setOpen(x.id)}
                aria-current={x.id === open}
                className="w-full rounded-md border bg-card p-3 text-left text-sm aria-[current=true]:border-foreground"
              >
                <span className="block font-medium">{x.name}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {x.shootType} / {x.budget} / {formatINR(total(x))}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {k && (
          <div className="space-y-4 rounded-md border bg-card p-5">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Name" htmlFor="k-n">
                <Input id="k-n" value={k.name} onChange={(e) => up({ name: e.target.value })} />
              </Field>
              <Field label="Shoot type" htmlFor="k-t">
                <select
                  id="k-t"
                  className={selectCls}
                  value={k.shootType}
                  onChange={(e) => up({ shootType: e.target.value as Kit["shootType"] })}
                >
                  {["wedding", "wildlife", "cinema", "travel", "astro", "street"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Budget" htmlFor="k-b">
                <select
                  id="k-b"
                  className={selectCls}
                  value={k.budget}
                  onChange={(e) => up({ budget: e.target.value as Kit["budget"] })}
                >
                  {["starter", "pro", "flagship"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Note" htmlFor="k-note">
              <Textarea id="k-note" value={k.note} onChange={(e) => up({ note: e.target.value })} />
            </Field>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Products ({formatINR(total(k))})</legend>
              <div className="grid max-h-80 gap-1 overflow-y-auto sm:grid-cols-2">
                {d.products
                  .filter((p) => p.condition === "new")
                  .map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={k.productIds.includes(p.id)}
                        onChange={() =>
                          up({
                            productIds: k.productIds.includes(p.id)
                              ? k.productIds.filter((x) => x !== p.id)
                              : [...k.productIds, p.id],
                          })
                        }
                      />
                      {p.name}
                    </label>
                  ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>
    </div>
  );
}

function JournalEditor({ post, onSave }: { post: JournalPost; onSave: (p: JournalPost) => void }) {
  const d = useData();
  const [draft, setDraft] = useState(post);
  const editor = useEditor({
    extensions: [StarterKit],
    content: post.body as object,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-admin min-h-72 rounded-md border bg-white p-4 focus:outline-none",
        "aria-label": "Article body",
      },
    },
  });
  const btn = (label: string, run: () => void, active?: boolean) => (
    <Button type="button" variant={active ? "secondary" : "ghost"} size="sm" onClick={run}>
      {label}
    </Button>
  );
  return (
    <div className="space-y-4">
      <Field label="Title" htmlFor="j-t">
        <Input id="j-t" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
      </Field>
      <Field label="Excerpt" htmlFor="j-e">
        <Textarea
          id="j-e"
          value={draft.excerpt}
          onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })}
        />
      </Field>
      <div>
        <div className="mb-1 flex flex-wrap gap-1" role="toolbar" aria-label="Formatting">
          {editor && (
            <>
              {btn("Bold", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold"))}
              {btn("Italic", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"))}
              {btn(
                "Heading",
                () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
                editor.isActive("heading"),
              )}
              {btn(
                "List",
                () => editor.chain().focus().toggleBulletList().run(),
                editor.isActive("bulletList"),
              )}
              {btn(
                "Quote",
                () => editor.chain().focus().toggleBlockquote().run(),
                editor.isActive("blockquote"),
              )}
            </>
          )}
        </div>
        <EditorContent editor={editor} />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">
          Product embeds (shown as cards under the article)
        </legend>
        <div className="grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
          {d.products
            .filter((p) => p.condition === "new")
            .map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.productIds.includes(p.id)}
                  onChange={() =>
                    setDraft({
                      ...draft,
                      productIds: draft.productIds.includes(p.id)
                        ? draft.productIds.filter((x) => x !== p.id)
                        : [...draft.productIds, p.id],
                    })
                  }
                />
                {p.name}
              </label>
            ))}
        </div>
      </fieldset>
      <Button onClick={() => onSave({ ...draft, body: editor?.getJSON() ?? draft.body })}>
        Save article
      </Button>
    </div>
  );
}

export function Journal() {
  const d = useData();
  const set = useAdmin((s) => s.set);
  const [open, setOpen] = useState(d.journal[0]?.id);
  const post = d.journal.find((j) => j.id === open);
  return (
    <div>
      <PageHeader
        title="Journal"
        sub="Guides, reviews and buying advice. Editors can only see this section."
      />
      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        <ul className="space-y-1">
          {d.journal.map((j) => (
            <li key={j.id}>
              <button
                type="button"
                onClick={() => setOpen(j.id)}
                aria-current={j.id === open}
                className="w-full rounded-md border bg-card p-3 text-left text-sm aria-[current=true]:border-foreground"
              >
                {j.title}
              </button>
            </li>
          ))}
        </ul>
        {post && (
          <JournalEditor
            key={post.id}
            post={post}
            onSave={(p) => set(() => ({ journal: d.journal.map((j) => (j.id === p.id ? p : j)) }))}
          />
        )}
      </div>
    </div>
  );
}
