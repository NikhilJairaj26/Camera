"use client";
import type Fuse from "fuse.js";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useUi } from "@/lib/store/ui";

export type SearchDoc = {
  kind: "Product" | "Brand" | "Journal";
  title: string;
  sub: string;
  href: string;
  keywords: string;
};

/** Cmd/Ctrl+K search across products, brands and journal (Fuse.js), with recent searches. */
export function SearchOverlay() {
  const open = useUi((s) => s.searchOpen);
  const setOpen = useUi((s) => s.setSearch);
  const recent = useUi((s) => s.recent);
  const addRecent = useUi((s) => s.addRecent);
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [fuse, setFuse] = useState<Fuse<SearchDoc> | null>(null);

  // index + Fuse load on first open only (keeps them out of every page's initial JS/HTML)
  useEffect(() => {
    if (!open || fuse) return;
    let live = true;
    Promise.all([import("fuse.js"), fetch("/api/search").then((r) => r.json() as Promise<SearchDoc[]>)]).then(
      ([{ default: F }, docs]) =>
        live &&
        setFuse(
          new F(docs, {
            keys: [{ name: "title", weight: 3 }, "sub", "keywords"],
            threshold: 0.35,
            ignoreLocation: true,
          }),
        ),
    );
    return () => {
      live = false;
    };
  }, [open, fuse]);
  const results = q.trim() && fuse ? fuse.search(q.trim(), { limit: 8 }).map((r) => r.item) : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!useUi.getState().searchOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  useEffect(() => {
    const d = dialog.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const go = (doc: SearchDoc) => {
    if (q.trim()) addRecent(q.trim());
    setOpen(false);
    setQ("");
    router.push(doc.href);
  };

  return (
    <dialog
      ref={dialog}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === dialog.current && setOpen(false)}
      aria-label="Search"
      className="mx-auto mt-[12vh] w-[min(42rem,calc(100%-2rem))] border border-rule bg-ink p-0 text-bone backdrop:bg-ink/80"
    >
      <div className="flex items-center gap-3 border-b border-rule px-4">
        <Search className="size-5 shrink-0 text-steel" strokeWidth={1.5} aria-hidden />
        <input
          autoFocus
          type="search"
          name="q"
          autoComplete="off"
          spellCheck={false}
          aria-label="Search products, brands and articles"
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `sr-${active}` : undefined}
          placeholder="Search gear, brands, guides…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(results.length - 1, a + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(0, a - 1));
            } else if (e.key === "Enter" && results[active]) go(results[active]);
          }}
          className="min-h-14 flex-1 bg-transparent text-lg placeholder:text-steel focus:outline-none"
        />
        <kbd className="font-mono text-[0.6875rem] text-steel">Esc</kbd>
      </div>
      <div className="max-h-[60vh] overflow-y-auto p-2" data-lenis-prevent>
        {!q.trim() && (
          <div className="p-3">
            <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
              {recent.length ? "Recent" : "Try"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(recent.length ? recent : ["A7 IV", "50mm", "Godox", "wedding kit", "drone"]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setQ(r)}
                  className="min-h-9 border border-rule px-3 text-[0.875rem] hover:border-steel"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}
        {q.trim() && !results.length && (
          <p className="p-4 text-bone/70">No match for “{q}”. WhatsApp us, we can usually source it.</p>
        )}
        <ul id="search-results" role="listbox" aria-label="Results">
          {results.map((r, i) => (
            <li
              key={r.href}
              id={`sr-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(r)}
              className={cn(
                "flex cursor-pointer items-baseline gap-4 px-3 py-3",
                i === active && "bg-graphite-2",
              )}
            >
              <span className="w-16 shrink-0 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
                {r.kind}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{r.title}</span>
                <span className="block truncate text-[0.875rem] text-bone/60">{r.sub}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
