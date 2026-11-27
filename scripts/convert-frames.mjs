// Convert a Blender PNG sequence into web-ready hero frames.
// Usage: node scripts/convert-frames.mjs <inputDir> [outputDir=public/renders/hero]
// Produces: frame_0001.avif/.webp at 1920w, /960/ mobile set, poster.avif, manifest.json
import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [, , inputDir, outArg] = process.argv;
if (!inputDir) {
  console.error("Usage: node scripts/convert-frames.mjs <inputDir> [outputDir]");
  process.exit(1);
}
const outDir = outArg ?? "public/renders/hero";
const mobileDir = path.join(outDir, "960");
await mkdir(mobileDir, { recursive: true });

const files = (await readdir(inputDir)).filter((f) => /\.png$/i.test(f)).sort();
if (!files.length) throw new Error("No PNG frames found in " + inputDir);

let i = 0;
for (const file of files) {
  i += 1;
  const name = `frame_${String(i).padStart(4, "0")}`;
  const src = sharp(path.join(inputDir, file));
  await Promise.all([
    src
      .clone()
      .resize({ width: 1920 })
      .avif({ quality: 50, effort: 4 })
      .toFile(path.join(outDir, `${name}.avif`)),
    src
      .clone()
      .resize({ width: 1920 })
      .webp({ quality: 70 })
      .toFile(path.join(outDir, `${name}.webp`)),
    src
      .clone()
      .resize({ width: 960 })
      .avif({ quality: 50, effort: 4 })
      .toFile(path.join(mobileDir, `${name}.avif`)),
    src
      .clone()
      .resize({ width: 960 })
      .webp({ quality: 70 })
      .toFile(path.join(mobileDir, `${name}.webp`)),
  ]);
  if (i === 1) {
    await src.clone().resize({ width: 1920 }).avif({ quality: 40 }).toFile(path.join(outDir, "poster.avif"));
  }
  if (i % 20 === 0) console.log(`converted ${i}/${files.length}`);
}

const manifest = JSON.stringify(
  { frames: files.length, pattern: "frame_{n4}", sizes: [1920, 960], formats: ["avif", "webp"] },
  null,
  2,
);
await writeFile(path.join(outDir, "manifest.json"), manifest);
// The storefront reads this copy through the repo; HeroSequence switches from the TEMP drawing to frames.
await writeFile("src/mock/hero-manifest.json", `${manifest}\n`);
console.log(`Done: ${files.length} frames -> ${outDir}`);
