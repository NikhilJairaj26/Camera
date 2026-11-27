import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "About" };
const label = "font-mono text-[0.6875rem] tracking-[0.08em] uppercase";
const TEAM = [
  ["Store lead", "Two decades behind the counter, still shoots weddings most weekends."],
  ["Service bench", "Sensor cleaning, calibration and warranty paperwork for four brands."],
  ["Video desk", "Builds cinema kits and tests every gimbal before it leaves."],
  ["Rentals", "Cleans, updates and checks every rental between bookings."],
];

export default async function About() {
  const [settings, credits] = await Promise.all([repo.settings.getSettings(), repo.content.listCredits()]);
  return (
    <div className="pt-32">
      <header className="container-grid grid grid-cols-12 gap-x-6 gap-y-6 pb-16">
        <p className={`${label} col-span-12 text-steel md:col-span-3`}>About</p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5.5rem]">
          A camera shop run by people who shoot.
        </h1>
        <div className="col-span-12 grid gap-6 text-lg text-bone/80 md:col-span-7 md:col-start-4 md:grid-cols-2">
          <p>
            We started as a counter in Ernakulam where photographers came to argue about lenses. The arguing
            never stopped; we just added stock, a service bench and a rental shelf.
          </p>
          <p>
            Everything we sell comes through the authorised channel with a GST invoice. If we would not use it
            on a paid job, it is not on the shelf.
          </p>
        </div>
      </header>

      <section className="container-grid section" aria-labelledby="team-h">
        <SectionHeader id="team-h" index="01" eyebrow="The counter" title="Who you will talk to." />
        <ul className="mt-12 grid border-t border-l border-rule sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map(([role, line], i) => (
            <li key={role} className="flex min-h-56 flex-col border-r border-b border-rule p-6">
              <span className={`${label} text-steel tabular-nums`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-auto font-display text-2xl font-semibold">{role}</span>
              <span className="mt-2 text-bone/70">{line}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-grid section pt-0" aria-labelledby="visit-h">
        <SectionHeader
          id="visit-h"
          index="02"
          eyebrow="Visit"
          title="Bring your camera. Try before you buy."
        />
        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-10">
          <address className="col-span-12 text-lg not-italic md:col-span-5">
            {settings.address}
            <span className="mt-4 block font-mono text-[0.9375rem] tabular-nums">
              {settings.phones.join(" / ")}
            </span>
            <Button
              href={settings.mapUrl}
              variant="secondary"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8"
            >
              Open in Maps
            </Button>
          </address>
          <dl className="col-span-12 border-t border-rule md:col-span-5 md:col-start-8">
            {settings.hours.map((h) => (
              <div key={h.days} className="flex justify-between border-b border-rule py-4">
                <dt>{h.days}</dt>
                <dd className="font-mono tabular-nums">{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="credits" className="container-grid section pt-0" aria-labelledby="credits-h">
        <SectionHeader id="credits-h" index="03" eyebrow="Credits" title="Fonts, models and photos we use." />
        <ul className="mt-10 border-t border-rule">
          {credits.map((c) => (
            <li key={c.asset} className="grid gap-1 border-b border-rule py-4 md:grid-cols-4">
              <span className="font-medium">{c.asset}</span>
              <span className="text-bone/70">{c.author}</span>
              <span className={`${label} text-steel`}>{c.license}</span>
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${label} underline underline-offset-4 md:text-right`}
              >
                Source
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
