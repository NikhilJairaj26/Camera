"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { INDIAN_STATES, cartTotals } from "@/lib/cart";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";
import { CartLines } from "./CartLines";
import { useCatalog } from "./CatalogProvider";

const schema = z
  .object({
    name: z.string().min(2, "Enter your full name"),
    email: z.email("Enter a valid email, e.g. you@example.com"),
    phone: z.string().regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, "Enter a 10-digit Indian mobile number"),
    method: z.enum(["delivery", "pickup"]),
    line1: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    pin: z.string().optional(),
    gstin: z
      .string()
      .regex(/^$|^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "GSTIN looks wrong, e.g. 32AAAAA0000A1Z5")
      .optional(),
  })
  .superRefine((v, ctx) => {
    if (v.method !== "delivery") return;
    if (!v.line1 || v.line1.length < 5)
      ctx.addIssue({ code: "custom", path: ["line1"], message: "Enter house, street and area" });
    if (!v.city) ctx.addIssue({ code: "custom", path: ["city"], message: "Enter your city" });
    if (!v.state) ctx.addIssue({ code: "custom", path: ["state"], message: "Choose a state" });
    if (!/^\d{6}$/.test(v.pin ?? ""))
      ctx.addIssue({ code: "custom", path: ["pin"], message: "PIN code is 6 digits" });
  });
type Form = z.infer<typeof schema>;

const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase opacity-70";
const input =
  "mt-1.5 min-h-12 w-full rounded-xs border border-paper-rule bg-white/60 px-3 text-base text-paper-ink aria-invalid:border-signal";

function Field({
  id,
  text,
  error,
  children,
}: {
  id: string;
  text: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-[0.8125rem] text-signal">
          {error}
        </p>
      )}
    </div>
  );
}

