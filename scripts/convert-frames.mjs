// Convert the Blender PNG render into web-ready hero assets.
// Usage:
//   npm run frames -- blender/renders/raw [--step 1|2] [--width 1920|2560] [--sat 0.55]
// Writes public/renders/hero/: frame_0001.webp... (desktop), 960/ (mobile), poster.webp,
// labels.json (copied from blender/labels_<n>.json) and updates src/mock/hero-manifest.json.
import { readdir, mkdir, writeFile, readFile, copyFile, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const args = process.argv.slice(2);
const inDir = args.find((a) => !a.startsWith("--") && !/^\d/.test(a));
if (!inDir) {
  console.error("Usage: npm run frames -- <pngDir> [--step 1|2] [--width 1920|2560] [--sat 0.55]");
  process.exit(1);
}
const opt = (k, d) => {
  const i = args.indexOf(k);
  return i > -1 ? Number(args[i + 1]) : d;
};
const step = opt("--step", 1); // 2 = every second frame (lighter page)
const width = opt("--width", 1920); // 2560 for 1440p / Retina desktops
const sat = opt("--sat", 0.55); // 1 = full colour, 0 = black and white

const out = "public/renders/hero";
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "960"), { recursive: true });

const all = (await readdir(inDir)).filter((f) => /\.png$/i.test(f)).sort();
if (!all.length) throw new Error("No PNG frames in " + inDir);
const files = all.filter((_, i) => i % step === 0);

let n = 0;
for (const f of files) {
  n += 1;
  const name = `frame_${String(n).padStart(4, "0")}.webp`;
  const img = sharp(path.join(inDir, f)).modulate({ saturation: sat });
  await Promise.all([
    img
      .clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(out, name)),
    img
      .clone()
      .resize({ width: 960 })
      .webp({ quality: 72 })
      .toFile(path.join(out, "960", name)),
  ]);
  if (n === 1)
    await img
      .clone()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toFile(path.join(out, "poster.webp"));
  if (n % 20 === 0) console.log(`converted ${n}/${files.length}`);
}

const labelSrc = `blender/labels_${n}.json`;
let labels;
try {
  await copyFile(labelSrc, path.join(out, "labels.json"));
  labels = "labels.json";
} catch {
  console.warn(
    `No ${labelSrc}: run blender -b blender/hero_camera.blend -P blender/export_labels.py -- ${200 / n} labels_${n}.json`,
  );
}

const manifestPath = "src/mock/hero-manifest.json";
const prev = JSON.parse(await readFile(manifestPath, "utf8").catch(() => "null")) ?? {};
const manifest = {
  frames: n,
  pattern: "frame_{n4}",
  sizes: [width, 960],
  formats: ["webp"],
  ...(labels ? { labels } : {}),
  poster: "poster.webp",
  labelWindow: prev.labelWindow ?? [0.48, 0.56, 0.68, 0.74],
};
await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Done: ${n} frames -> ${out}, manifest updated`);
