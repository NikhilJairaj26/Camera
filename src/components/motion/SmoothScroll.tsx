"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useAdmin } from "@/lib/store/admin";
import { useShop } from "@/lib/store/shop";
import { useUi } from "@/lib/store/ui";

let lenis: Lenis | null = null;
/** The page's Lenis instance, or null under reduced motion. */
export const getLenis = () => lenis;

/** Single scroll + RAF owner: Lenis driven by gsap.ticker, feeding ScrollTrigger. Also rehydrates persisted stores. */
export function SmoothScroll() {
  useEffect(() => {
    useUi.persist.rehydrate();
    useAdmin.persist.rehydrate();
    useShop.persist.rehydrate();
    // admin edits in another tab show up here live
    const onStorage = (e: StorageEvent) => {
      if (e.key === "aperture-admin") useAdmin.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    if (prefersReducedMotion()) return () => window.removeEventListener("storage", onStorage);
    const instance = new Lenis({ lerp: 0.1, syncTouch: false, autoRaf: false });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => instance.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      window.removeEventListener("storage", onStorage);
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