export function Checkout() {
  const { get, settings } = useCatalog();
  const cart = useShop((s) => s.cart);
  const coupon = useShop((s) => s.coupon);
  const user = useShop((s) => s.user);
  const clearCart = useShop((s) => s.clearCart);
  const setAdmin = useAdmin((s) => s.set);
  const router = useRouter();
  const [step, setStep] = useState<"details" | "pay">("details");
  const [paying, setPaying] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { method: "delivery", state: "Kerala", name: user?.name ?? "", email: user?.email ?? "" },
    shouldFocusError: true,
  });
  const pickup = watch("method") === "pickup";
  const lines = cart.map((l) => ({ ...l, info: get(l.variantId) })).filter((l) => l.info);
  const t = cartTotals(
    lines.map((l) => ({ price: l.info!.price.price, qty: l.qty })),
    settings,
    { coupon, pickup },
  );
  const err = (k: keyof Form) => errors[k]?.message;
  const aria = (k: keyof Form) => ({
    "aria-invalid": !!errors[k],
    "aria-describedby": errors[k] ? `${k}-err` : undefined,
  });

  const place = () => {
    setPaying(true);
    const v = getValues();
    const number = `AC-${Math.floor(3000 + Math.random() * 6000)}`;
    window.setTimeout(() => {
      setAdmin((s) => ({
        added: {
          ...s.added,
          orders: [
            {
              id: `o-web-${number}`,
              number,
              customer: {
                name: v.name,
                email: v.email,
                phone: v.phone,
                city: v.method === "pickup" ? "Store pickup" : (v.city ?? ""),
              },
              items: lines.map((l) => ({ variantId: l.variantId, qty: l.qty, price: l.info!.price.price })),
              totals: {
                subtotal: t.total - t.gst - t.shipping,
                gst: t.gst,
                shipping: t.shipping,
                total: t.total,
              },
              status: "paid",
              createdAt: new Date().toISOString(),
            },
            ...s.added.orders,
          ],
        },
      }));
      clearCart();
      router.push(`/checkout/confirmation?order=${number}&total=${t.total}&method=${v.method}`);
    }, 900);
  };

  if (!lines.length)
    return (
      <div className="mt-12 max-w-md">
        <CartLines />
      </div>
    );

  return (
    <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-12">
      <div className="col-span-12 lg:col-span-7">
        {step === "details" ? (
          <form noValidate onSubmit={handleSubmit(() => setStep("pay"))} className="space-y-10">
            <fieldset className="grid gap-5 sm:grid-cols-2">
              <legend className="mb-4 font-display text-xl font-semibold">01 Contact</legend>
              <Field id="name" text="Full name" error={err("name")}>
                <input
                  id="name"
                  autoComplete="name"
                  className={input}
                  {...aria("name")}
                  {...register("name")}
                />
              </Field>
              <Field id="phone" text="Mobile" error={err("phone")}>
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="98765 43210…"
                  className={input}
                  {...aria("phone")}
                  {...register("phone")}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field id="email" text="Email (for the GST invoice)" error={err("email")}>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    className={input}
                    {...aria("email")}
                    {...register("email")}
                  />
                </Field>
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-4 font-display text-xl font-semibold">02 Delivery</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(
                  [
                    ["delivery", "Deliver to me", settings.delivery.days],
                    ["pickup", "Pick up in Kochi", "Ready in 2 hours, pay at the counter or online"],
                  ] as const
                ).map(([v, t1, t2]) => (
                  <label key={v} className="cursor-pointer">
                    <input type="radio" value={v} {...register("method")} className="peer sr-only" />
                    <span className="flex min-h-16 flex-col justify-center border border-paper-rule px-4 py-3 peer-checked:border-paper-ink peer-checked:bg-white/60 peer-focus-visible:outline-2 peer-focus-visible:outline-paper-ink">
                      <span className="font-medium">{t1}</span>
                      <span className="text-[0.8125rem] opacity-70">{t2}</span>
                    </span>
                  </label>
                ))}
              </div>
              {!pickup && (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field id="line1" text="House, street, area" error={err("line1")}>
                      <input
                        id="line1"
                        autoComplete="street-address"
                        className={input}
                        {...aria("line1")}
                        {...register("line1")}
                      />
                    </Field>
                  </div>
                  <Field id="city" text="City" error={err("city")}>
                    <input
                      id="city"
                      autoComplete="address-level2"
                      className={input}
                      {...aria("city")}
                      {...register("city")}
                    />
                  </Field>
                  <Field id="pin" text="PIN code" error={err("pin")}>
                    <input
                      id="pin"
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="postal-code"
                      placeholder="682035…"
                      className={input}
                      {...aria("pin")}
                      {...register("pin")}
                    />
                  </Field>
                  <Field id="state" text="State" error={err("state")}>
                    <select
                      id="state"
                      autoComplete="address-level1"
                      className={cn(input, "bg-paper")}
                      {...aria("state")}
                      {...register("state")}
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}
              <div className="mt-6 max-w-sm">
                <Field id="gstin" text="GSTIN (optional, for input credit)" error={err("gstin")}>
                  <input
                    id="gstin"
                    autoComplete="off"
                    spellCheck={false}
                    className={cn(input, "font-mono uppercase")}
                    {...aria("gstin")}
                    {...register("gstin", { setValueAs: (v: string) => v.toUpperCase().trim() })}
                  />
                </Field>
              </div>
            </fieldset>
            <Button type="submit">Continue to payment</Button>
          </form>
        ) : (
          <section aria-labelledby="pay-h" className="space-y-6">
            <h2 id="pay-h" className="font-display text-xl font-semibold">
              03 Payment
            </h2>
            <div className="border border-dashed border-paper-ink/40 p-8">
              <p className={label}>Demo payment</p>
              <p className="mt-3 max-w-md text-lg">
                Razorpay checkout opens here in the live store: UPI, cards, netbanking and EMI.
              </p>
              <p className="mt-2 text-[0.875rem] opacity-70">No money moves in this prototype.</p>
              <Button onClick={place} disabled={paying} className="mt-6">
                {paying ? "Processing…" : `Pay ${formatINR(t.total)} (demo)`}
              </Button>
            </div>
            <button
              type="button"
              onClick={() => setStep("details")}
              className={`${label} underline underline-offset-4`}
            >
              Back to details
            </button>
          </section>
        )}
      </div>
      <aside className="col-span-12 lg:col-span-4 lg:col-start-9" aria-label="Order summary">
        <div className="border border-paper-rule bg-white/40 p-6 lg:sticky lg:top-24">
          <p className="mb-2 font-display text-xl font-semibold">Order</p>
          <CartLines compact pickup={pickup} />
        </div>
      </aside>
    </div>
  );
}
