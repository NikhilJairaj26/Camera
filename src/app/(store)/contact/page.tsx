import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/store/ContactForm";
import { Button } from "@/components/ui/Button";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Contact and service" };
const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase text-steel";
const SERVICES = [
  ["Sensor cleaning", "From 1,200 rupees. Same day if you drop off before noon."],
  ["Warranty claims", "We file with the brand service centre and track it for you."],
  ["Firmware and setup", "Free for anything bought here."],
];

export default async function Contact() {
  const settings = await repo.settings.getSettings();
  return (
    <div className="container-grid grid grid-cols-12 gap-x-6 gap-y-12 pt-32 pb-24">
      <header className="col-span-12 lg:col-span-5">
        <p className={label}>Contact / service</p>
        <h1 className="mt-3 text-[2.75rem] font-semibold tracking-[-0.04em] md:text-[4.5rem]">
          Ask us anything.
        </h1>
        <p className="mt-6 max-w-md text-lg text-bone/80">
          Quotes, sensor cleaning, repairs, or which lens to buy. WhatsApp is fastest.
        </p>
        <Button
          href={`https://wa.me/${settings.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8"
        >
          WhatsApp us
        </Button>
        <dl className="mt-12 border-t border-rule">
          {SERVICES.map(([t, d]) => (
            <div key={t} className="border-b border-rule py-4">
              <dt className="font-medium">{t}</dt>
              <dd className="mt-1 text-bone/70">{d}</dd>
            </div>
          ))}
        </dl>
      </header>
      <div className="col-span-12 lg:col-span-6 lg:col-start-7">
        <Suspense>
          <ContactForm />
        </Suspense>
      </div>
    </div>
  );
}
