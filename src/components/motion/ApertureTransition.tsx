"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { duration, prefersReducedMotion } from "@/lib/motion";
import { useUi } from "@/lib/store/ui";
import { getLenis } from "./SmoothScroll";

const BLADES = 9;
const OPEN = 128; // nonagon inradius (viewBox units) that clears any viewport with `slice`
const SHUT = -1;
const TWIST = 40; // iris rotation while closing, degrees

/**
 * Route-change iris: 9 blades close (350ms shutter) on internal link click, the route changes behind
 * the closed iris, then they open (400ms). Intercepts same-origin <a> clicks globally so every
 * next/link gets it for free. Opt out per link with data-no-transition. Reduced motion: 150ms fade.
 */
export function ApertureTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const closed = useRef(false);
  const takeShot = useUi((s) => s.takeShot);
  const api = useRef<{ open: () => void; close: (href: string) => void } | null>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const blades = "[data-blade]";
      const iris = "[data-iris]";
      gsap.set(blades, { x: OPEN });
      gsap.set(iris, { rotation: 0, svgOrigin: "0 0" });

      const open = () => {
        if (!closed.current) return;
        closed.current = false;
        getLenis()?.scrollTo(0, { immediate: true, force: true });
        const tl = gsap.timeline({
          onComplete: () => gsap.set(root.current, { autoAlpha: 0, pointerEvents: "none" }),
        });
        if (prefersReducedMotion())
          tl.to("[data-fade]", { opacity: 0, duration: duration.micro, ease: "none" });
        else
          tl.to(blades, { x: OPEN, duration: duration.transitionIn, ease: "lensRing" }, 0.05).to(
            iris,
            { rotation: 0, svgOrigin: "0 0", duration: duration.transitionIn, ease: "lensRing" },
            0.05,
          );
      };

      const close = (href: string) => {
        if (closed.current) return;
        closed.current = true;
        const tl = gsap.timeline({
          onComplete: () => {
            router.push(href);
            // safety: if the route never commits, never leave the screen shuttered
            window.setTimeout(() => api.current?.open(), 4000);
          },
        });
        tl.set(root.current, { autoAlpha: 1, pointerEvents: "auto" });
        if (prefersReducedMotion())
          tl.fromTo("[data-fade]", { opacity: 0 }, { opacity: 1, duration: duration.micro, ease: "none" });
        else
          tl.to(blades, { x: SHUT, duration: duration.transitionOut, ease: "shutter" }, 0).to(
            iris,
            { rotation: TWIST, svgOrigin: "0 0", duration: duration.transitionOut, ease: "shutter" },
            0,
          );
      };

      api.current = { open: contextSafe!(open), close: contextSafe!(close) };
    },
    { scope: root },
  );

  // Route committed: open the iris and count the frame on the HUD.
  useEffect(() => {
    api.current?.open();
    takeShot();
  }, [pathname, takeShot]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.hasAttribute("download") || "noTransition" in a.dataset) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation(); // keep next/link from navigating before the iris is shut
      api.current?.close(url.pathname + url.search + url.hash);
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return (
    <div ref={root} aria-hidden className="pointer-events-none invisible fixed inset-0 z-[100] opacity-0">
      <div data-fade className="absolute inset-0 bg-ink opacity-0" />
      <svg
        viewBox="-100 -100 200 200"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        <g data-iris>
          {Array.from({ length: BLADES }, (_, i) => (
            <g key={i} transform={`rotate(${(360 / BLADES) * i})`}>
              <path
                data-blade
                d="M0,-24 L300,-300 L300,300 L0,300 Z"
                fill="var(--graphite)"
                stroke="var(--rule)"
                strokeWidth={0.5}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
