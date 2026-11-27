"use client";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { FrameCorners } from "@/components/ui/FrameCorners";
import { getLenis } from "@/components/motion/SmoothScroll";
import { useShop } from "@/lib/store/shop";
import { useUi } from "@/lib/store/ui";

export type NavCategory = { slug: string; name: string; count: number; brands: string[] };

const SHOOT = ["Wedding", "Wildlife", "Cinema", "Travel", "Astro", "Street"];
const LINKS = [
  { href: "/kit-builder", label: "Kit Builder" },
  { href: "/rentals", label: "Rentals" },
  { href: "/used", label: "Used" },
  { href: "/journal", label: "Journal" },
];
const linkCls =
  "font-mono text-[0.75rem] tracking-[0.08em] uppercase text-bone/80 hover:text-bone transition-colors duration-150";

export function NavBar({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const cartCount = useShop((s) => s.cart.reduce((n, l) => n + l.qty, 0));
  const compareCount = useShop((s) => s.compare.length);
  const openSearch = useUi((s) => s.setSearch);
  const [solid, setSolid] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const megaId = useId();
  const shopBtn = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number>(undefined);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close menus whenever the route changes (adjust state during render, no effect needed)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMega(false);
    setMobile(false);
  }

  useEffect(() => {
    if (!mega && !mobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMega(false);
      setMobile(false);
      shopBtn.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega, mobile]);

  useEffect(() => {
    const l = getLenis();
    if (mobile) l?.stop();
    else l?.start();
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const hover = (open: boolean) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMega(open), open ? 80 : 160);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-[280ms]",
        solid || mega || mobile ? "border-rule bg-ink" : "border-transparent bg-transparent",
      )}
      onMouseLeave={() => hover(false)}
    >
      <nav aria-label="Primary" className="container-grid flex h-16 items-center gap-8">
        <Link
          href="/"
          translate="no"
          className="font-display text-[1.125rem] font-semibold tracking-[-0.03em] whitespace-nowrap"
        >
          Aperture &amp; Co.
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          <li onMouseEnter={() => hover(true)}>
            <button
              ref={shopBtn}
              type="button"
              aria-expanded={mega}
              aria-controls={megaId}
              onClick={() => setMega((m) => !m)}
              className={cn(linkCls, "flex min-h-11 items-center", mega && "text-bone")}
            >
              Shop
              <span
                aria-hidden
                className={cn("ml-1.5 inline-block transition-transform duration-150", mega && "rotate-45")}
              >
                +
              </span>
            </button>
          </li>
          <li>
            <Link href="/shoot/wedding" className={linkCls}>
              Shoot
            </Link>
          </li>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={linkCls}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => openSearch(true)}
            aria-label="Search (Ctrl K)"
            aria-keyshortcuts="Control+K Meta+K"
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-bone/80 transition-colors duration-150 hover:text-bone"
          >
            <Search className="size-[18px]" strokeWidth={1.5} />
          </button>
          <IconLink
            href={
              compareCount
                ? `/compare?ids=${useShop
                    .getState()
                    .compare.map((c) => c.slug)
                    .join(",")}`
                : "/compare"
            }
            label={`Compare, ${compareCount} selected`}
            className="hidden font-mono text-[0.75rem] tracking-[0.08em] uppercase tabular-nums sm:inline-flex"
          >
            Compare {compareCount > 0 && <span className="ml-1.5 text-bone">{compareCount}</span>}
          </IconLink>
          <IconLink href="/account" label="Account">
            <User className="size-[18px]" strokeWidth={1.5} />
          </IconLink>
          <button
            type="button"
            onClick={() => useShop.getState().set({ cartOpen: true })}
            aria-label={`Cart, ${cartCount} items`}
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-bone/80 transition-colors duration-150 hover:text-bone"
          >
            <span data-cart-icon className="relative inline-flex">
              <ShoppingBag className="size-[18px]" strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 inline-flex min-w-4 items-center justify-center rounded-full bg-signal px-1 font-mono text-[0.625rem] leading-4 text-bone tabular-nums">
                  {cartCount}
                </span>
              )}
            </span>
          </button>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center lg:hidden"
            aria-expanded={mobile}
            aria-label={mobile ? "Close menu" : "Open menu"}
            onClick={() => setMobile((m) => !m)}
          >
            {mobile ? (
              <X className="size-5" strokeWidth={1.5} />
            ) : (
              <Menu className="size-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      {/* Mega menu */}
      <div
        id={megaId}
        hidden={!mega}
        onMouseEnter={() => hover(true)}
        className="absolute inset-x-0 top-16 border-b border-rule bg-ink"
      >
        <div className="container-grid grid grid-cols-12 gap-6 py-10">
          <ul className="col-span-9 grid grid-cols-4 border-t border-l border-rule">
            {categories.map((c, i) => (
              <li key={c.slug} className="border-r border-b border-rule">
                <Link href={`/shop/${c.slug}`} className="group block h-full">
                  <FrameCorners
                    className="flex h-full min-h-40 flex-col p-5 transition-colors duration-150 group-hover:bg-graphite group-focus-visible:bg-graphite"
                    cornerClassName="m-2 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                    size={10}
                  >
                    <span className="flex items-baseline justify-between font-mono text-[0.6875rem] text-steel tabular-nums">
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <span>{c.count} items</span>
                    </span>
                    <span className="mt-auto pt-8 font-display text-2xl leading-tight font-medium tracking-[-0.02em]">
                      {c.name}
                    </span>
                    <span className="mt-2 line-clamp-1 font-mono text-[0.6875rem] tracking-[0.04em] text-steel">
                      {c.brands.join(" / ")}
                    </span>
                  </FrameCorners>
                </Link>
              </li>
            ))}
          </ul>
          <div className="col-span-3 border-l border-rule pl-6">
            <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
              Shop by what you shoot
            </p>
            <ul className="mt-4 space-y-1">
              {SHOOT.map((s) => (
                <li key={s}>
                  <Link
                    href={`/shoot/${s.toLowerCase()}`}
                    className="font-display text-2xl font-medium tracking-[-0.02em] text-bone/80 hover:text-bone"
                  >
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/shop"
              className="mt-8 inline-block font-mono text-[0.75rem] tracking-[0.08em] uppercase underline-offset-4 hover:underline"
            >
              All gear -&gt;
            </Link>
            <Link
              href="/mount-finder"
              className="mt-3 block font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase underline-offset-4 hover:text-bone hover:underline"
            >
              Mount finder -&gt;
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        hidden={!mobile}
        className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain bg-ink lg:hidden"
        data-lenis-prevent
      >
        <div className="container-grid py-8">
          <p className="font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">Shop</p>
          <ul className="mt-3 border-t border-rule">
            {categories.map((c) => (
              <li key={c.slug} className="border-b border-rule">
                <Link
                  href={`/shop/${c.slug}`}
                  className="flex min-h-12 items-center justify-between font-display text-xl font-medium"
                >
                  {c.name}
                  <span className="font-mono text-[0.6875rem] text-steel">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-8 grid grid-cols-2 gap-x-6">
            {[{ href: "/shoot/wedding", label: "Shoot" }, ...LINKS].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={cn(linkCls, "flex min-h-11 items-center")}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}

function IconLink({
  href,
  label,
  children,
  className,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-bone/80 transition-colors duration-150 hover:text-bone",
        className,
      )}
    >
      {children}
    </Link>
  );
}
