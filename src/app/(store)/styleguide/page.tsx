import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FocusPull } from "@/components/motion/FocusPull";
import { HudToggles } from "@/components/store/HudToggles";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/Button";
import { FrameCorners } from "@/components/ui/FrameCorners";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { PriceBlock } from "@/components/ui/PriceBlock";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tag } from "@/components/ui/Tag";
import type { Price } from "@/lib/data/schemas";
import { repo } from "@/lib/repo";
import { PriceFlipDemo } from "./PriceFlipDemo";

export const metadata: Metadata = { title: "Styleguide", robots: { index: false, follow: false } };

const COLOURS = [
  ["ink", "#0B0B0C", "Main background"],
  ["graphite", "#17181A", "Cards, panels, nav"],
  ["graphite-2", "#222327", "Hover, raised"],
  ["rule", "#2C2E33", "Hairlines on dark"],
  ["steel", "#8A8F98", "Secondary text"],
  ["bone", "#E9E6DF", "Primary text"],
  ["paper", "#F2EFE8", "Spec panels, admin"],
  ["paper-ink", "#141414", "Text on paper"],
  ["paper-rule", "#D9D4C8", "Hairlines on paper"],
  ["signal", "#E5432F", "The accent. Max 5%"],
  ["focus", "#7CFF6B", "Focus peaking, in stock"],
  ["amber", "#F2A93B", "Stale price, low stock"],
] as const;

const H = 3_600_000;

function Row({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-4 border-t border-rule py-10">
      <p className="col-span-12 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
        {label}
      </p>
      <div className={`col-span-12 md:col-span-9 ${className ?? ""}`}>{children}</div>
    </div>
  );
}

