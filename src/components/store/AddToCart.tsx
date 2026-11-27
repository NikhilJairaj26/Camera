"use client";
import { useRef, useState } from "react";
import type { ProductListing } from "@/lib/data/schemas";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useShop } from "@/lib/store/shop";
import { useUi } from "@/lib/store/ui";
import { Button } from "@/components/ui/Button";

/**
 * Shutter add-to-cart (MOTION.md #11): 120ms black blink over the product media, then the media
 * thumbnail flies into the cart icon. Optional shutter sound (muted by default, HUD toggle).
 * Reduced motion: no blink or flight, just the confirmation.
 */
export function useShutterAddToCart() {
  const sound = useUi((s) => s.sound);
  return (media: HTMLElement | null) => {
    if (sound) new Audio("/sounds/shutter.mp3").play().catch(() => {});
    if (!media || prefersReducedMotion()) return;
    const r = media.getBoundingClientRect();
    const blink = document.createElement("div");
    Object.assign(blink.style, {
      position: "fixed",
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      background: "#000",
      zIndex: "90",
      pointerEvents: "none",
    });
    document.body.append(blink);
    gsap.to(blink, { opacity: 0, duration: 0.06, delay: 0.06, onComplete: () => blink.remove() });

    const cart = document.querySelector<HTMLElement>("[data-cart-icon]");
    if (!cart) return;
    const c = cart.getBoundingClientRect();
    const ghost = media.cloneNode(true) as HTMLElement;
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${r.left}px`,
      top: `${r.top}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
      margin: "0",
      zIndex: "91",
      pointerEvents: "none",
      transformOrigin: "top left",
    });
    ghost.setAttribute("aria-hidden", "true");
    document.body.append(ghost);
    gsap.to(ghost, {
      x: c.left + c.width / 2 - r.left,
      y: c.top + c.height / 2 - r.top,
      scale: 24 / r.width,
      opacity: 0.4,
      duration: 0.55,
      delay: 0.12,
      ease: "shutter",
      onComplete: () => {
        ghost.remove();
        gsap.fromTo(cart, { scale: 1.25 }, { scale: 1, duration: 0.28, ease: "lensRing" });
      },
    });
  };
}

export function AddToCart({
  product,
  variantId,
  mediaRef,
  mediaSelector,
  className,
}: {
  product: ProductListing;
  variantId: string;
  mediaRef?: React.RefObject<HTMLElement | null>;
  mediaSelector?: string;
  className?: string;
}) {
  const add = useShop((s) => s.add);
  const shutter = useShutterAddToCart();
  const [done, setDone] = useState(false);
  const timer = useRef<number>(undefined);
  const v = product.variants.find((x) => x.id === variantId) ?? product.variants[0];
  const out = !v || v.stock <= 0;

  return (
    <div className={className}>
      <Button
        disabled={out || product.priceOnRequest}
        onClick={() => {
          add({
            variantId: v.id,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            label: v.label,
          });
          shutter(
            mediaRef?.current ?? (mediaSelector ? document.querySelector<HTMLElement>(mediaSelector) : null),
          );
          setDone(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setDone(false), 2400);
        }}
        className="w-full"
      >
        {out ? "Sold out" : "Add to cart"}
      </Button>
      <p role="status" className="mt-2 min-h-5 font-mono text-[0.6875rem] tracking-[0.06em] text-bone/70">
        {done ? `Added ${product.name} (${v.label}) to your cart.` : ""}
      </p>
    </div>
  );
}
