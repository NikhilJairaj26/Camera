import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopPage } from "@/components/store/ShopPage";
import { repo } from "@/lib/repo";

export async function generateStaticParams() {
  return (await repo.catalog.listCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const c = await repo.catalog.getCategory((await params).category);
  return { title: c ? c.name : "Shop" };
}

export default async function Category({ params }: PageProps<"/shop/[category]">) {
  const c = await repo.catalog.getCategory((await params).category);
  if (!c) notFound();
  return <ShopPage category={c} />;
}
