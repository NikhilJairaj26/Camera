import type { Metadata } from "next";
import { CartLines } from "@/components/store/CartLines";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="container-grid grid grid-cols-12 gap-x-6 pt-32 pb-24">
      <header className="col-span-12 mb-10">
        <p className="font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase">Cart</p>
        <h1 className="mt-3 text-[2.75rem] font-semibold tracking-[-0.04em] md:text-[4.5rem]">Your bag.</h1>
      </header>
      <div className="col-span-12 lg:col-span-7">
        <CartLines />
      </div>
      <aside className="col-span-12 mt-10 lg:col-span-4 lg:col-start-9 lg:mt-0">
        <div className="border border-rule p-6">
          <p className="font-display text-xl font-semibold">Ready when you are.</p>
          <p className="mt-2 text-[0.9375rem] text-bone/70">
            Pay online, or pick up and pay at the Kochi counter. Need a GST invoice in a company name? Add it
            at checkout.
          </p>
          <Button href="/checkout" className="mt-6 w-full">
            Checkout
          </Button>
          <Button href="/contact?topic=quote" variant="secondary" className="mt-2 w-full">
            Ask for a better price
          </Button>
        </div>
      </aside>
    </div>
  );
}
