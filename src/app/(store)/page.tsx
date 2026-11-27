import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { FrameCorners } from "@/components/ui/FrameCorners";

// Holding page until M2 builds the hero sequence and home sections.
export default function Home() {
  return (
    <section className="container-grid grid min-h-[88dvh] grid-cols-12 content-end gap-x-6 gap-y-10 pt-32 pb-24">
      <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
        Kochi <span className="mx-2 text-rule">/</span> Est. 2026
      </p>
      <h1 className="col-span-12 text-hero font-semibold tracking-[-0.04em] md:col-span-9">
        Camera gear, chosen by people who shoot.
      </h1>
      <FrameCorners className="col-span-12 p-6 md:col-span-5 md:col-start-4" size={12}>
        <p className="font-mono text-[0.75rem] tracking-[0.08em] text-amber uppercase">
          Build M1 / Foundation
        </p>
        <p className="mt-3 max-w-md text-bone/80">
          The hero sequence and home sections arrive in M2. The design system and motion primitives are on the{" "}
          <Link href="/styleguide" className="underline underline-offset-4 hover:text-bone">
            styleguide
          </Link>
          .
        </p>
        <Button href="/styleguide" className="mt-6">
          Open styleguide
        </Button>
      </FrameCorners>
    </section>
  );
}
