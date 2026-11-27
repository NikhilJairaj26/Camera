import type { Metadata } from "next";
import Link from "next/link";
import { OutOfFocus } from "@/components/motion/OutOfFocus";

export const metadata: Metadata = { title: "Out of focus" };

const link =
  "inline-flex min-h-11 items-center border border-rule px-5 font-mono text-[0.8125rem] tracking-[0.08em] uppercase transition-colors duration-150 hover:border-steel hover:bg-graphite-2";

export default function NotFound() {
  return (
    <OutOfFocus>
      <main className="container-grid flex min-h-dvh flex-col justify-end pb-24">
        <Link
          href="/"
          className="absolute top-6 font-display text-[1.125rem] font-semibold tracking-[-0.03em]"
        >
          Aperture &amp; Co.
        </Link>
        <p className="font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase">Error 404</p>
        <h1 className="mt-4 text-[clamp(3rem,12vw,10rem)] leading-[0.9] font-semibold tracking-[-0.04em]">
          Out of focus.
        </h1>
        <p className="mt-6 max-w-md text-lg text-bone/80">
          This page does not exist, or we moved it. Move the cursor to find your way, or pick a direction
          below.
        </p>
        <nav aria-label="Get back" className="mt-10 flex flex-wrap gap-2">
          <Link href="/" className={link}>
            Home
          </Link>
          <Link href="/shop" className={link}>
            Shop all gear
          </Link>
          <Link href="/contact" className={link}>
            Ask the counter
          </Link>
        </nav>
      </main>
    </OutOfFocus>
  );
}
