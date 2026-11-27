"use client";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export function WhatsAppButton({ number }: { number: string }) {
  const pathname = usePathname();
  if (pathname.startsWith("/checkout")) return null;
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent("Hi, I have a question about some gear.")}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-6 bottom-14 z-40 inline-flex min-h-11 items-center gap-2 rounded-xs border border-rule bg-graphite px-4 font-mono text-[0.75rem] tracking-[0.08em] text-bone uppercase transition-colors duration-150 hover:border-steel hover:bg-graphite-2 md:right-8 md:bottom-8"
    >
      <MessageCircle className="size-4" strokeWidth={1.5} aria-hidden />
      WhatsApp us
    </a>
  );
}
