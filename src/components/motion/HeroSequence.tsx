"use client";
import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { useAdmin } from "@/lib/store/admin";

export type HeroManifest = {
  frames: number;
  pattern: string;
  sizes: number[];
  formats: string[];
  labels?: string;
  poster?: string;
  labelWindow?: [number, number, number, number];
};
export type HeroCopy = { eyebrow: string; headline: string; sub: string };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (p: number, a: number, b: number, fade = 0.04) => clamp((p - a) / fade) * clamp((b - p) / fade);

// Exploded camera parts, back to front. z = assembled depth along the optical axis.
type Part = { key: string; z: number; kind: "disc" | "plate" | "body"; w: number; h: number; label?: string };
const PARTS: Part[] = [
  { key: "lcd", z: 40, kind: "plate", w: 270, h: 170 },
  { key: "body", z: 0, kind: "body", w: 330, h: 210, label: "Magnesium shell, weather sealed" },
  { key: "ibis", z: -24, kind: "plate", w: 170, h: 130, label: "5-axis stabilisation" },
  { key: "sensor", z: -40, kind: "plate", w: 120, h: 80, label: "33MP back-illuminated sensor" },
  { key: "shutter", z: -56, kind: "plate", w: 150, h: 112, label: "Focal-plane shutter" },
  { key: "mount", z: -78, kind: "disc", w: 84, h: 84, label: "Lens mount, 4 bayonet tabs" },
  { key: "rear", z: -110, kind: "disc", w: 90, h: 90 },
  { key: "zoom", z: -150, kind: "disc", w: 100, h: 100 },
  { key: "focus", z: -190, kind: "disc", w: 100, h: 100 },
  { key: "front", z: -226, kind: "disc", w: 96, h: 96, label: "Front element, nano-coated" },
];
const LABELLED = PARTS.filter((p) => p.label);

// Labels for the Blender render. Anchor keys match labels.json (exported from blender/hero_camera.blend).
// lift: leader length multiplier, to keep neighbouring label boxes apart
const RENDER_LABELS: { key: string; name: string; spec: string; up: boolean; mobile: boolean; lift?: number }[] = [
  { key: "lens", name: "Optical block", spec: "Coated glass, machined barrel", up: true, mobile: true },
  {
    key: "elements",
    name: "6 lens elements",
    spec: "Low-dispersion, multi-coated",
    up: false,
    mobile: false,
  },
  { key: "aperture", name: "9-blade iris", spec: "Rounded blades, smooth bokeh", up: true, mobile: false },
  {
    key: "shutter",
    name: "Focal-plane shutter",
    spec: "Twin metal curtains, 1/4000 s",
    up: true,
    mobile: true,
  },
  { key: "sensor", name: "Image sensor", spec: "Full-frame, back-illuminated", up: false, mobile: true },
  { key: "board", name: "Image processor", spec: "Main logic board", up: true, mobile: false, lift: 2 },
  { key: "top", name: "Top plate", spec: "Rangefinder, dials, release", up: false, mobile: false },
  { key: "battery", name: "Power", spec: "Battery and card bay", up: false, mobile: false },
];

