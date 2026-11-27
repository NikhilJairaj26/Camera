import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { RichText } from "@/components/store/RichText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatDate } from "@/lib/format";
import { repo } from "@/lib/repo";

export async function generateStaticParams() {
  return (await repo.content.listJournal()).map((j) => ({ slug: j.slug }));
}
export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const j = await repo.content.getJournalPost((await params).slug);
  return j ? { title: j.title, description: j.excerpt } : {};
}

export default async function Article({ params }: PageProps<"/journal/[slug]">) {
  const post = await repo.content.getJournalPost((await params).slug);
  if (!post) notFound();
  const [products, now] = await Promise.all([
    repo.catalog.listProducts({ ids: post.productIds }),
    repo.settings.now(),
  ]);
  return (
    <article className="pt-32 pb-24">
      <header className="container-grid grid grid-cols-12 gap-x-6 gap-y-4">
        <p className="col-span-12 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase md:col-span-3">
          <Link href="/journal" className="hover:text-bone">
            Journal
          </Link>{" "}
          / {formatDate(post.publishedAt)}
        </p>
        <h1 className="col-span-12 text-[2.5rem] font-semibold tracking-[-0.04em] md:col-span-9 md:text-[4.5rem]">
          {post.title}
        </h1>
        <p className="col-span-12 max-w-2xl text-xl text-bone/80 md:col-span-7 md:col-start-4">
          {post.excerpt}
        </p>
      </header>
      <div className="container-grid mt-16 grid grid-cols-12 gap-x-6">
        <div className="col-span-12 max-w-[68ch] space-y-6 text-lg leading-relaxed text-bone/90 md:col-span-7 md:col-start-4 [&_blockquote]:border-l [&_blockquote]:border-signal [&_blockquote]:pl-5 [&_h2]:pt-6 [&_h2]:text-3xl [&_h2]:font-semibold [&_h3]:text-xl [&_li]:ml-5 [&_ul]:list-disc">
          <RichText doc={post.body} />
        </div>
      </div>
      {products.length > 0 && (
        <section className="container-grid section pb-0" aria-labelledby="in-article">
          <SectionHeader id="in-article" eyebrow="In this article" title="The gear we talk about." />
          <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <li key={p.id} className="flex">
                <ProductCard product={p} now={now} className="w-full" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
