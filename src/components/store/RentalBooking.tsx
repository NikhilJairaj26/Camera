"use client";
import { useState } from "react";
import { formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase text-steel";
const field =
  "mt-1.5 min-h-12 w-full rounded-xs border border-rule bg-ink px-3 text-bone [color-scheme:dark]";

export function RentalBooking({
  productId,
  name,
  perDay,
  deposit,
}: {
  productId: string;
  name: string;
  perDay: number;
  deposit: number;
}) {
  const user = useShop((s) => s.user);
  const setAdmin = useAdmin((s) => s.set);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [who, setWho] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: "" });
  const [done, setDone] = useState(false);
  const days = from && to ? Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1) : 0;
  const multi = days >= 7 ? 0.8 : days >= 3 ? 0.9 : 1; // weekly / 3-day discount
  const rent = Math.round(days * perDay * multi);

  if (done)
    return (
      <div className="border border-rule p-8" role="status">
        <p className={label}>Request sent</p>
        <p className="mt-3 font-display text-2xl font-semibold">
          We will confirm on WhatsApp within the hour.
        </p>
      </div>
    );

  return (
    <form
      className="space-y-6 border border-rule p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!days || Date.parse(from) < Date.now() - 86_400_000) return; // no past pickups
        setAdmin((s) => ({
          added: {
            ...s.added,
            rentals: [
              {
                id: `r-web-${Date.now()}`,
                productId,
                from: new Date(from).toISOString(),
                to: new Date(to).toISOString(),
                customer: { ...who, city: "Kochi" },
                deposit,
                status: "requested",
              },
              ...s.added.rentals,
            ],
          },
        }));
        setDone(true);
      }}
    >
      <fieldset className="grid grid-cols-2 gap-4">
        <legend className="mb-3 font-display text-xl font-semibold">Dates</legend>
        <label>
          <span className={label}>Pick up</span>
          <input
            type="date"
            name="from"
            required
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className={field}
          />
        </label>
        <label>
          <span className={label}>Return</span>
          <input
            type="date"
            name="to"
            required
            min={from || undefined}
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={field}
          />
        </label>
      </fieldset>
      <dl className="space-y-2 border-y border-rule py-4 font-mono text-[0.875rem] tabular-nums">
        <div className="flex justify-between">
          <dt className="text-steel">
            {formatINR(perDay)} x {days} days{multi < 1 && ` (-${Math.round((1 - multi) * 100)}%)`}
          </dt>
          <dd>{formatINR(rent)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-steel">Refundable deposit</dt>
          <dd>{formatINR(deposit)}</dd>
        </div>
        <div className="flex justify-between border-t border-rule pt-2 text-base">
          <dt>Due at pickup</dt>
          <dd>{formatINR(rent + deposit)}</dd>
        </div>
      </dl>
      <fieldset className="grid gap-4">
        <legend className="mb-3 font-display text-xl font-semibold">You</legend>
        {(
          [
            ["name", "Full name", "name", "text"],
            ["email", "Email", "email", "email"],
            ["phone", "Mobile", "tel", "tel"],
          ] as const
        ).map(([k, l, ac, type]) => (
          <label key={k}>
            <span className={label}>{l}</span>
            <input
              type={type}
              name={k}
              autoComplete={ac}
              required
              value={who[k]}
              onChange={(e) => setWho({ ...who, [k]: e.target.value })}
              className={field}
            />
          </label>
        ))}
        <label>
          <span className={label}>Government ID (Aadhaar, passport or driving licence)</span>
          <input
            type="file"
            name="id"
            accept="image/*,application/pdf"
            className="mt-1.5 block w-full text-[0.875rem] text-steel file:mr-3 file:min-h-11 file:border file:border-rule file:bg-graphite file:px-4 file:text-bone"
          />
        </label>
      </fieldset>
      <p className="text-[0.8125rem] text-bone/60">
        Rentals need a photo ID and the deposit. The {name} ships with a charged battery and an empty card.
      </p>
      <Button type="submit" disabled={!days} className="w-full">
        Request booking
      </Button>
    </form>
  );
}