export default async function Styleguide() {
  const [now, featured, used] = await Promise.all([
    repo.settings.now(),
    repo.catalog.listProducts({ featured: true, limit: 4 }),
    repo.catalog.listProducts({ condition: "used", limit: 1 }),
  ]);
  const p = (hoursAgo: number, extra: Partial<Price> = {}): Price => ({
    variantId: "demo",
    price: 214990,
    mrp: 242490,
    verifiedAt: new Date(now - hoursAgo * H).toISOString(),
    source: "manual",
    ...extra,
  });

  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-6 pb-16">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          M1 / Internal / noindex
        </p>
        <h1 className="col-span-12 text-[3rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[7rem]">
          Styleguide
        </h1>
        <p className="col-span-12 max-w-xl text-bone/80 md:col-span-6 md:col-start-4">
          Every storefront primitive and motion primitive on one page. Darkroom surfaces, one red accent,
          hairlines instead of boxes, a viewfinder around everything that matters.
        </p>
      </header>

      <SectionHeader index="01" eyebrow="Colour" title="Darkroom palette" />
      <ul className="mt-10 mb-24 grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-3 lg:grid-cols-6">
        {COLOURS.map(([name, hex, use]) => (
          <li key={name} className="bg-ink p-4">
            <span className="block h-16 border border-rule" style={{ background: `var(--${name})` }} />
            <p className="mt-3 font-mono text-[0.75rem]">--{name}</p>
            <p className="font-mono text-[0.6875rem] text-steel">{hex}</p>
            <p className="mt-1 text-[0.8125rem] text-steel">{use}</p>
          </li>
        ))}
      </ul>

      <SectionHeader index="02" eyebrow="Type" title="Space Grotesk, Inter, JetBrains Mono" />
      <div className="mt-10 mb-24">
        <Row label="Display / hero / 160">
          <p className="font-display text-hero font-semibold tracking-[-0.04em]">33MP. f/1.4.</p>
        </Row>
        <Row label="Display / 48">
          <p className="font-display text-[3rem] leading-none font-semibold tracking-[-0.03em]">
            Eye-AF that tracks birds
          </p>
        </Row>
        <Row label="Body / Inter 18 / 1.55">
          <p className="max-w-2xl text-lg">
            Weather-sealed, 33MP, and eye-AF that actually holds a moving bride through a dark church aisle.
            We have shot two hundred weddings on this body; it has never missed the ring exchange.
          </p>
        </Row>
        <Row label="Mono / label 12 / 0.08em">
          <p className="font-mono text-[0.75rem] tracking-[0.08em] uppercase">
            SKU SON-0001 / Sony E / Full frame
          </p>
          <p className="mt-3 font-mono text-[0.6875rem] tracking-[0.06em] text-bone/70">
            f/2.8&nbsp;&nbsp;1/250&nbsp;&nbsp;ISO 100&nbsp;&nbsp;[|||||&nbsp;&nbsp;&nbsp;]&nbsp;&nbsp;842
          </p>
        </Row>
      </div>

      <SectionHeader index="03" eyebrow="Controls" title="Buttons and tags" />
      <div className="mt-10 mb-24">
        <Row label="Button" className="flex flex-wrap gap-3">
          <Button>Add to cart</Button>
          <Button variant="secondary">Request quote</Button>
          <Button variant="ghost">Compare</Button>
          <Button variant="secondary" disabled>
            Sold out
          </Button>
        </Row>
        <Row label="Button / paper">
          <div className="paper flex flex-wrap gap-3 p-6">
            <Button>Add to cart</Button>
            <Button variant="paper">Download spec sheet</Button>
          </div>
        </Row>
        <Row label="Tag" className="flex flex-wrap gap-2">
          <Tag>Sony E</Tag>
          <Tag>Full frame</Tag>
          <Tag dot="focus">In stock</Tag>
          <Tag dot="amber">2 left</Tag>
          <Tag dot="steel">Sold out</Tag>
          <Tag dot="amber">Grade B</Tag>
          <Tag dot="signal">Price drop</Tag>
        </Row>
      </div>

      <SectionHeader index="04" eyebrow="Pricing" title="Every price carries its age" />
      <div className="mt-10 mb-24">
        <Row label="Large / fresh / MRP + saving">
          <PriceBlock price={p(3)} now={now} size="lg" />
        </Row>
        <Row label="States / small" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <PriceBlock price={p(20, { mrp: undefined })} now={now} />
          <PriceBlock price={p(24 * 9)} now={now} />
          <PriceBlock price={p(24 * 34)} now={now} />
          <PriceBlock price={p(1)} now={now} priceOnRequest />
        </Row>
        <Row label="Price flip / kit total">
          <PriceFlipDemo
            base={{ name: "Sony A7 IV", price: 214990 }}
            items={[
              { name: "FE 24-70 GM II", price: 204990 },
              { name: "FE 85 F1.8", price: 52990 },
              { name: "AD200 Pro II", price: 37500 },
            ]}
          />
        </Row>
      </div>

      <SectionHeader
        index="05"
        eyebrow="Catalogue"
        title="Product card"
        action={{ href: "/shop", label: "All gear" }}
      />
      <ul className="mt-10 mb-24 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {[...featured.slice(0, 3), ...used].map((prod) => (
          <li key={prod.id} className="flex">
            <ProductCard product={prod} now={now} className="w-full" />
          </li>
        ))}
      </ul>

      <SectionHeader index="06" eyebrow="Frame" title="Viewfinder corners and placeholders" />
      <div className="mt-10 mb-24 grid gap-6 md:grid-cols-12">
        <FrameCorners className="flex aspect-[4/3] items-end bg-graphite p-6 md:col-span-7" size={18}>
          <p className="font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase">
            FrameCorners / featured media
          </p>
        </FrameCorners>
        <MediaPlaceholder label="Sony A7 IV" className="md:col-span-5" />
      </div>

      <SectionHeader index="07" eyebrow="Motion" title="Focus, aperture, HUD" />
      <div className="mt-10">
        <Row label="Focus pull / on enter" className="grid gap-6 md:grid-cols-2">
          <FocusPull>
            <MediaPlaceholder label="Focus pull target" kind="RENDER" />
          </FocusPull>
          <p className="max-w-sm self-end text-bone/80">
            Blur 12px to sharp over 700ms on the lens-ring ease, then one green focus-peaking pass. Scroll
            back up and reload to see it again. Off under reduced motion.
          </p>
        </Row>
        <Row label="Aperture transition / route change">
          <p className="max-w-lg text-bone/80">
            Nine blades shut on any internal link, the route changes behind them, then they open. Try the
            button, the logo, or any nav link.
          </p>
          <Button href="/" variant="secondary" className="mt-6">
            Go to home through the iris
          </Button>
        </Row>
        <Row label="Viewfinder HUD / scroll readout">
          <p className="max-w-lg text-bone/80">
            Corner brackets, AF point and exposure readout stepping through real f-stops, shutter speeds and
            ISO as you scroll. The counter drops one frame per page view. Toggle persists.
          </p>
          <div className="mt-4">
            <HudToggles />
          </div>
        </Row>
      </div>
    </div>
  );
}
