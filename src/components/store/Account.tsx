"use client";
import Link from "next/link";
import { useState } from "react";
import type { ProductListing } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { formatDate, formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "./ProductCard";

const TABS = ["Orders", "Quotes", "Rentals", "Wishlist", "Saved kits"] as const;
const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";

/** Mock account: any email + password "demo". Data comes from what you did on the storefront this session. */
export function Account({ products, now }: { products: ProductListing[]; now: number }) {
  const user = useShop((s) => s.user);
  const wishlist = useShop((s) => s.wishlist);
  const savedKits = useShop((s) => s.savedKits);
  const setShop = useShop((s) => s.set);
  const added = useAdmin((s) => s.added);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Orders");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  if (!user)
    return (
      <div className="max-w-md">
        <p className={`${label} text-steel`}>Account</p>
        <h1 className="mt-3 text-[2.75rem] font-semibold tracking-[-0.04em]">Sign in</h1>
        <form
          className="mt-8 space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (pw !== "demo") return setErr("Wrong password. In this demo the password is: demo");
            setShop({ user: { name: email.split("@")[0], email } });
          }}
        >
          <label className="block">
            <span className={`${label} text-steel`}>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xs border border-rule bg-ink px-3"
            />
          </label>
          <label className="block">
            <span className={`${label} text-steel`}>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xs border border-rule bg-ink px-3"
            />
          </label>
          {err && (
            <p role="alert" className="text-[0.875rem] text-signal">
              {err}
            </p>
          )}
          <Button type="submit" className="w-full">
            Sign in
          </Button>
          <p className="text-[0.875rem] text-bone/60">Demo account: any email, password “demo”.</p>
        </form>
      </div>
    );

  const mine = <T extends { customer: { email: string } }>(xs: T[]) =>
    xs.filter((x) => x.customer.email === user.email);
  const orders = mine(added.orders);
  const quotes = mine(added.quotes);
  const rentals = mine(added.rentals);
  const empty = (t: string) => <p className="py-10 text-bone/70">{t}</p>;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`${label} text-steel`}>Account / {user.email}</p>
          <h1 className="mt-3 text-[2.75rem] font-semibold tracking-[-0.04em] md:text-[4rem]">
            Hello, {user.name}.
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShop({ user: null })}
          className={`${label} text-steel hover:text-bone`}
        >
          Sign out
        </button>
      </div>
      <div
        role="tablist"
        aria-label="Account sections"
        className="mt-10 flex gap-1 overflow-x-auto border-b border-rule"
      >
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              label,
              "min-h-11 shrink-0 border-b-2 px-3",
              tab === t ? "border-signal text-bone" : "border-transparent text-steel hover:text-bone",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={tab} className="mt-6">
        {tab === "Orders" &&
          (orders.length ? (
            <ul className="border-t border-rule">
              {orders.map((o) => (
                <li key={o.id} className="grid grid-cols-2 gap-2 border-b border-rule py-4 md:grid-cols-4">
                  <span className="font-mono">{o.number}</span>
                  <span className="text-bone/70">{formatDate(o.createdAt)}</span>
                  <span className={`${label} text-amber`}>{o.status}</span>
                  <span className="text-right font-mono tabular-nums">{formatINR(o.totals.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            empty("No orders yet on this email. Orders you place at checkout show up here.")
          ))}
        {tab === "Quotes" &&
          (quotes.length ? (
            <ul className="border-t border-rule">
              {quotes.map((q) => (
                <li key={q.id} className="border-b border-rule py-4">
                  <span className={`${label} text-amber`}>{q.status}</span>
                  <p className="mt-1">{q.message}</p>
                </li>
              ))}
            </ul>
          ) : (
            empty("No quote requests yet.")
          ))}
        {tab === "Rentals" &&
          (rentals.length ? (
            <ul className="border-t border-rule">
              {rentals.map((r) => (
                <li key={r.id} className="flex justify-between border-b border-rule py-4">
                  <span>{products.find((p) => p.id === r.productId)?.name}</span>
                  <span className="font-mono text-[0.875rem]">
                    {formatDate(r.from)} - {formatDate(r.to)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            empty("No rental bookings yet.")
          ))}
        {tab === "Wishlist" &&
          (wishlist.length ? (
            <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {wishlist
                .map((id) => products.find((p) => p.id === id))
                .filter((p) => p !== undefined)
                .map((p) => (
                  <li key={p.id} className="flex">
                    <ProductCard product={p} now={now} className="w-full" />
                  </li>
                ))}
            </ul>
          ) : (
            empty("Tap the heart on any product to keep it here.")
          ))}
        {tab === "Saved kits" &&
          (savedKits.length ? (
            <ul className="border-t border-rule">
              {savedKits.map((k) => (
                <li key={k.id} className="border-b border-rule py-4">
                  <p className="font-medium">{k.name}</p>
                  <p className="mt-1 text-[0.875rem] text-bone/70">
                    {k.productIds
                      .map((id) => products.find((p) => p.id === id)?.name)
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            empty("Save a kit from the kit builder and it lands here.")
          ))}
      </div>
      <Link href="/kit-builder" className={`${label} mt-10 inline-block underline underline-offset-4`}>
        Open the kit builder
      </Link>
    </div>
  );
}
