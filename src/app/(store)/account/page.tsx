import type { Metadata } from "next";
import { Account } from "@/components/store/Account";
import { repo } from "@/lib/repo";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const [products, now] = await Promise.all([repo.catalog.listProducts(), repo.settings.now()]);
  return (
    <div className="container-grid pt-32 pb-24">
      <Account products={products} now={now} />
    </div>
  );
}
