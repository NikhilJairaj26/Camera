"use client";
// Three.js lives only in this folder and is loaded via next/dynamic from ProductViewerLazy.
import { ContactShadows, Environment, Html, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Group, Object3D } from "three";
import { Vector3 } from "three";
import type { OrbitControls as OrbitImpl } from "three-stdlib";

export type Hotspot = { mesh: string; label: string };

function Model({ url, explode, hotspots }: { url: string; explode: boolean; hotspots: Hotspot[] }) {
  const { scene } = useGLTF(url, "/draco/");
  const root = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  // named children move apart along their own offset from the model centre
  const parts = useMemo(() => {
    const out: { obj: Object3D; home: Vector3; dir: Vector3 }[] = [];
    scene.children.forEach((c) =>
      out.push({ obj: c, home: c.position.clone(), dir: c.position.clone().normalize() }),
    );
    return out;
  }, [scene]);
  const t = useRef(0);
  useFrame((_, dt) => {
    const target = explode ? 1 : 0;
    if (Math.abs(t.current - target) < 0.001) return;
    t.current += (target - t.current) * Math.min(1, dt * 6);
    parts.forEach((p) => p.obj.position.copy(p.home).addScaledVector(p.dir, t.current * 0.6));
    invalidate();
  });
  return (
    <group ref={root}>
      <primitive object={scene} />
      {hotspots.map((h) => {
        const o = scene.getObjectByName(h.mesh);
        return o ? (
          <Html key={h.mesh} position={o.position} center distanceFactor={6}>
            <span className="font-mono text-[11px] tracking-[0.08em] whitespace-nowrap text-bone uppercase">
              {h.label}
            </span>
          </Html>
        ) : null;
      })}
    </group>
  );
}

export default function ProductViewer({
  url,
  alt,
  hotspots = [],
}: {
  url: string;
  alt: string;
  hotspots?: Hotspot[];
}) {
  const [explode, setExplode] = useState(false);
  const controls = useRef<OrbitImpl>(null);
  const reduced = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => useGLTF.preload(url, "/draco/"), [url]);

  const nudge = (az: number, zoom = 1) => {
    const c = controls.current;
    if (!c) return;
    c.setAzimuthalAngle(c.getAzimuthalAngle() + az);
    if (zoom !== 1) c.object.position.multiplyScalar(zoom);
    c.update();
  };

  return (
    <div className="relative aspect-[4/3] bg-graphite">
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 4], fov: 32 }}
        aria-label={alt}
        role="img"
        gl={{ antialias: true }}
      >
        <Environment resolution={256}>
          <Lightformer intensity={2} position={[0, 3, 2]} scale={[6, 2, 1]} />
          <Lightformer intensity={1} position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[4, 2, 1]} />
          <Lightformer intensity={0.6} position={[4, 0, -2]} rotation-y={-Math.PI / 2} scale={[4, 2, 1]} />
        </Environment>
        <Model url={url} explode={explode} hotspots={hotspots} />
        <ContactShadows position={[0, -0.8, 0]} opacity={0.5} blur={2.4} far={2} />
        <OrbitControls
          ref={controls}
          enableDamping={!reduced}
          minDistance={2.2}
          maxDistance={7}
          enablePan={false}
        />
      </Canvas>
      <div className="absolute right-3 bottom-3 flex gap-1" role="group" aria-label="3D viewer controls">
        {(
          [
            ["Rotate left", -0.4, 1],
            ["Rotate right", 0.4, 1],
            ["Zoom in", 0, 0.85],
            ["Zoom out", 0, 1.15],
          ] as const
        ).map(([l, az, z]) => (
          <button
            key={l}
            type="button"
            onClick={() => nudge(az, z)}
            className="min-h-11 border border-rule bg-ink px-3 font-mono text-[11px] uppercase"
          >
            {l}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={explode}
          onClick={() => setExplode((e) => !e)}
          className="min-h-11 border border-rule bg-ink px-3 font-mono text-[11px] uppercase"
        >
          Explode
        </button>
      </div>
    </div>
  );
}
