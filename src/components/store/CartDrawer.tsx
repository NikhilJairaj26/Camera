"use client";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useShop } from "@/lib/store/shop";
import { Button } from "@/components/ui/Button";
import { CartLines } from "./CartLines";

/** Slide-in cart on a native <dialog>; opened from the nav cart icon or "add all to cart". */
export function CartDrawer() {
  const open = useShop((s) => s.cartOpen);
  const count = useShop((s) => s.cart.length);
  const set = useShop((s) => s.set);
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => set({ cartOpen: false }), [pathname, set]);

  return (
    <dialog
      ref={ref}
      onClose={() => set({ cartOpen: false })}
      onClick={(e) => e.target === ref.current && set({ cartOpen: false })}
      aria-label="Cart"
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md overscroll-contain border-l border-rule bg-ink p-0 text-bone backdrop:bg-ink/70"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-rule px-6 py-4">
          <p className="font-display text-xl font-semibold">Cart</p>
          <button
            type="button"
            onClick={() => set({ cartOpen: false })}
            aria-label="Close cart"
            className="inline-flex size-11 items-center justify-center hover:bg-graphite-2"
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6" data-lenis-prevent>
          <CartLines compact />
        </div>
        {count > 0 && (
          <div className="grid grid-cols-2 gap-2 border-t border-rule p-6">
            <Button href="/cart" variant="secondary">
              View cart
            </Button>
            <Button href="/checkout">Checkout</Button>
          </div>
        )}
      </div>
    </dialog>
  );
}
