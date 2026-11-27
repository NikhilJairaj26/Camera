import Link from "next/link";
import { repo } from "@/lib/repo";
import { formatDate } from "@/lib/format";
import { HudToggles } from "./HudToggles";

const head = "font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase";
const link = "text-[0.9375rem] text-bone/80 hover:text-bone transition-colors duration-150";

export async function Footer() {
  const [categories, settings, prices] = await Promise.all([
    repo.catalog.listCategories(),
    repo.settings.getSettings(),
    repo.prices.list(),
  ]);
  const lastVerified = prices.reduce((a, p) => (p.verifiedAt > a ? p.verifiedAt : a), "");

  return (
    <footer className="border-t border-rule">
      <div className="container-grid grid grid-cols-12 gap-x-6 gap-y-12 pt-20 pb-10">
        <div className="col-span-12 md:col-span-4">
          <p translate="no" className="font-display text-3xl font-semibold tracking-[-0.03em]">
            {settings.storeName}
          </p>
          <p className="mt-3 max-w-xs text-steel">{settings.tagline}</p>
          <address className="mt-8 max-w-xs text-[0.9375rem] leading-relaxed text-bone/80 not-italic">
            {settings.address}
            <br />
            {settings.phones.map((p) => (
              <a
                key={p}
                href={`tel:${p.replace(/\s/g, "")}`}
                className="block py-1 font-mono text-[0.8125rem] tabular-nums hover:text-bone"
              >
                {p}
              </a>
            ))}
          </address>
        </div>

        <nav aria-label="Categories" className="col-span-6 md:col-span-3 md:col-start-6">
          <p className={head}>Shop</p>
          <ul className="mt-4 space-y-2">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/shop/${c.slug}`} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Store" className="col-span-6 md:col-span-2">
          <p className={head}>Store</p>
          <ul className="mt-4 space-y-2">
            {[
              ["/about", "About"],
              ["/contact", "Service and repair"],
              ["/rentals", "Rentals"],
              ["/trade-in", "Trade in"],
              ["/journal", "Journal"],
              ["/about#credits", "Credits"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className={link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="col-span-12 md:col-span-2">
          <p className={head}>Hours</p>
          <dl className="mt-4 space-y-2 text-[0.9375rem]">
            {settings.hours.map((h) => (
              <div key={h.days}>
                <dt className="text-bone/80">{h.days}</dt>
                <dd className="font-mono text-[0.8125rem] text-steel tabular-nums">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="col-span-12 flex flex-col gap-4 border-t border-rule pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
            Prices verified on {lastVerified && formatDate(lastVerified)}{" "}
            <span className="mx-2 text-rule">/</span>
            <span className="text-amber">Demo prices</span> <span className="mx-2 text-rule">/</span> GST
            inclusive
          </p>
          <HudToggles />
        </div>
      </div>
    </footer>
  );
}
