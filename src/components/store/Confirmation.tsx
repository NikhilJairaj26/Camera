"use client";
import { useSearchParams } from "next/navigation";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { FrameCorners } from "@/components/ui/FrameCorners";

export function Confirmation() {
  const sp = useSearchParams();
  const pickup = sp.get("method") === "pickup";
  return (
    <FrameCorners className="max-w-2xl p-8 md:p-12" size={16}>
      <p className="font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase">
        Order {sp.get("order")} <span className="text-signal">/ captured</span>
      </p>
      <h1 className="mt-4 text-[2.5rem] font-semibold tracking-[-0.04em] md:text-[4rem]">
        Shot taken. It is yours.
      </h1>
      <p className="mt-6 max-w-md text-lg text-bone/80">
        {pickup
          ? "We are pulling it from the shelf now. It will be boxed and waiting at the Kochi counter within two hours."
          : "We will test it, pack it and send the tracking link on WhatsApp within a working day."}
      </p>
      <p className="mt-6 font-mono tabular-nums">
        Paid {formatINR(Number(sp.get("total") ?? 0))} incl. GST (demo)
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button href="/account">See your orders</Button>
        <Button href="/shop" variant="secondary">
          Keep shopping
        </Button>
      </div>
    </FrameCorners>
  );
}
