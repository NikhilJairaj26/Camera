"use client";
import { useState, type ReactNode } from "react";
import { ZoomRing } from "@/components/motion/ZoomRing";
import { FrameCorners } from "@/components/ui/FrameCorners";

/** Product media frames scrubbed with the ZoomRing. Arrow keys on the ring step frames. */
export function Gallery({ frames, labels }: { frames: ReactNode[]; labels: string[] }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <FrameCorners className="bg-graphite" cornerClassName="m-3" size={16}>
        <div data-product-media className="relative aspect-[4/3] overflow-hidden" aria-live="polite">
          {frames.map((f, k) => (
            <div
              key={k}
              aria-hidden={k !== i}
              className="absolute inset-0 transition-[opacity,filter] duration-[280ms] ease-lens"
              style={{ opacity: k === i ? 1 : 0, filter: k === i ? "none" : "blur(6px)" }}
            >
              {f}
            </div>
          ))}
        </div>
      </FrameCorners>
      {frames.length > 1 && (
        <ZoomRing count={frames.length} index={i} onChange={setI} labels={labels} className="mt-4" />
      )}
    </div>
  );
}