export function HeroSequence({ copy: base, manifest }: { copy: HeroCopy; manifest: HeroManifest | null }) {
  const root = useRef<HTMLElement>(null);
  const edited = useAdmin((s) => s.homeSections?.find((h) => h.type === "hero")?.config) as
    Partial<HeroCopy> | undefined;
  const copy = { ...base, ...edited };

  useGSAP(
    () => {
      const section = root.current!;
      const canvas = section.querySelector("canvas")!;
      const ctx = canvas.getContext("2d")!;
      const labels = [...section.querySelectorAll<HTMLElement>("[data-label]")];
      const rlabels = [...section.querySelectorAll<HTMLElement>("[data-rlabel]")];
      const LW = manifest?.labelWindow ?? [0.48, 0.56, 0.68, 0.74];
      let anchors: Record<string, [number, number]>[] | null = null;
      let rlabelW: number[] = [];
      const copyEl = section.querySelector<HTMLElement>("[data-copy]")!;
      const cue = section.querySelector<HTMLElement>("[data-cue]")!;
      const css = getComputedStyle(document.documentElement);
      const INK = css.getPropertyValue("--ink").trim() || "#0b0b0c";
      const BONE = css.getPropertyValue("--bone").trim() || "#e9e6df";
      const SIGNAL = css.getPropertyValue("--signal").trim() || "#e5432f";
      let W = 0;
      let H = 0;
      let last = 0;
      let labelW: number[] = [];

      const resize = () => {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        W = canvas.clientWidth;
        H = canvas.clientHeight;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        labelW = labels.map((l) => l.offsetWidth); // measured on resize only, never per frame
        rlabelW = rlabels.map((l) => l.offsetWidth);
        draw(last);
      };

      // ---- image-sequence mode (Blender renders) --------------------------------
      const frames: (HTMLImageElement | null)[] = manifest ? Array(manifest.frames).fill(null) : [];
      if (manifest) {
        const size = window.innerWidth > 1100 ? "" : "960/";
        const fmt = manifest.formats[0];
        const src = (i: number) =>
          `/renders/hero/${size}${manifest.pattern.replace("{n4}", String(i + 1).padStart(4, "0"))}.${fmt}`;
        const load = (i: number) => {
          const img = new Image();
          img.src = src(i);
          img
            .decode()
            .then(() => {
              frames[i] = img;
              if (i === 0) draw(last);
            })
            .catch(() => {});
        };
        if (prefersReducedMotion()) {
          load(Math.round(((LW[1] + LW[2]) / 2) * (manifest.frames - 1)));
        } else {
          for (let i = 0; i < Math.min(20, manifest.frames); i++) load(i);
          window.setTimeout(() => {
            for (let i = 20; i < manifest.frames; i++) load(i);
          }, 400);
        }
        if (manifest.labels) {
          fetch(`/renders/hero/${manifest.labels}`)
            .then((r) => r.json())
            .then((j: { data: Record<string, [number, number]>[] }) => {
              anchors = j.data;
              draw(last);
            })
            .catch(() => {});
        }
      }
      const drawFrame = (p: number) => {
        const n = Math.round(p * (frames.length - 1));
        let img: HTMLImageElement | null = null;
        for (let d = 0; d < frames.length && !img; d++) img = frames[n - d] ?? frames[n + d] ?? null;
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, W, H);
        if (!img) return;
        const portrait = W / H < 1;
        let s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        // zoom out while exploded so the whole spread fits; tighter when assembled
        const out = ease(clamp((p - 0.2) / 0.25)) * (1 - ease(clamp((p - 0.72) / 0.13)));
        if (portrait) {
          s = (W / img.naturalWidth) * lerp(1.9, 1.05, out);
        } else {
          const contain = Math.min(W / img.naturalWidth, H / img.naturalHeight) * 1.02;
          s = lerp(s, Math.min(s, contain), out);
        }
        const w = img.naturalWidth * s;
        const h = img.naturalHeight * s;
        // desktop: slide the assembled camera right while the headline is on screen
        const shift = !portrait && W >= 1024 ? W * 0.14 * (1 - ease(clamp(p / 0.18))) : 0;
        const x0 = (W - w) / 2 + shift;
        const y0 = portrait ? H * 0.42 - h / 2 : (H - h) / 2;
        ctx.drawImage(img, x0, y0, w, h);
        drawRenderLabels(p, x0, y0, w, h);
      };

      // leader lines on canvas + HTML labels, tracking the 3D anchors exported from Blender
      const drawRenderLabels = (p: number, x0: number, y0: number, w: number, h: number) => {
        const [a, b, c, d] = LW;
        const lv = p < a || p > d ? 0 : p < b ? (p - a) / (b - a) : p > c ? 1 - (p - c) / (d - c) : 1;
        const mobile = W < 768;
        const L = mobile ? 34 : 56;
        rlabels.forEach((el, i) => {
          const spec = RENDER_LABELS[i];
          const pt =
            anchors?.[Math.min(anchors.length - 1, Math.round(p * (anchors.length - 1)))]?.[spec.key];
          if (!lv || !pt || (mobile && !spec.mobile)) {
            el.style.opacity = "0";
            return;
          }
          const ax = x0 + pt[0] * w;
          const ay = y0 + pt[1] * h;
          const ly = spec.up ? ay - L * (spec.lift ?? 1) : ay + L * (spec.lift ?? 1);
          ctx.save();
          ctx.globalAlpha = lv;
          ctx.strokeStyle = BONE;
          ctx.fillStyle = INK;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.globalAlpha = lv * 0.5;
          ctx.beginPath();
          ctx.moveTo(ax, spec.up ? ay - 5 : ay + 5);
          ctx.lineTo(ax, ly);
          ctx.stroke();
          ctx.restore();
          const lx = clamp(ax + 8, 12, W - (rlabelW[i] ?? 0) - 12);
          el.style.opacity = String(lv);
          el.style.transform = `translate(${lx}px, ${ly}px) translateY(${spec.up ? "-100%" : "0"})`;
        });
      };

      // ---- procedural mode (TEMP until renders land) -----------------------------
      const drawProcedural = (p: number) => {
        const mobile = W < 768;
        const s = (Math.min(W, H) / (mobile ? 520 : 760)) * (mobile ? 0.9 : 1);
        const explode = ease(clamp((p - 0.1) / 0.45));
        const turn = ease(clamp((p - 0.7) / 0.18));
        const dive = clamp((p - 0.86) / 0.14);
        const cx = lerp(mobile ? W * 0.6 : W * lerp(0.72, 0.64, explode), W * 0.5, turn);
        const cy = lerp(mobile ? H * lerp(0.3, 0.44, explode) : H * 0.48, H * 0.5, turn);
        const fore = lerp(0.34, 1, turn); // ellipse foreshortening: side-on -> face-on
        const spread = lerp(1, 0, turn) * (1 + explode * (mobile ? 1.1 : 1.7));
        const zoom = 1 + dive * dive * 14;

        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(zoom, zoom);
        ctx.lineWidth = 1 / zoom;
        ctx.globalAlpha = 1 - clamp((dive - 0.7) / 0.3);

        const pos = (z: number) =>
          mobile
            ? { x: z * spread * 0.48 * s, y: z * spread * 0.42 * s }
            : { x: z * spread * 0.82 * s, y: z * spread * 0.2 * s };
        const anchors: Record<string, { x: number; y: number }> = {};
        const order = turn > 0.5 ? [...PARTS] : PARTS; // back to front either way (front drawn last)

        for (const part of order) {
          const { x, y } = pos(part.z);
          const w = part.w * s;
          const h = part.h * s;
          ctx.fillStyle = INK;
          ctx.strokeStyle = BONE;
          ctx.globalAlpha *= 1;
          if (part.kind === "disc") {
            const rx = w * fore;
            ctx.beginPath();
            ctx.ellipse(x, y, rx, h, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.85 * (1 - clamp((dive - 0.7) / 0.3));
            ctx.stroke();
            const rings = part.key === "front" ? [0.82, 0.62, 0.4] : part.key === "mount" ? [0.86] : [0.9];
            for (const r of rings) {
              ctx.beginPath();
              ctx.ellipse(x, y, rx * r, h * r, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            if (part.key === "focus" || part.key === "zoom") {
              ctx.save();
              ctx.globalAlpha *= 0.5;
              for (let a = 0; a < 48; a++) {
                const t = (a / 48) * Math.PI * 2;
                ctx.beginPath();
                ctx.moveTo(x + Math.cos(t) * rx * 0.9, y + Math.sin(t) * h * 0.9);
                ctx.lineTo(x + Math.cos(t) * rx, y + Math.sin(t) * h);
                ctx.stroke();
              }
              ctx.restore();
            }
            if (part.key === "mount") {
              ctx.save();
              ctx.fillStyle = SIGNAL;
              ctx.beginPath();
              ctx.arc(x, y - h * 0.93, 3 * s, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            if (part.key === "front" && dive > 0) {
              // iris inside the front element opens as we dive through
              const open = h * 0.4 * (0.15 + dive * 0.85);
              ctx.save();
              ctx.globalAlpha = 0.7;
              for (let b = 0; b < 9; b++) {
                const t = (b / 9) * Math.PI * 2 + dive * 0.8;
                ctx.beginPath();
                ctx.moveTo(x + Math.cos(t) * open * fore, y + Math.sin(t) * open);
                ctx.lineTo(x + Math.cos(t + 1.1) * h * 0.4 * fore, y + Math.sin(t + 1.1) * h * 0.4);
                ctx.stroke();
              }
              ctx.restore();
            }
            anchors[part.key] = { x, y: y - h };
          } else {
            // plates: parallelogram seen side-on, rectangle face-on
            const dx = (w / 2) * fore;
            const skew = (1 - fore) * h * 0.25;
            ctx.beginPath();
            ctx.moveTo(x - dx, y - h / 2 + skew);
            ctx.lineTo(x + dx, y - h / 2 - skew);
            if (part.kind === "body") {
              // EVF hump on the top plate
              ctx.lineTo(x + dx, y + h / 2 - skew);
              ctx.lineTo(x - dx, y + h / 2 + skew);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 0.85;
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(x - dx * 0.3, y - h / 2 + skew * 0.3);
              ctx.lineTo(x - dx * 0.18, y - h / 2 - 34 * s);
              ctx.lineTo(x + dx * 0.18, y - h / 2 - 34 * s - skew * 0.4);
              ctx.lineTo(x + dx * 0.3, y - h / 2 - skew * 0.3);
              ctx.stroke();
            } else {
              ctx.lineTo(x + dx, y + h / 2 - skew);
              ctx.lineTo(x - dx, y + h / 2 + skew);
              ctx.closePath();
              ctx.fill();
              ctx.globalAlpha = 0.85;
              ctx.stroke();
              if (part.key === "sensor") {
                ctx.save();
                ctx.globalAlpha = 0.25;
                for (let g = 1; g < 6; g++) {
                  const gx = x - dx + (2 * dx * g) / 6;
                  ctx.beginPath();
                  ctx.moveTo(gx, y - h / 2);
                  ctx.lineTo(gx, y + h / 2);
                  ctx.stroke();
                }
                ctx.restore();
              }
              if (part.key === "shutter") {
                ctx.save();
                ctx.globalAlpha = 0.4;
                for (let g = 1; g < 5; g++) {
                  const gy = y - h / 2 + (h * g) / 5;
                  ctx.beginPath();
                  ctx.moveTo(x - dx, gy + skew * (1 - (2 * g) / 5));
                  ctx.lineTo(x + dx, gy - skew * (1 - (2 * g) / 5));
                  ctx.stroke();
                }
                ctx.restore();
              }
            }
            anchors[part.key] = { x, y: y - h / 2 - Math.abs(skew) - (part.kind === "body" ? 34 * s : 0) };
          }
          ctx.globalAlpha = 1 - clamp((dive - 0.7) / 0.3);
        }

        // leader lines + HTML labels (40-70%)
        const lv = win(p, 0.36, 0.7);
        ctx.strokeStyle = BONE;
        LABELLED.forEach((part, i) => {
          const a = anchors[part.key];
          const up = i % 2 === 0;
          const lx = a.x;
          const ly = up ? a.y - 46 * s - 20 : a.y + part.h * s * (part.kind === "disc" ? 2 : 1) + 40 * s;
          if (lv > 0) {
            ctx.globalAlpha = lv * 0.5;
            ctx.beginPath();
            ctx.moveTo(lx, up ? a.y : ly - 18);
            ctx.lineTo(lx, up ? ly + 6 : a.y + part.h * s * (part.kind === "disc" ? 2 : 1));
            ctx.stroke();
          }
          const el = labels[i];
          if (el) {
            const half = (labelW[i] ?? 0) / 2;
            const sx = clamp(cx + lx * zoom, half + 12, W - half - 12);
            el.style.opacity = String(lv);
            el.style.transform = `translate(${sx}px, ${cy + ly * zoom}px) translate(-50%, ${up ? "-100%" : "0"})`;
          }
        });
        ctx.restore();
      };

      const draw = (p: number) => {
        last = p;
        if (manifest && frames.some(Boolean)) drawFrame(p);
        else drawProcedural(p);
        copyEl.style.opacity = String(1 - clamp((p - 0.06) / 0.08));
        copyEl.style.transform = `translateY(${-clamp((p - 0.06) / 0.08) * 24}px)`;
        cue.style.opacity = String(1 - clamp(p / 0.04));
      };

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      if (prefersReducedMotion()) {
        // still poster: exploded view with labels, copy visible
        if (manifest) {
          const mid = (LW[1] + LW[2]) / 2;
          last = mid;
          const show = () => {
            if (frames.some(Boolean)) {
              drawFrame(mid);
              copyEl.style.opacity = "1";
              copyEl.style.transform = "none";
            } else window.setTimeout(show, 120);
          };
          show();
          return () => ro.disconnect();
        }
        drawProcedural(0.5);
        copyEl.style.opacity = "1";
        return () => ro.disconnect();
      }

      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => draw(self.progress),
      });
      return () => ro.disconnect();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Introduction" className="relative h-[400vh] motion-reduce:h-dvh">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <canvas aria-hidden className="absolute inset-0 size-full" />
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {manifest &&
            RENDER_LABELS.map((l) => (
              <span
                key={l.key}
                data-rlabel
                className="absolute top-0 left-0 flex flex-col gap-0.5 bg-ink/80 px-2 py-1.5 whitespace-nowrap opacity-0"
              >
                <span className="font-mono text-[0.6875rem] tracking-[0.08em] text-bone uppercase">
                  {l.name}
                </span>
                <span className="hidden text-xs text-steel md:block">{l.spec}</span>
              </span>
            ))}
          {!manifest &&
            LABELLED.map((p, i) => (
              <span
                key={p.key}
                data-label
                className={`absolute top-0 left-0 font-mono text-[0.6875rem] tracking-[0.08em] whitespace-nowrap text-bone uppercase opacity-0 ${[0, 2, 5].includes(i) ? "" : "hidden md:block"}`}
              >
                {p.label}
              </span>
            ))}
        </div>

        <div data-copy className="container-grid relative flex h-full flex-col justify-end pb-24 md:pb-28">
          <p className="mb-6 font-mono text-[0.75rem] tracking-[0.08em] text-steel uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="max-w-[11ch] text-[clamp(2.75rem,6.4vw,6.5rem)] font-semibold tracking-[-0.04em]">
            {copy.headline}
          </h1>
          <p className="mt-6 max-w-md text-bone/80">{copy.sub}</p>
        </div>

        <p
          data-cue
          className="absolute right-4 bottom-32 hidden font-mono text-[0.6875rem] tracking-[0.08em] text-steel uppercase md:right-8 md:bottom-28 md:block"
        >
          {manifest ? "Scroll to strip it down" : "Scroll to strip it down / Temp sequence"}
        </p>
      </div>
    </section>
  );
}
