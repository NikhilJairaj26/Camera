import type { Metadata } from "next";
import { TradeIn } from "@/components/store/TradeIn";

export const metadata: Metadata = { title: "Trade in" };

export default function TradeInPage() {
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-4 pb-12">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          Trade in
        </p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5rem]">
          What is your old camera worth?
        </h1>
        <p className="col-span-12 max-w-xl text-bone/80 md:col-span-6 md:col-start-4">
          Four questions for an estimate now. We confirm the final value on the bench in 15 minutes and take
          it off your new gear, or pay out by bank transfer.
        </p>
      </header>
      <TradeIn />
    </div>
  );
}
