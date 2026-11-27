import type { Metadata } from "next";
import Link from "next/link";
import { JournalCover } from "@/components/store/JournalCover";
import { formatDate } from "@/lib/format";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Journal" };

export default async function Journal() {
  const posts = [...(await repo.content.listJournal())].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
  return (
    <div className="container-grid pt-32 pb-24">
      <header className="grid grid-cols-12 gap-x-6 gap-y-4 pb-12">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          Journal
        </p>
        <h1 className="col-span-12 text-[2.75rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[5rem]">
          Buying advice from people who shoot for a living.
        </h1>
      </header>
      <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p, i) => (
          <li key={p.id}>
            <Link href={`/journal/${p.slug}`} className="group block">
              <JournalCover
                post={p}
                index={i}
                className="transition-colors duration-150 group-hover:bg-graphite-2"
              />
              <p className="mt-4 font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase">
                {formatDate(p.publishedAt)}
              </p>
              <p className="mt-2 text-bone/80">{p.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
