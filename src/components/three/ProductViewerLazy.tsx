"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Hotspot } from "./ProductViewer";

const Viewer = dynamic(() => import("./ProductViewer"), { ssr: false });

/** Mounts the R3F viewer only when scrolled near; shows `fallback` (the gallery) until then and on failure. */
export function ProductViewerLazy({
  url,
  alt,
  hotspots,
  fallback,
}: {
  url: string;
  alt: string;
  hotspots?: Hotspot[];
  fallback: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setShow(true), { rootMargin: "200px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return <div ref={ref}>{show ? <Viewer url={url} alt={alt} hotspots={hotspots} /> : fallback}</div>;
}
