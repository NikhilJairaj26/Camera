"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";
import { useCatalog } from "./CatalogProvider";

const TOPICS = [
  ["quote", "Price quote"],
  ["cleaning", "Sensor cleaning"],
  ["repair", "Repair or warranty"],
  ["general", "Something else"],
] as const;
const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase text-steel";
const field = "mt-1.5 min-h-12 w-full rounded-xs border border-rule bg-ink px-3 text-bone";

/** Contact, quote and service booking in one form. ?topic=quote&product=slug or &kit=a,b prefills it. */
export function ContactForm() {
  const sp = useSearchParams();
  const { variants } = useCatalog();
  const user = useShop((s) => s.user);
  const setAdmin = useAdmin((s) => s.set);
  const slugs = [sp.get("product"), ...(sp.get("kit")?.split(",") ?? [])].filter(Boolean) as string[];
  const items = Object.values(variants).filter(
    (v, i, all) => slugs.includes(v.slug) && all.findIndex((x) => x.slug === v.slug) === i,
  );
  const [topic, setTopic] = useState(sp.get("topic") ?? "general");
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: "",
    message: items.length ? `Please quote for: ${items.map((i) => i.name).join(", ")}.` : "",
    date: "",
  });
  const [sent, setSent] = useState(false);

  if (sent)
    return (
      <div role="status" className="border border-rule p-8">
        <p className={label}>Received</p>
        <p className="mt-3 font-display text-2xl font-semibold">
          We reply within working hours, usually on WhatsApp.
        </p>
      </div>
    );

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (topic === "quote")
          setAdmin((s) => ({
            added: {
              ...s.added,
              quotes: [
                {
                  id: `q-web-${Date.now()}`,
                  customer: { name: form.name, email: form.email, phone: form.phone, city: "" },
                  items: items.map((i) => ({ variantId: i.variantId, qty: 1, price: i.price.price })),
                  message: form.message,
                  status: "new",
                  createdAt: new Date().toISOString(),
                },
                ...s.added.quotes,
              ],
            },
          }));
        setSent(true);
      }}
    >
      <fieldset>
        <legend className={`${label} mb-2`}>What do you need?</legend>
        <div className="grid grid-cols-2 gap-2">
          {TOPICS.map(([v, t]) => (
            <label key={v} className="cursor-pointer">
              <input
                type="radio"
                name="topic"
                value={v}
                checked={topic === v}
                onChange={() => setTopic(v)}
                className="peer sr-only"
              />
              <span className="flex min-h-12 items-center border border-rule px-4 peer-checked:border-bone peer-checked:bg-graphite peer-focus-visible:outline-2 peer-focus-visible:outline-bone">
                {t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        {(
          [
            ["name", "Full name", "name", "text"],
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
              value={form[k]}
              onChange={(e) => setForm({ ...form, [k]: e.target.value })}
              className={field}
            />
          </label>
        ))}
      </div>
      <label className="block">
        <span className={label}>Email</span>
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          spellCheck={false}
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className={field}
        />
      </label>
      {(topic === "cleaning" || topic === "repair") && (
        <label className="block">
          <span className={label}>Preferred drop-off date</span>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className={`${field} [color-scheme:dark]`}
          />
        </label>
      )}
      <label className="block">
        <span className={label}>Message</span>
        <textarea
          name="message"
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className={`${field} py-3`}
        />
      </label>
      <Button type="submit">
        {topic === "quote" ? "Request quote" : topic === "general" ? "Send message" : "Book a slot"}
      </Button>
    </form>
  );
}
