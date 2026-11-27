import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-signal text-bone hover:bg-[#cc3624] active:bg-[#b62f1f]",
  secondary: "border border-rule text-bone hover:border-steel hover:bg-graphite-2",
  ghost: "text-bone hover:bg-graphite-2",
  paper: "border border-paper-rule text-paper-ink hover:border-paper-ink",
} as const;

type Common = { variant?: keyof typeof variants; className?: string; children: ReactNode };
type ButtonProps =
  | (Common & ({ href: string } & Omit<ComponentProps<typeof Link>, "className">))
  | (Common & { href?: undefined } & Omit<ComponentProps<"button">, "className">);

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  const cls = cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xs px-5 font-mono text-[0.8125rem] font-medium tracking-[0.08em] uppercase transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40",
    variants[variant],
    className,
  );
  if (props.href !== undefined) return <Link {...(props as ComponentProps<typeof Link>)} className={cls} />;
  return <button type="button" {...(props as ComponentProps<"button">)} className={cls} />;
}
