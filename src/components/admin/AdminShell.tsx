"use client";
import {
  BarChart3,
  BookOpen,
  Boxes,
  FileText,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Layers,
  RotateCcw,
  Settings,
  Tags,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/admin/ui/button";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";
import { cn } from "@/lib/cn";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";

type Role = "owner" | "staff" | "editor";
const NAV: { href: string; label: string; icon: typeof Home; roles?: Role[] }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "staff"] },
  { href: "/admin/products", label: "Products", icon: Boxes, roles: ["owner", "staff"] },
  { href: "/admin/prices", label: "Prices & stock", icon: Tags, roles: ["owner", "staff"] },
  { href: "/admin/media", label: "Media", icon: ImageIcon, roles: ["owner", "staff"] },
  { href: "/admin/specs", label: "Spec templates", icon: FileText, roles: ["owner"] },
  { href: "/admin/categories", label: "Taxonomy", icon: Layers, roles: ["owner"] },
  { href: "/admin/home", label: "Home builder", icon: Home, roles: ["owner"] },
  { href: "/admin/kits", label: "Kits", icon: Boxes, roles: ["owner", "staff"] },
  { href: "/admin/orders", label: "Inbox", icon: Inbox, roles: ["owner", "staff"] },
  { href: "/admin/journal", label: "Journal", icon: BookOpen },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, roles: ["owner"] },
  { href: "/admin/settings", label: "Settings", icon: Settings, roles: ["owner"] },
  { href: "/admin/users", label: "Users", icon: Users, roles: ["owner"] },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { authed, role, set, reset } = useAdmin();
  const [ready, setReady] = useState(false);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    useAdmin.persist.rehydrate();
    useShop.persist.rehydrate();
    const onStorage = (e: StorageEvent) => e.key === "aperture-admin" && useAdmin.persist.rehydrate();
    window.addEventListener("storage", onStorage);
    const t = window.setTimeout(() => setReady(true), 0);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.clearTimeout(t);
    };
  }, []);

  if (!ready) return <div className="admin min-h-dvh" />;

  if (!authed)
    return (
      <div className="admin grid min-h-dvh place-items-center p-6">
        <form
          className="w-full max-w-sm space-y-5 rounded-md border bg-card p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === "demo") set(() => ({ authed: true }));
            else setErr("Wrong password. Demo password: demo");
          }}
        >
          <div>
            <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
              Aperture &amp; Co. / Admin
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold">Sign in</h1>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="username" defaultValue="owner@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pw">Password</Label>
            <Input
              id="pw"
              type="password"
              autoComplete="current-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              aria-invalid={!!err}
            />
            {err && <p className="text-sm text-destructive">{err}</p>}
          </div>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
          <p className="text-sm text-muted-foreground">
            Phase 1 demo: password is “demo”. Edits are saved in this browser.
          </p>
        </form>
      </div>
    );

  const nav = NAV.filter((n) => !n.roles || n.roles.includes(role));
  const allowed = nav.some((n) =>
    n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href),
  );

  return (
    <div className="admin min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <aside className="border-b bg-card md:sticky md:top-0 md:h-dvh md:border-r md:border-b-0">
        <div className="flex items-center justify-between p-4 md:block">
          <Link href="/admin" className="font-display text-lg font-semibold tracking-[-0.02em]">
            Aperture &amp; Co.
          </Link>
          <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase md:mt-1">
            CMS / demo data
          </p>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-2 pb-2 md:block md:space-y-0.5 md:pb-0"
        >
          {nav.map((n) => {
            const on =
              n.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(n.href) ||
                  (n.href === "/admin/orders" && /\/admin\/(quotes|rentals|trade-ins)/.test(pathname)) ||
                  (n.href === "/admin/categories" && /\/admin\/(brands|mounts)/.test(pathname));
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-sm px-3 py-2 text-sm hover:bg-secondary",
                  on && "bg-secondary font-medium",
                )}
              >
                <n.icon className="size-4" aria-hidden />
                {n.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center gap-3 border-b px-6 py-3">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">View as</span>
            <select
              value={role}
              onChange={(e) => set(() => ({ role: e.target.value as Role }))}
              className="h-9 rounded-sm border bg-card px-2 text-sm"
            >
              <option value="owner">Owner</option>
              <option value="staff">Staff (no price edits)</option>
              <option value="editor">Editor (journal only)</option>
            </select>
          </label>
          <div className="ml-auto flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/" target="_blank">
                View storefront
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (
                  window.confirm(
                    "Reset all demo edits? Prices, products, inbox and content go back to the seed data.",
                  )
                )
                  reset();
              }}
            >
              <RotateCcw className="size-4" aria-hidden /> Reset demo data
            </Button>
            <Button variant="ghost" size="sm" onClick={() => set(() => ({ authed: false }))}>
              Sign out
            </Button>
          </div>
        </header>
        <main className="p-6 md:p-8">
          {allowed ? (
            children
          ) : (
            <p className="text-muted-foreground">Your role does not have access to this section.</p>
          )}
        </main>
      </div>
    </div>
  );
}
