"use client";
import { useState } from "react";
import type { TradeIn as TradeInT } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase text-steel";
const field = "mt-1.5 min-h-12 w-full rounded-xs border border-rule bg-ink px-3 text-bone";
const STEPS = ["Item", "Condition", "Accessories", "Photos", "Estimate"];
// shortcut: a flat table of typical resale values by category; Phase 2 prices from real buyback data
const BASE: Record<string, number> = {
  "Mirrorless body": 70000,
  "DSLR body": 38000,
  Lens: 30000,
  Drone: 45000,
  Other: 12000,
};
const COND: [TradeInT["condition"], string, number][] = [
  ["like-new", "Like new, boxed", 1],
  ["good", "Light wear, works perfectly", 0.85],
  ["fair", "Visible wear, works", 0.65],
  ["worn", "Heavy wear or a fault", 0.4],
];
const ACCS = ["Original box", "Charger", "Spare battery", "Strap", "Lens caps", "Bill / warranty card"];

export function TradeIn() {
  const user = useShop((s) => s.user);
  const setAdmin = useAdmin((s) => s.set);
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState("Mirrorless body");
  const [model, setModel] = useState("");
  const [cond, setCond] = useState<TradeInT["condition"]>("good");
  const [accs, setAccs] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [contact, setContact] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: "" });
  const [sent, setSent] = useState(false);
  const mid = BASE[kind] * (COND.find((c) => c[0] === cond)?.[2] ?? 1) * (1 + accs.length * 0.015);
  const est: [number, number] = [Math.round((mid * 0.9) / 500) * 500, Math.round((mid * 1.05) / 500) * 500];

  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-10">
      <ol className="col-span-12 grid grid-cols-5 border-b border-rule" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={cn(
              "border-b-2 py-3 font-mono text-[0.6875rem] tracking-[0.08em] uppercase tabular-nums",
              i === step
                ? "border-signal text-bone"
                : i < step
                  ? "border-rule text-bone/70"
                  : "border-transparent text-steel",
            )}
          >
            <span className="hidden sm:inline">{String(i + 1).padStart(2, "0")} </span>
            {s}
          </li>
        ))}
      </ol>
      <form
        className="col-span-12 max-w-xl space-y-6 lg:col-span-7"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < 4) return setStep(step + 1);
          setAdmin((s) => ({
            added: {
              ...s.added,
              tradeIns: [
                {
                  id: `t-web-${Date.now()}`,
                  customer: { ...contact, city: "Kochi" },
                  item: `${model} (${kind})`,
                  condition: cond,
                  photos,
                  estimate: est,
                  status: "new",
                },
                ...s.added.tradeIns,
              ],
            },
          }));
          setSent(true);
        }}
      >
        {step === 0 && (
          <>
            <label className="block">
              <span className={label}>What is it?</span>
              <select value={kind} onChange={(e) => setKind(e.target.value)} className={field}>
                {Object.keys(BASE).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={label}>Make and model</span>
              <input
                required
                name="model"
                autoComplete="off"
                placeholder="e.g. Sony A6400…"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className={field}
              />
            </label>
          </>
        )}
        {step === 1 && (
          <fieldset className="grid gap-2">
            <legend className={`${label} mb-2`}>Condition</legend>
            {COND.map(([v, t]) => (
              <label key={v} className="cursor-pointer">
                <input
                  type="radio"
                  name="cond"
                  checked={cond === v}
                  onChange={() => setCond(v)}
                  className="peer sr-only"
                />
                <span className="flex min-h-12 items-center border border-rule px-4 peer-checked:border-bone peer-checked:bg-graphite peer-focus-visible:outline-2 peer-focus-visible:outline-bone">
                  {t}
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {step === 2 && (
          <fieldset className="grid gap-1 sm:grid-cols-2">
            <legend className={`${label} mb-2`}>What comes with it?</legend>
            {ACCS.map((a) => (
              <label key={a} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={accs.includes(a)}
                  onChange={() => setAccs(accs.includes(a) ? accs.filter((x) => x !== a) : [...accs, a])}
                  className="size-4 accent-[var(--signal)]"
                />
                {a}
              </label>
            ))}
          </fieldset>
        )}
        {step === 3 && (
          <div>
            <label className="block">
              <span className={label}>Photos: front, back, sensor or rear element (optional)</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) =>
                  setPhotos([...(e.target.files ?? [])].slice(0, 6).map((f) => URL.createObjectURL(f)))
                }
                className="mt-2 block w-full text-[0.875rem] text-steel file:mr-3 file:min-h-11 file:border file:border-rule file:bg-graphite file:px-4 file:text-bone"
              />
            </label>
            {photos.length > 0 && (
              <ul className="mt-4 grid grid-cols-3 gap-2">
                {photos.map((src) => (
                  <li key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                    <img
                      src={src}
                      alt="Your upload"
                      width={160}
                      height={120}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {step === 4 &&
          (sent ? (
            <div role="status" className="border border-rule p-6">
              <p className="font-display text-2xl font-semibold">Got it. We will WhatsApp you today.</p>
              <p className="mt-2 text-bone/70">
                Bring it in any day, 10:00 to 20:00. The bench check takes 15 minutes.
              </p>
            </div>
          ) : (
            <fieldset className="grid gap-4">
              <legend className={`${label} mb-2`}>Where do we send the offer?</legend>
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
                    required
                    type={type}
                    name={k}
                    autoComplete={ac}
                    value={contact[k]}
                    onChange={(e) => setContact({ ...contact, [k]: e.target.value })}
                    className={field}
                  />
                </label>
              ))}
            </fieldset>
          ))}
        {!sent && (
          <div className="flex gap-3">
            {step > 0 && (
              <Button variant="secondary" onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            <Button type="submit">{step < 4 ? "Next" : "Send for a firm offer"}</Button>
          </div>
        )}
      </form>
      <aside className="col-span-12 lg:col-span-4 lg:col-start-9" aria-live="polite">
        <div className="border border-rule p-6">
          <p className={label}>Estimated value</p>
          <p className="mt-3 font-mono text-3xl tabular-nums">
            {formatINR(est[0])} - {formatINR(est[1])}
          </p>
          <p className="mt-3 text-[0.875rem] text-bone/70">
            {model || kind}, {COND.find((c) => c[0] === cond)?.[1].toLowerCase()}
            {accs.length ? `, with ${accs.length} extras` : ""}. Add 5% when you trade toward new gear.
          </p>
        </div>
      </aside>
    </div>
  );
}
