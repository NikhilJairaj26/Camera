// Generates src/mock/*.json. Deterministic (seeded PRNG), validated against src/lib/data/schemas.ts.
// Usage: npm run seed
// All dates are relative to SEED_ANCHOR; the mock repo shifts them so the newest data is always "now".
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { z } from "zod";
import * as S from "../src/lib/data/schemas.ts";

export const SEED_ANCHOR = "2026-11-28T09:00:00.000Z";
const anchor = new Date(SEED_ANCHOR).getTime();
const H = 3_600_000;
const D = 24 * H;
const at = (msBefore: number) => new Date(anchor - msBefore).toISOString();

let seed = 20261128;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (a: number, b: number) => Math.floor(a + rand() * (b - a + 1));
const pick = <T,>(xs: T[]) => xs[int(0, xs.length - 1)];
const round = (n: number, to = 10) => Math.round(n / to) * to - (to > 1 ? 1 : 0); // ...999 style
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// ---------------------------------------------------------------- taxonomy
const brands: S.Brand[] = [
  ["sony", "Sony", true],
  ["canon", "Canon", true],
  ["nikon", "Nikon", true],
  ["fujifilm", "Fujifilm", true],
  ["sigma", "Sigma", true],
  ["tamron", "Tamron", true],
  ["godox", "Godox", true],
  ["aputure", "Aputure", false],
  ["manfrotto", "Manfrotto", true],
  ["peak-design", "Peak Design", false],
  ["dji", "DJI", true],
  ["rode", "Rode", true],
  ["sandisk", "SanDisk", true],
  ["lowepro", "Lowepro", false],
].map(([slug, name, authorised]) => ({
  id: slug as string,
  slug: slug as string,
  name: name as string,
  authorised: authorised as boolean,
}));

const mounts: S.Mount[] = [
  { id: "sony-e", name: "Sony E", brandIds: ["sony", "sigma", "tamron"] },
  { id: "canon-rf", name: "Canon RF", brandIds: ["canon"] },
  { id: "nikon-z", name: "Nikon Z", brandIds: ["nikon"] },
  { id: "fuji-x", name: "Fujifilm X", brandIds: ["fujifilm"] },
];

const mountCompat: S.MountCompat[] = [
  ...mounts.map((m) => ({ lensMountId: m.id, bodyMountId: m.id, af: "full" as const })),
  { lensMountId: "sony-e", bodyMountId: "nikon-z", adapter: "Megadap ETZ21 Pro", af: "limited" },
];

const f = (
  key: string,
  label: string,
  type: S.SpecField["type"],
  group: string,
  extra: Partial<S.SpecField> = {},
) => ({ key, label, type, group, showInCompare: true, ...extra }) satisfies S.SpecField;

const specTemplates: S.SpecTemplate[] = [
  {
    id: "tpl-camera",
    fields: [
      f("sensor", "Sensor", "select", "Imaging", {
        options: ["Full frame", "APS-C", "Micro Four Thirds", "Medium format"],
      }),
      f("megapixels", "Resolution", "number", "Imaging", { unit: "MP" }),
      f("ibis", "In-body stabilisation", "bool", "Imaging"),
      f("af", "Autofocus", "text", "Imaging"),
      f("burst", "Burst", "number", "Imaging", { unit: "fps" }),
      f("video", "Video", "text", "Video"),
      f("viewfinder", "Viewfinder", "text", "Body"),
      f("cardSlots", "Card slots", "text", "Body", { showInCompare: false }),
      f("battery", "Battery", "text", "Body", { showInCompare: false }),
      f("weatherSealed", "Weather sealed", "bool", "Body"),
      f("weight", "Weight (with battery)", "number", "Body", { unit: "g" }),
    ],
  },
  {
    id: "tpl-lens",
    fields: [
      f("focalLength", "Focal length", "text", "Optics", { unit: "mm" }),
      f("maxAperture", "Max aperture", "text", "Optics"),
      f("elements", "Construction", "text", "Optics", { showInCompare: false }),
      f("minFocus", "Minimum focus", "number", "Optics", { unit: "m" }),
      f("stabilisation", "Optical stabilisation", "bool", "Optics"),
      f("filterThread", "Filter thread", "number", "Build", { unit: "mm" }),
      f("weatherSealed", "Weather sealed", "bool", "Build"),
      f("weight", "Weight", "number", "Build", { unit: "g" }),
    ],
  },
  {
    id: "tpl-lighting",
    fields: [
      f("type", "Type", "select", "Output", { options: ["Flash", "LED"] }),
      f("power", "Output", "text", "Output"),
      f("colourTemp", "Colour temperature", "text", "Output"),
      f("battery", "Power", "text", "Build"),
      f("mount", "Modifier mount", "text", "Build"),
      f("weight", "Weight", "number", "Build", { unit: "g" }),
    ],
  },
  {
    id: "tpl-support",
    fields: [
      f("type", "Type", "text", "General"),
      f("maxHeight", "Max height", "number", "General", { unit: "cm" }),
      f("minHeight", "Min height", "number", "General", { unit: "cm" }),
      f("maxLoad", "Max load", "number", "General", { unit: "kg" }),
      f("material", "Material", "text", "Build"),
      f("weight", "Weight", "number", "Build", { unit: "g" }),
    ],
  },
  {
    id: "tpl-audio",
    fields: [
      f("type", "Type", "text", "General"),
      f("pickup", "Pickup pattern", "text", "General"),
      f("range", "Range", "text", "General"),
      f("recording", "Onboard recording", "text", "General"),
      f("battery", "Battery life", "text", "Build"),
      f("weight", "Weight", "number", "Build", { unit: "g" }),
    ],
  },
  {
    id: "tpl-storage",
    fields: [
      f("type", "Type", "text", "General"),
      f("capacity", "Capacity", "text", "General"),
      f("speed", "Speed", "text", "General"),
      f("compatibility", "Works with", "text", "General", { showInCompare: false }),
    ],
  },
  {
    id: "tpl-bag",
    fields: [
      f("capacity", "Capacity", "number", "General", { unit: "L" }),
      f("fits", "Fits", "text", "General"),
      f("laptop", "Laptop sleeve", "text", "General"),
      f("weatherproof", "Weather resistant", "bool", "Build"),
      f("weight", "Weight", "number", "Build", { unit: "g" }),
    ],
  },
  {
    id: "tpl-aerial",
    fields: [
      f("type", "Type", "text", "General"),
      f("camera", "Camera / payload", "text", "General"),
      f("runtime", "Flight / run time", "text", "General"),
      f("range", "Range / transmission", "text", "General"),
      f("weight", "Weight", "number", "Build", { unit: "g" }),
    ],
  },
];

const categories: S.Category[] = [
  ["cameras", "Cameras", "tpl-camera"],
  ["lenses", "Lenses", "tpl-lens"],
  ["lighting", "Lighting", "tpl-lighting"],
  ["support", "Tripods & Support", "tpl-support"],
  ["audio", "Audio", "tpl-audio"],
  ["storage-power", "Storage & Power", "tpl-storage"],
  ["bags", "Bags", "tpl-bag"],
  ["drones-gimbals", "Drones & Gimbals", "tpl-aerial"],
].map(([slug, name, specTemplateId]) => ({ id: slug, slug, name, specTemplateId }));

// ---------------------------------------------------------------- catalogue
type Def = {
  name: string;
  brand: string;
  cat: string;
  mount?: string;
  sensor?: S.Sensor;
  price: number;
  mrp?: number;
  pitch: string;
  specs: S.Product["specs"];
  box: string[];
  kit?: { label: string; price: number };
  accent?: string;
  featured?: boolean;
  isNew?: boolean;
  rent?: [number, number];
  por?: boolean;
};

const cam = (
  sensor: string,
  mp: number,
  ibis: boolean,
  af: string,
  burst: number,
  video: string,
  evf: string,
  cards: string,
  battery: string,
  sealed: boolean,
  g: number,
) => ({
  sensor,
  megapixels: mp,
  ibis,
  af,
  burst,
  video,
  viewfinder: evf,
  cardSlots: cards,
  battery,
  weatherSealed: sealed,
  weight: g,
});
const lens = (
  fl: string,
  ap: string,
  el: string,
  mf: number,
  ois: boolean,
  filter: number,
  sealed: boolean,
  g: number,
) => ({
  focalLength: fl,
  maxAperture: ap,
  elements: el,
  minFocus: mf,
  stabilisation: ois,
  filterThread: filter,
  weatherSealed: sealed,
  weight: g,
});

const defs: Def[] = [
  // Cameras
  {
    name: "Sony A7 IV",
    brand: "sony",
    cat: "cameras",
    mount: "sony-e",
    sensor: "full-frame",
    price: 214990,
    mrp: 242490,
    kit: { label: "Kit with FE 28-70mm", price: 234990 },
    featured: true,
    accent: "#C9A46A",
    pitch: "33MP, 10-bit 4K60 and eye-AF that holds a moving bride through a dark church aisle.",
    specs: cam(
      "Full frame",
      33,
      true,
      "759-point phase detect, real-time eye tracking",
      10,
      "4K 60p 10-bit 4:2:2, S-Cinetone",
      "3.69M-dot OLED",
      "CFexpress A / SD + SD",
      "NP-FZ100",
      true,
      658,
    ),
    box: ["Body", "NP-FZ100 battery", "BC-QZ1 charger", "Shoulder strap", "Body cap", "USB-C cable"],
  },
  {
    name: "Sony A7C II",
    brand: "sony",
    cat: "cameras",
    mount: "sony-e",
    sensor: "full-frame",
    price: 209990,
    mrp: 229990,
    isNew: true,
    pitch: "The A7 IV sensor in a body that fits a jacket pocket with a pancake lens on.",
    specs: cam(
      "Full frame",
      33,
      true,
      "AI subject recognition, 759 points",
      10,
      "4K 60p 10-bit (S35 crop)",
      "2.36M-dot OLED",
      "SD UHS-II",
      "NP-FZ100",
      true,
      514,
    ),
    box: ["Body", "NP-FZ100 battery", "Shoulder strap", "Body cap", "USB-C cable"],
  },
  {
    name: "Sony FX3",
    brand: "sony",
    cat: "cameras",
    mount: "sony-e",
    sensor: "full-frame",
    price: 379990,
    mrp: 399990,
    featured: true,
    rent: [3500, 100000],
    accent: "#9AA3AD",
    pitch: "Cinema Line colour, a fan that never lets it overheat, and XLR audio on the top handle.",
    specs: cam(
      "Full frame",
      12,
      true,
      "Fast Hybrid AF, 627 points",
      10,
      "4K 120p 10-bit, 16-bit RAW out, S-Log3",
      "None (3-inch LCD)",
      "CFexpress A / SD x2",
      "NP-FZ100",
      true,
      715,
    ),
    box: ["Body", "XLR top handle", "NP-FZ100 battery", "Charger", "Cable protector"],
  },
  {
    name: "Canon EOS R6 Mark II",
    brand: "canon",
    cat: "cameras",
    mount: "canon-rf",
    sensor: "full-frame",
    price: 215995,
    mrp: 243995,
    kit: { label: "Kit with RF 24-105mm F4-7.1", price: 249995 },
    featured: true,
    pitch: "24MP that stays clean at ISO 12800, 40fps electronic and Canon colour straight out of camera.",
    specs: cam(
      "Full frame",
      24.2,
      true,
      "Dual Pixel CMOS AF II, animal + vehicle",
      40,
      "4K 60p oversampled from 6K, C-Log3",
      "3.69M-dot OLED",
      "SD UHS-II x2",
      "LP-E6NH",
      true,
      670,
    ),
    box: ["Body", "LP-E6NH battery", "LC-E6E charger", "Strap", "Body cap"],
  },
  {
    name: "Canon EOS R8",
    brand: "canon",
    cat: "cameras",
    mount: "canon-rf",
    sensor: "full-frame",
    price: 119995,
    mrp: 134995,
    pitch: "The cheapest way into full frame that does not feel cheap: R6 II sensor, 461 grams.",
    specs: cam(
      "Full frame",
      24.2,
      false,
      "Dual Pixel CMOS AF II",
      40,
      "4K 60p uncropped, C-Log3",
      "2.36M-dot OLED",
      "SD UHS-II",
      "LP-E17",
      false,
      461,
    ),
    box: ["Body", "LP-E17 battery", "Charger", "Strap"],
  },
  {
    name: "Canon EOS R5",
    brand: "canon",
    cat: "cameras",
    mount: "canon-rf",
    sensor: "full-frame",
    price: 339995,
    mrp: 375995,
    rent: [3000, 120000],
    pitch: "45MP for crops you can print large. Our wildlife regulars swear by its bird detection.",
    specs: cam(
      "Full frame",
      45,
      true,
      "Dual Pixel CMOS AF II, animal eye detect",
      20,
      "8K 30p RAW, 4K 120p",
      "5.76M-dot OLED",
      "CFexpress B + SD",
      "LP-E6NH",
      true,
      738,
    ),
    box: ["Body", "LP-E6NH battery", "Charger", "Strap", "Body cap"],
  },
  {
    name: "Nikon Z6 III",
    brand: "nikon",
    cat: "cameras",
    mount: "nikon-z",
    sensor: "full-frame",
    price: 247990,
    mrp: 264990,
    isNew: true,
    featured: true,
    pitch: "Partially stacked sensor, the brightest EVF in its class, and 6K RAW internally.",
    specs: cam(
      "Full frame",
      24.5,
      true,
      "273-point hybrid, 3D tracking",
      20,
      "6K 60p N-RAW, 4K 120p",
      "5.76M-dot, 4000 nits",
      "CFexpress B + SD",
      "EN-EL15c",
      true,
      760,
    ),
    box: ["Body", "EN-EL15c battery", "Strap", "Body cap", "USB-C cable"],
  },
  {
    name: "Nikon Zf",
    brand: "nikon",
    cat: "cameras",
    mount: "nikon-z",
    sensor: "full-frame",
    price: 174990,
    mrp: 189990,
    pitch: "FM2 dials on top, Z8 autofocus inside. A monochrome mode that is not a gimmick.",
    specs: cam(
      "Full frame",
      24.5,
      true,
      "Subject detection from Z8",
      14,
      "4K 60p (1.5x), N-Log",
      "3.69M-dot OLED",
      "SD + microSD",
      "EN-EL15c",
      true,
      710,
    ),
    box: ["Body", "EN-EL15c battery", "Strap", "Body cap"],
  },
  {
    name: "Nikon Z8",
    brand: "nikon",
    cat: "cameras",
    mount: "nikon-z",
    sensor: "full-frame",
    price: 343995,
    mrp: 369995,
    accent: "#B8B2A6",
    pitch: "Z9 performance without the grip. No mechanical shutter, no blackout, no compromise.",
    specs: cam(
      "Full frame",
      45.7,
      true,
      "493-point 3D tracking, bird/airplane modes",
      120,
      "8K 60p N-RAW, 4K 120p",
      "3.69M-dot, zero blackout",
      "CFexpress B + SD",
      "EN-EL15c",
      true,
      910,
    ),
    box: ["Body", "EN-EL15c battery", "MH-25a charger", "Strap", "Body cap"],
  },
  {
    name: "Fujifilm X-T5",
    brand: "fujifilm",
    cat: "cameras",
    mount: "fuji-x",
    sensor: "aps-c",
    price: 169999,
    mrp: 179999,
    kit: { label: "Kit with XF 18-55mm", price: 199999 },
    featured: true,
    pitch: "40MP APS-C with shutter, ISO and exposure-comp dials you can set before switching on.",
    specs: cam(
      "APS-C",
      40.2,
      true,
      "Subject detection AF",
      15,
      "6.2K 30p 10-bit, F-Log2",
      "3.69M-dot OLED",
      "SD UHS-II x2",
      "NP-W235",
      true,
      557,
    ),
    box: ["Body", "NP-W235 battery", "Strap", "Body cap", "Hot shoe cover"],
  },
  {
    name: "Fujifilm X-S20",
    brand: "fujifilm",
    cat: "cameras",
    mount: "fuji-x",
    sensor: "aps-c",
    price: 124999,
    mrp: 134999,
    pitch: "The vlogger's Fuji: flip screen, big grip battery, film simulations in video too.",
    specs: cam(
      "APS-C",
      26.1,
      true,
      "Subject detection AF",
      20,
      "6.2K 30p, 4K 60p 10-bit",
      "2.36M-dot OLED",
      "SD UHS-I",
      "NP-W235",
      false,
      491,
    ),
    box: ["Body", "NP-W235 battery", "Strap", "Body cap"],
  },
  {
    name: "Fujifilm X100VI",
    brand: "fujifilm",
    cat: "cameras",
    mount: undefined,
    sensor: "aps-c",
    price: 159999,
    isNew: true,
    por: true,
    pitch: "Fixed 23mm, hybrid viewfinder, 40MP. Allocation only; ask us where you are in the queue.",
    specs: cam(
      "APS-C",
      40.2,
      true,
      "Subject detection AF",
      11,
      "6.2K 30p",
      "Hybrid OVF/EVF",
      "SD UHS-I",
      "NP-W126S",
      true,
      521,
    ),
    box: ["Camera", "NP-W126S battery", "Strap", "Lens cap"],
  },

  // Lenses
  {
    name: "Sony FE 24-70mm F2.8 GM II",
    brand: "sony",
    cat: "lenses",
    mount: "sony-e",
    price: 204990,
    mrp: 229990,
    featured: true,
    pitch: "The wedding zoom at 695 grams. Sharp wide open, focus breathing basically gone.",
    specs: lens("24-70", "f/2.8", "20 elements / 15 groups", 0.21, false, 82, true, 695),
    box: ["Lens", "Hood", "Front and rear caps", "Pouch"],
  },
  {
    name: "Sony FE 85mm F1.8",
    brand: "sony",
    cat: "lenses",
    mount: "sony-e",
    price: 52990,
    mrp: 59990,
    pitch: "The portrait lens we recommend first. Fast, light, honest bokeh for the price.",
    specs: lens("85", "f/1.8", "9 elements / 8 groups", 0.8, false, 67, true, 371),
    box: ["Lens", "Hood", "Caps"],
  },
  {
    name: "Sigma 24-70mm F2.8 DG DN Art (E)",
    brand: "sigma",
    cat: "lenses",
    mount: "sony-e",
    price: 104999,
    mrp: 114999,
    pitch: "Half the price of the GM, most of the sharpness. Our pick for second shooters.",
    specs: lens("24-70", "f/2.8", "19 elements / 15 groups", 0.18, false, 82, true, 830),
    box: ["Lens", "Hood", "Caps", "Case"],
  },
  {
    name: "Canon RF 24-105mm F4 L IS USM",
    brand: "canon",
    cat: "lenses",
    mount: "canon-rf",
    price: 104995,
    mrp: 117995,
    pitch: "The one-lens travel kit for RF shooters: stabilised, sealed, constant f/4.",
    specs: lens("24-105", "f/4", "18 elements / 14 groups", 0.45, true, 77, true, 700),
    box: ["Lens", "Hood", "Caps", "Pouch"],
  },
  {
    name: "Canon RF 50mm F1.8 STM",
    brand: "canon",
    cat: "lenses",
    mount: "canon-rf",
    price: 19995,
    mrp: 22995,
    pitch: "The best twenty thousand you will spend in photography. Pocketable and sharp.",
    specs: lens("50", "f/1.8", "6 elements / 5 groups", 0.3, false, 43, false, 160),
    box: ["Lens", "Caps"],
  },
  {
    name: "Canon RF 100-500mm F4.5-7.1 L IS USM",
    brand: "canon",
    cat: "lenses",
    mount: "canon-rf",
    price: 265995,
    mrp: 289995,
    rent: [2500, 90000],
    pitch: "Hand-holdable 500mm with 5 stops of IS. Kabini and Thattekad regulars rent this one.",
    specs: lens("100-500", "f/4.5-7.1", "20 elements / 14 groups", 0.9, true, 77, true, 1370),
    box: ["Lens", "Hood", "Tripod collar", "Caps", "Case"],
  },
  {
    name: "Nikon Z 24-120mm f/4 S",
    brand: "nikon",
    cat: "lenses",
    mount: "nikon-z",
    price: 104995,
    mrp: 112995,
    pitch: "S-line sharpness with 120mm at the long end. The lens that stays on a Z6 III.",
    specs: lens("24-120", "f/4", "16 elements / 13 groups", 0.35, false, 77, true, 630),
    box: ["Lens", "Hood", "Caps", "Pouch"],
  },
  {
    name: "Nikon Z 50mm f/1.8 S",
    brand: "nikon",
    cat: "lenses",
    mount: "nikon-z",
    price: 54995,
    mrp: 59995,
    pitch: "Sharper corner to corner than most f/1.4 primes. Under-rated and over-delivering.",
    specs: lens("50", "f/1.8", "12 elements / 9 groups", 0.4, false, 62, true, 415),
    box: ["Lens", "Hood", "Caps", "Pouch"],
  },
  {
    name: "Fujifilm XF 33mm F1.4 R LM WR",
    brand: "fujifilm",
    cat: "lenses",
    mount: "fuji-x",
    price: 69999,
    mrp: 74999,
    pitch: "A true 50mm-equivalent with linear-motor AF that keeps up with the X-T5's 40MP.",
    specs: lens("33", "f/1.4", "15 elements / 10 groups", 0.3, false, 58, true, 360),
    box: ["Lens", "Hood", "Caps", "Wrapping cloth"],
  },
  {
    name: "Tamron 28-75mm F2.8 Di III VXD G2 (E)",
    brand: "tamron",
    cat: "lenses",
    mount: "sony-e",
    price: 84999,
    mrp: 92999,
    pitch: "The value f/2.8 zoom. 540 grams and close focus that does table-top food work.",
    specs: lens("28-75", "f/2.8", "17 elements / 15 groups", 0.18, false, 67, true, 540),
    box: ["Lens", "Hood", "Caps"],
  },

  // Lighting
  {
    name: "Godox AD200 Pro II",
    brand: "godox",
    cat: "lighting",
    price: 37500,
    mrp: 41990,
    isNew: true,
    pitch: "200Ws in a block you can hold with one hand. Swap heads between fresnel and bare bulb.",
    specs: {
      type: "Flash",
      power: "200 Ws, 1/256 to 1/1",
      colourTemp: "5600K +/- 200K",
      battery: "WB200P Li-ion, 500 full flashes",
      mount: "Godox / Profoto adapter",
      weight: 900,
    },
    box: ["Flash", "Fresnel head", "Battery", "Charger", "Pouch"],
  },
  {
    name: "Godox V1",
    brand: "godox",
    cat: "lighting",
    price: 22500,
    mrp: 24990,
    pitch: "Round-head speedlight with a real battery. Ask for the right version for your mount.",
    specs: {
      type: "Flash",
      power: "76 Ws, GN 92 at 200mm",
      colourTemp: "5600K",
      battery: "VB26 Li-ion, 480 flashes",
      mount: "Magnetic round head",
      weight: 530,
    },
    box: ["Flash", "VB26 battery", "Charger", "Stand", "Pouch"],
  },
  {
    name: "Aputure Amaran 200x S",
    brand: "aputure",
    cat: "lighting",
    price: 25990,
    mrp: 28990,
    pitch: "Bi-colour COB that is quiet enough for interviews. Bowens mount takes any softbox.",
    specs: {
      type: "LED",
      power: "200 W",
      colourTemp: "2700K to 6500K, CRI 95+",
      battery: "AC or V-mount",
      mount: "Bowens",
      weight: 1400,
    },
    box: ["Light", "Reflector", "Power supply", "Carry bag"],
  },
  {
    name: "Godox SL60W II",
    brand: "godox",
    cat: "lighting",
    price: 13990,
    mrp: 15990,
    pitch: "The first continuous light we hand to product photographers. Simple and dependable.",
    specs: {
      type: "LED",
      power: "60 W",
      colourTemp: "5600K, CRI 96",
      battery: "AC",
      mount: "Bowens",
      weight: 1100,
    },
    box: ["Light", "Reflector", "Remote", "Power cable"],
  },

  // Support
  {
    name: "Manfrotto Befree Advanced",
    brand: "manfrotto",
    cat: "support",
    price: 17990,
    mrp: 19990,
    pitch: "Lever locks, 1.5 kg, holds a full-frame body with a 24-70. Fits carry-on.",
    specs: {
      type: "Travel tripod, ball head",
      maxHeight: 150,
      minHeight: 40,
      maxLoad: 8,
      material: "Aluminium",
      weight: 1580,
    },
    box: ["Tripod", "Ball head", "Bag"],
  },
  {
    name: "Peak Design Travel Tripod (Carbon)",
    brand: "peak-design",
    cat: "support",
    price: 59990,
    featured: true,
    pitch: "Packs to the diameter of a water bottle. The tripod that actually comes on the trip.",
    specs: {
      type: "Travel tripod, integrated ball head",
      maxHeight: 152,
      minHeight: 14,
      maxLoad: 9,
      material: "Carbon fibre",
      weight: 1270,
    },
    box: ["Tripod", "Phone mount", "Hex key", "Bag"],
  },

  // Audio
  {
    name: "Rode VideoMic GO II",
    brand: "rode",
    cat: "audio",
    price: 8999,
    mrp: 10499,
    pitch: "No battery, 33 grams, and miles better than any in-camera microphone.",
    specs: {
      type: "On-camera shotgun",
      pickup: "Supercardioid",
      range: "Wired",
      recording: "No",
      battery: "Camera powered",
      weight: 33,
    },
    box: ["Microphone", "Shock mount", "Foam windshield", "3.5mm and USB-C cables"],
  },
  {
    name: "Rode Wireless GO II",
    brand: "rode",
    cat: "audio",
    price: 24999,
    mrp: 27999,
    pitch: "Two transmitters, one receiver, onboard backup recording. Interviews without stress.",
    specs: {
      type: "Dual-channel wireless",
      pickup: "Omnidirectional",
      range: "200 m line of sight",
      recording: "7 h onboard",
      battery: "7 h",
      weight: 32,
    },
    box: ["2 transmitters", "Receiver", "Windshields", "Cables", "Pouch"],
  },
  {
    name: "DJI Mic 2",
    brand: "dji",
    cat: "audio",
    price: 29990,
    mrp: 32990,
    isNew: true,
    pitch: "32-bit float onboard, noise cancelling that works, and a case that charges everything.",
    specs: {
      type: "Dual-channel wireless",
      pickup: "Omnidirectional",
      range: "250 m",
      recording: "32-bit float, 14 h",
      battery: "6 h, 18 h with case",
      weight: 28,
    },
    box: ["2 transmitters", "Receiver", "Charging case", "Windscreens", "Magnets", "Cables"],
  },

  // Storage & power
  {
    name: "SanDisk Extreme PRO SDXC 128GB",
    brand: "sandisk",
    cat: "storage-power",
    price: 3299,
    mrp: 4499,
    pitch: "V30 is enough for 4K on most bodies. We buy these from the distributor, never grey.",
    specs: {
      type: "SDXC UHS-I U3 V30",
      capacity: "128 GB",
      speed: "200 MB/s read, 90 MB/s write",
      compatibility: "Any SD camera",
    },
    box: ["Card", "Case"],
  },
  {
    name: "Sony CFexpress Type A 160GB",
    brand: "sony",
    cat: "storage-power",
    price: 34990,
    mrp: 38990,
    pitch: "Needed for S&Q 4K120 on the FX3 and A7 IV. Tough enough to survive a bus seat.",
    specs: {
      type: "CFexpress Type A, VPG400",
      capacity: "160 GB",
      speed: "800 MB/s read, 700 MB/s write",
      compatibility: "Sony A7 IV, A7S III, FX3, FX30, A1",
    },
    box: ["Card", "Case"],
  },
  {
    name: "Sony NP-FZ100",
    brand: "sony",
    cat: "storage-power",
    price: 8490,
    mrp: 9490,
    pitch: "Genuine Sony cells only. A spare is the cheapest insurance at a twelve-hour wedding.",
    specs: {
      type: "Li-ion battery",
      capacity: "2280 mAh",
      speed: "Approx. 580 shots (A7 IV)",
      compatibility: "Sony A7 III/IV, A7C II, FX3, A9 series",
    },
    box: ["Battery", "Terminal cover"],
  },

  // Bags
  {
    name: "Peak Design Everyday Backpack 20L",
    brand: "peak-design",
    cat: "bags",
    price: 26990,
    pitch: "Side access, origami dividers, and it still looks like a normal bag on the metro.",
    specs: {
      capacity: 20,
      fits: "Body + 3-4 lenses",
      laptop: "Up to 15 inch",
      weatherproof: true,
      weight: 1990,
    },
    box: ["Backpack", "3 FlexFold dividers", "Tripod strap"],
  },
  {
    name: "Lowepro ProTactic 450 AW II",
    brand: "lowepro",
    cat: "bags",
    price: 18990,
    mrp: 21990,
    pitch: "MOLLE straps, all-weather cover, room for two bodies with a 70-200 attached.",
    specs: {
      capacity: 25,
      fits: "2 bodies + 6-8 lenses",
      laptop: "Up to 15 inch",
      weatherproof: true,
      weight: 2300,
    },
    box: ["Backpack", "All Weather Cover", "Accessory pouches", "Dividers"],
  },

  // Drones & gimbals
  {
    name: "DJI Mini 4 Pro",
    brand: "dji",
    cat: "drones-gimbals",
    price: 87990,
    mrp: 96990,
    featured: true,
    pitch: "Under 249 grams with omnidirectional obstacle sensing. Register it and fly by the rules.",
    specs: {
      type: "Drone",
      camera: "1/1.3-inch, 4K 100p, true vertical",
      runtime: "34 min",
      range: "O4, 20 km (FCC)",
      weight: 249,
    },
    box: ["Drone", "RC-N2 controller", "Battery", "Propellers", "Cables"],
  },
  {
    name: "DJI Air 3S",
    brand: "dji",
    cat: "drones-gimbals",
    price: 114990,
    mrp: 124990,
    isNew: true,
    pitch: "1-inch main camera plus a 70mm tele. The drone for people who already outgrew a Mini.",
    specs: {
      type: "Drone",
      camera: "1-inch 50MP wide + 70mm medium tele",
      runtime: "45 min",
      range: "O4, 20 km (FCC)",
      weight: 724,
    },
    box: ["Drone", "RC-N3 controller", "Battery", "Propellers", "Cables"],
  },
  {
    name: "DJI RS 4",
    brand: "dji",
    cat: "drones-gimbals",
    price: 56990,
    mrp: 61990,
    rent: [1200, 40000],
    pitch: "Balances an FX3 with a 24-70 in five minutes. Native vertical without extra plates.",
    specs: {
      type: "3-axis gimbal",
      camera: "Payload 3 kg",
      runtime: "12 h",
      range: "Bluetooth control",
      weight: 1066,
    },
    box: ["Gimbal", "Quick-release plates", "Grip/tripod", "Cables", "Case"],
  },
];

// ---------------------------------------------------------------- products, variants, prices
const products: S.Product[] = [];
const variants: S.Variant[] = [];
const prices: S.Price[] = [];
const priceHistory: S.PriceHistory[] = [];

// Freshness spread to exercise every price-stamp state: hours, days, >7d (amber), >30d (hidden)
const verifiedAgo = (i: number) =>
  i === 7 ? 34 * D : i % 9 === 4 ? int(8, 12) * D : i % 3 === 0 ? int(1, 4) * D : int(1, 20) * H;

function addPriceTrack(variantId: string, price: number, mrp: number | undefined, i: number) {
  const verified = verifiedAgo(i);
  // 90 days: start ~4% higher, two small moves, one drop to today's price
  const start = round(price * (1.03 + rand() * 0.03), 100);
  const mid = round(price * (1.01 + rand() * 0.02), 100);
  const steps: [number, number][] = [
    [90 * D, start],
    [int(55, 75) * D, round(start * 0.995, 100)],
    [int(25, 45) * D, mid],
    [Math.max(verified, int(5, 15) * D), price],
  ];
  for (const [ago, p] of steps) priceHistory.push({ variantId, price: p, at: at(ago), source: "manual" });
  prices.push({
    variantId,
    price,
    mrp,
    cost: Math.round(price * 0.86),
    verifiedAt: at(verified),
    source: i % 5 === 0 ? "csv" : "manual",
  });
}

defs.forEach((d, i) => {
  const slug = slugify(d.name);
  const id = `p-${slug}`;
  const created = at(int(60, 400) * D);
  products.push({
    id,
    slug,
    name: d.name,
    brandId: d.brand,
    categoryId: d.cat,
    mountId: d.mount,
    sensor: d.sensor,
    condition: "new",
    warrantyMonths: d.cat === "cameras" || d.cat === "lenses" ? 24 : 12,
    pitch: d.pitch,
    description: `${d.pitch}\n\nSold with a GST invoice and ${d.cat === "cameras" || d.cat === "lenses" ? "two-year" : "one-year"} manufacturer warranty through the authorised channel. Our service desk in Kochi handles the warranty paperwork for you.`,
    specs: d.specs,
    inTheBox: d.box,
    accentColor: d.accent,
    showOnHome: Boolean(d.featured || d.isNew),
    featured: Boolean(d.featured),
    isNew: Boolean(d.isNew),
    rentable: d.rent ? { perDay: d.rent[0], deposit: d.rent[1] } : undefined,
    priceOnRequest: Boolean(d.por),
    status: "published",
    media: { images: [] }, // PHOTO PENDING: real photos / renders arrive later
    pairings: [],
    createdAt: created,
    updatedAt: at(int(0, 20) * D),
  });
  const base = {
    id: `v-${slug}`,
    productId: id,
    sku: `${d.brand.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(4, "0")}`,
    label: d.kit ? "Body only" : "Standard",
    stock: i % 11 === 6 ? 0 : i % 4 === 1 ? int(1, 2) : int(3, 14),
  };
  variants.push(base);
  addPriceTrack(base.id, d.price, d.mrp, i);
  if (d.kit) {
    const kv = {
      id: `v-${slug}-kit`,
      productId: id,
      sku: `${base.sku}-K`,
      label: d.kit.label,
      stock: int(1, 6),
    };
    variants.push(kv);
    addPriceTrack(kv.id, d.kit.price, d.mrp ? round(d.kit.price * 1.1, 100) : undefined, i + 1);
  }
});

const bySlug = (s: string) => {
  const p = products.find((x) => x.slug === s);
  if (!p) throw new Error("Unknown product " + s);
  return p;
};

// Used stock: graded copies of catalogue items
const used: [string, "A" | "B" | "C", number, number, number][] = [
  ["sony-a7-iv", "A", 8400, 6, 168000],
  ["canon-eos-r5", "B", 41200, 3, 239000],
  ["fujifilm-x-t5", "A", 3100, 6, 134000],
  ["sony-fe-85mm-f1-8", "C", 0, 3, 34000],
];
used.forEach(([slug, grade, shutter, warranty, price], j) => {
  const src = bySlug(slug);
  const uslug = `${slug}-used-${grade.toLowerCase()}`;
  const id = `p-${uslug}`;
  products.push({
    ...src,
    id,
    slug: uslug,
    name: `${src.name} (Used, Grade ${grade})`,
    condition: "used",
    usedGrade: grade,
    shutterCount: shutter || undefined,
    warrantyMonths: warranty,
    pitch:
      grade === "A"
        ? "Barely used, original box, checked on our bench."
        : grade === "B"
          ? "Light wear on the grip, sensor and glass spotless."
          : "Cosmetic marks, optically perfect. A shooter's copy.",
    featured: false,
    isNew: false,
    showOnHome: false,
    rentable: undefined,
    priceOnRequest: false,
    createdAt: at(int(5, 40) * D),
    updatedAt: at(int(0, 4) * D),
  });
  const vid = `v-${uslug}`;
  variants.push({
    id: vid,
    productId: id,
    sku: `USED-${String(j + 1).padStart(3, "0")}`,
    label: "As inspected",
    stock: 1,
  });
  addPriceTrack(vid, price, undefined, j * 3 + 1);
});

// Pairings: same-mount lenses for bodies, plus card/battery/bag
const pid = (s: string) => bySlug(s).id;
for (const p of products) {
  if (p.categoryId === "cameras" && p.mountId) {
    const lenses = products
      .filter((x) => x.categoryId === "lenses" && x.mountId === p.mountId && x.condition === "new")
      .slice(0, 2)
      .map((x) => x.id);
    p.pairings = [...lenses, pid("sandisk-extreme-pro-sdxc-128gb"), pid("peak-design-everyday-backpack-20l")];
  } else if (p.categoryId === "lenses") {
    p.pairings = products
      .filter((x) => x.categoryId === "cameras" && x.mountId === p.mountId && x.condition === "new")
      .slice(0, 3)
      .map((x) => x.id);
  }
}

// ---------------------------------------------------------------- kits, journal, home
const kits: S.Kit[] = [
  [
    "Wedding, second-to-none",
    "wedding",
    "pro",
    [
      "sony-a7-iv",
      "sony-fe-24-70mm-f2-8-gm-ii",
      "sony-fe-85mm-f1-8",
      "godox-ad200-pro-ii",
      "sony-np-fz100",
      "peak-design-everyday-backpack-20l",
    ],
    "Two lenses cover the ceremony and portraits; the AD200 handles the reception hall.",
  ],
  [
    "Backwaters to Bandipur",
    "wildlife",
    "flagship",
    [
      "canon-eos-r5",
      "canon-rf-100-500mm-f4-5-7-1-l-is-usm",
      "sandisk-extreme-pro-sdxc-128gb",
      "lowepro-protactic-450-aw-ii",
    ],
    "45MP leaves room to crop; the 100-500 is hand-holdable from a jeep.",
  ],
  [
    "One-person film crew",
    "cinema",
    "pro",
    [
      "sony-fx3",
      "sigma-24-70mm-f2-8-dg-dn-art-e",
      "dji-rs-4",
      "rode-wireless-go-ii",
      "aputure-amaran-200x-s",
      "sony-cfexpress-type-a-160gb",
    ],
    "Everything for a short doc or brand film that fits in one car boot.",
  ],
  [
    "Carry-on traveller",
    "travel",
    "starter",
    [
      "fujifilm-x-s20",
      "fujifilm-xf-33mm-f1-4-r-lm-wr",
      "manfrotto-befree-advanced",
      "peak-design-everyday-backpack-20l",
    ],
    "Under 2 kg of camera, a tripod that clears airline limits.",
  ],
  [
    "Milky Way over Munnar",
    "astro",
    "pro",
    ["nikon-z6-iii", "nikon-z-24-120mm-f-4-s", "peak-design-travel-tripod-carbon"],
    "Clean high ISO, a bright EVF for framing in the dark, and a tripod that packs small.",
  ],
  [
    "Fort Kochi street",
    "street",
    "starter",
    ["canon-eos-r8", "canon-rf-50mm-f1-8-stm", "sandisk-extreme-pro-sdxc-128gb"],
    "Small, quiet, a 50mm you can zone focus. Under 1.5 lakh all in.",
  ],
].map(([name, shootType, budget, slugs, note], i) => ({
  id: `k-${i + 1}`,
  slug: slugify(name as string),
  name: name as string,
  shootType: shootType as S.ShootType,
  budget: budget as S.Kit["budget"],
  productIds: (slugs as string[]).map(pid),
  note: note as string,
}));

const para = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const h2 = (text: string) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });
const BODIES: (ReturnType<typeof para>)[][] = [
  [
    para("Sensor size changes two things you can see: how much light you collect at a given exposure, and how shallow the focus can go at a given framing. Everything else, from autofocus to colour, depends on the body, not the format."),
    h2("Where full frame earns its price"),
    para("Indoor weddings, concerts, temples at dusk. A full-frame sensor gives you about one stop cleaner files at the same shutter speed, which is the difference between ISO 6400 you can deliver and ISO 6400 you have to apologise for."),
    para("If you love separating a subject from a busy background, full frame also gets you there with lenses that are easier to find and easier to afford."),
    h2("Where APS-C is the smarter buy"),
    para("Travel, street, daylight wildlife. APS-C bodies and lenses are smaller and lighter, and the crop factor gives a telephoto lens more reach for free. A Fujifilm X-T5 with a 33mm prime is a kit you will actually carry."),
    para("Our rule at the counter: if most of your work happens after sunset, go full frame. If most of it happens on your feet, go APS-C and spend the difference on a better lens."),
  ],
  [
    para("This is the kit our own shooters carry to Kerala weddings, chosen after a lot of twelve-hour days in hot halls and dark churches."),
    h2("Two bodies, always"),
    para("A card failure or a dead battery during the thali is not a story you want to tell. Two matched bodies also mean one stays on the 24-70 while the other carries the 85 for portraits, so you never change lenses during a ritual."),
    h2("The lenses"),
    para("The Sony FE 24-70mm F2.8 GM II covers the ceremony from wide family groups to tight detail. The FE 85mm F1.8 does portraits and candid faces from across the mandapam. That is enough; a third lens mostly stays in the bag."),
    h2("Light"),
    para("One Godox AD200 Pro II on a stand, bounced off a wall or ceiling, rescues every reception hall with mixed tube lights. Carry three batteries for the bodies and two for the flash."),
  ],
  [
    para("We rented a Canon RF 100-500mm for three days in Thattekad before deciding whether to stock more of them. Here is what we learned."),
    h2("It is hand-holdable"),
    para("At 1.37 kg it balances well on an R5, and the stabiliser genuinely holds 1/125 at 500mm. We shot from a boat and from a forest trail without a monopod."),
    h2("f/7.1 is fine in daylight, tight at dawn"),
    para("Morning light under the canopy pushed us to ISO 3200 and above. The R5 handles it, but a smaller-sensor body would struggle. Plan your walks for when the sun clears the trees."),
    para("Verdict: rent it for a trip first. If you come back with more keepers than you expected, our rent-to-own credit takes the rental off the purchase price within 30 days."),
  ],
  [
    para("Kerala's monsoon does more damage to camera gear than drops do. Fungus inside a lens starts quietly and costs more to fix than most people expect."),
    h2("Dry storage is not optional"),
    para("Keep lenses in a dry cabinet at 40 to 50 percent humidity, or at the very least a sealed box with fresh silica gel. Recharge the silica in an oven when the indicator changes colour."),
    h2("Use the gear"),
    para("Light and air movement inside a lens discourage fungus. A lens that sits in a bag for the whole monsoon is the one we see on the service bench in October."),
    para("If you see a faint web or haze when you shine a torch through a lens, bring it in. Early cleaning is cheap; late cleaning sometimes means replacing an element."),
  ],
  [
    para("The Nikon Zf looks like a film camera, but the reason we kept reaching for it is not nostalgia."),
    h2("Dials are faster"),
    para("With shutter speed and ISO on dedicated dials, you can set exposure before the camera is even on. When light changes on a street corner, you turn a dial instead of opening a menu."),
    h2("The monochrome mode"),
    para("A dedicated switch for black and white makes you see in black and white. The files are clean, and the profile is good enough that several of our customers have stopped converting in post."),
    para("Pair it with the Z 50mm f/1.8 S and you have a quiet, honest camera that still focuses like a modern Nikon."),
  ],
  [
    para("Viewers forgive soft video. They do not forgive bad sound. If your films feel amateur, the microphone is usually the reason."),
    h2("Start on the camera"),
    para("A Rode VideoMic GO II costs under ten thousand rupees and replaces the built-in microphone with something that rejects most of the room. It needs no battery, so it never dies mid-take."),
    h2("Go wireless for people"),
    para("For interviews and vlogs, a two-transmitter kit like the DJI Mic 2 puts a microphone a hand's width from the speaker's mouth. The 32-bit float recording means you cannot clip, even if someone laughs into it."),
    para("Spend on sound before you spend on another lens. You will hear the difference in the first edit."),
  ],
];
const journal: S.JournalPost[] = [
  [
    "Full frame or APS-C: what you actually gain",
    "The honest answer is a stop of light and shallower depth of field. Here is when that matters and when it does not.",
    ["sony-a7-iv", "fujifilm-x-t5"],
  ],
  [
    "The wedding kit we would buy with our own money",
    "Two bodies, three lenses, one flash. Every item chosen after a decade of Kerala weddings.",
    ["sony-a7-iv", "sony-fe-24-70mm-f2-8-gm-ii", "godox-ad200-pro-ii"],
  ],
  [
    "Renting before buying: the 100-500 test",
    "Three days in Thattekad with a rented RF 100-500 told us more than any review.",
    ["canon-rf-100-500mm-f4-5-7-1-l-is-usm", "canon-eos-r5"],
  ],
  [
    "Monsoon care for cameras and lenses",
    "Humidity kills more lenses than drops. Silica, dry cabinets and the one habit that saves your glass.",
    [],
  ],
  [
    "Nikon Zf, three months in",
    "Dials are not nostalgia. They change how fast you can work when the light moves.",
    ["nikon-zf", "nikon-z-50mm-f-1-8-s"],
  ],
  [
    "Audio for video, without the jargon",
    "Why a 9,000 rupee microphone improves your film more than a lens upgrade.",
    ["rode-videomic-go-ii", "dji-mic-2"],
  ],
].map(([title, excerpt, slugs], i) => ({
  id: `j-${i + 1}`,
  slug: slugify(title as string),
  title: title as string,
  excerpt: excerpt as string,
  cover: { id: `m-journal-${i + 1}`, url: "", alt: `Cover image for ${title}` },
  body: {
    type: "doc",
    content: BODIES[i],
  },
  productIds: (slugs as string[]).map(pid),
  publishedAt: at((i * 11 + 3) * D),
}));

const homeSections: S.HomeSection[] = (
  ["hero", "shootBy", "featured", "newArrivals", "brands", "shotOn", "kitTeaser", "trust"] as const
).map((type, i) => ({
  id: `h-${type}`,
  type,
  enabled: true,
  order: i,
  config:
    (
      {
        hero: {
          eyebrow: "Kochi / Authorised dealer since 2009",
          headline: "Camera gear, chosen by people who shoot.",
          sub: "Bodies, glass, light and support from a team that shoots paid work every week. Every price checked against the distributor, every invoice with GST.",
        },
        featured: { title: "On the counter this week" },
        newArrivals: { title: "Just unboxed" },
        kitTeaser: { kitSlug: "wedding-second-to-none" },
      } as Record<string, Record<string, unknown>>
    )[type] ?? {},
}));

const shootTypes: S.ShootPage[] = [
  [
    "wedding",
    "Wedding",
    "Twelve hours, no second takes.",
    "Two bodies, fast glass and a flash that keeps up with a reception hall. What we pack for Kerala weddings, from the muhurtham to the last dance.",
  ],
  [
    "wildlife",
    "Wildlife",
    "Reach, and autofocus that holds.",
    "Long glass you can hand-hold from a jeep, bodies that lock onto a kingfisher at 30 metres, cards fast enough to keep the buffer clear.",
  ],
  [
    "cinema",
    "Cinema",
    "One person, a whole crew.",
    "Log profiles, clean audio, stabilisation and light that fits in a car boot. Kits for short docs, brand films and music videos.",
  ],
  [
    "travel",
    "Travel",
    "Under two kilos, all day.",
    "Small bodies, one versatile zoom or a fast prime, a tripod that clears airline limits. Gear you actually take out of the hotel.",
  ],
  [
    "astro",
    "Astro",
    "Clean at ISO 6400.",
    "Sensors that stay quiet in the dark, wide fast glass, tripods that do not creep. The Milky Way over Munnar is closer than you think.",
  ],
  [
    "street",
    "Street",
    "Small, quiet, invisible.",
    "Compact bodies and short primes you can zone-focus. Fort Kochi, Mattancherry, the fish market at dawn.",
  ],
].map(([slug, name, line, intro]) => ({ slug: slug as S.ShootType, name, line, intro }));

const shotOn: S.ShotOn[] = [
  [
    "Kingfisher, Thattekad",
    "canon-eos-r5",
    "canon-rf-100-500mm-f4-5-7-1-l-is-usm",
    "f/7.1",
    "1/3200",
    "800",
    "500mm",
    "Akhil Raj",
  ],
  [
    "Reception, Bolgatty",
    "sony-a7-iv",
    "sony-fe-24-70mm-f2-8-gm-ii",
    "f/2.8",
    "1/160",
    "3200",
    "35mm",
    "Meera Thomas",
  ],
  [
    "Milky Way, Munnar",
    "nikon-z6-iii",
    "nikon-z-24-120mm-f-4-s",
    "f/4",
    "20s",
    "6400",
    "24mm",
    "Vishnu Pillai",
  ],
  [
    "Chinese nets, Fort Kochi",
    "fujifilm-x-t5",
    "fujifilm-xf-33mm-f1-4-r-lm-wr",
    "f/5.6",
    "1/1000",
    "125",
    "33mm",
    "Anjali Nair",
  ],
  [
    "Theyyam, Kannur",
    "sony-fx3",
    "sigma-24-70mm-f2-8-dg-dn-art-e",
    "f/2.8",
    "1/50",
    "12800",
    "50mm",
    "Joel Mathew",
  ],
  [
    "Mattancherry lanes",
    "canon-eos-r8",
    "canon-rf-50mm-f1-8-stm",
    "f/8",
    "1/500",
    "200",
    "50mm",
    "Fathima Rasheed",
  ],
].map(([title, cam, lens, f, shutter, iso, focal, by], i) => ({
  id: `s-${i + 1}`,
  title,
  cameraId: pid(cam),
  lensId: pid(lens),
  exif: { f, shutter, iso, focal },
  photographer: by,
}));

const settings: S.SiteSettings = {
  storeName: "Aperture & Co.",
  tagline: "Camera gear, chosen by people who shoot.",
  address: "14/220 Chittoor Road, Ernakulam, Kochi, Kerala 682035",
  phones: ["+91 484 400 0000", "+91 90000 00000"],
  whatsapp: "919000000000",
  hours: [
    { days: "Mon - Sat", time: "10:00 - 20:00" },
    { days: "Sun", time: "11:00 - 17:00" },
  ],
  mapUrl: "https://maps.google.com/?q=Ernakulam+Kochi",
  gstPercent: 18,
  delivery: { freeAbove: 5000, fee: 149, days: "1-2 days in Kerala, 3-5 days elsewhere" },
  emi: { minAmount: 10000, months: [3, 6, 9, 12], annualRate: 14 },
  legal: { gstin: "32AAAAA0000A1Z5", entity: "Aperture & Co. (demo)" },
};

const users: S.User[] = [
  { id: "u-1", name: "Store Owner", email: "owner@example.com", role: "owner" },
  { id: "u-2", name: "Counter Staff", email: "staff@example.com", role: "staff" },
  { id: "u-3", name: "Content Editor", email: "editor@example.com", role: "editor" },
];

// ---------------------------------------------------------------- commerce
const names = [
  "Arjun Menon",
  "Anjali Nair",
  "Rahul Varghese",
  "Fathima Rasheed",
  "Vishnu Pillai",
  "Meera Thomas",
  "Joel Mathew",
  "Aisha Koya",
  "Sreejith K",
  "Neha George",
  "Akhil Raj",
  "Divya Krishnan",
];
const cities = ["Kochi", "Thrissur", "Kozhikode", "Thiruvananthapuram", "Kottayam", "Bengaluru"];
const customer = (i: number) => {
  const name = names[i % names.length];
  return {
    name,
    email: `${slugify(name).replace(/-/g, ".")}@example.com`,
    phone: `+91 9${String(100000000 + i * 7919).slice(0, 9)}`,
    city: pick(cities),
  };
};
const priceOf = (variantId: string) => prices.find((p) => p.variantId === variantId)!.price;
const newVariants = variants.filter((v) => !v.sku.startsWith("USED"));
const lineItems = (n: number) =>
  Array.from({ length: n }, () => {
    const v = pick(newVariants);
    return { variantId: v.id, qty: rand() < 0.85 ? 1 : 2, price: priceOf(v.id) };
  });

const orderStatuses: S.Order["status"][] = [
  "new",
  "new",
  "paid",
  "paid",
  "packed",
  "shipped",
  "shipped",
  "delivered",
  "delivered",
  "delivered",
  "delivered",
  "cancelled",
];
const orders: S.Order[] = orderStatuses.map((status, i) => {
  const items = lineItems(int(1, 3));
  const total = items.reduce((s, it) => s + it.price * it.qty, 0);
  const gst = Math.round(total - total / 1.18); // prices are GST inclusive
  const shipping = total >= settings.delivery.freeAbove ? 0 : settings.delivery.fee;
  return {
    id: `o-${i + 1}`,
    number: `AC-${2611 + i}`,
    customer: customer(i),
    items,
    totals: { subtotal: total - gst, gst, shipping, total: total + shipping },
    status,
    createdAt: at((i * 2.5 + 0.2) * D),
  };
});

const quoteStatuses: S.Quote["status"][] = ["new", "new", "replied", "replied", "won", "lost"];
const quoteMsgs = [
  "Need two bodies for a wedding team, can you do a combined price?",
  "Is the kit available with the 24-70 GM II instead?",
  "College photography club, ordering 5 units.",
  "Looking for a full cinema kit, open to suggestions.",
  "Can you match the price for exchange of my old body?",
  "Need GST invoice in company name, delivery to Bengaluru.",
];
const quotes: S.Quote[] = quoteStatuses.map((status, i) => ({
  id: `q-${i + 1}`,
  customer: customer(i + 4),
  items: lineItems(int(1, 4)),
  message: quoteMsgs[i],
  status,
  createdAt: at((i * 3 + 1) * D),
}));

const rentables = products.filter((p) => p.rentable);
const rentalStatuses: S.Rental["status"][] = ["requested", "confirmed", "out", "returned"];
const rentals: S.Rental[] = rentables.map((p, i) => ({
  id: `r-${i + 1}`,
  productId: p.id,
  from: at((6 - i * 4) * D),
  to: at((3 - i * 4) * D),
  customer: customer(i + 7),
  deposit: p.rentable!.deposit,
  status: rentalStatuses[i],
}));

const tradeIns: S.TradeIn[] = [
  ["Canon EOS 80D with 18-135mm", "good", [32000, 38000], "offered"],
  ["Sony A6400 body", "like-new", [48000, 54000], "new"],
  ["Nikon D750 body, 61k shutter", "fair", [42000, 48000], "inspecting"],
].map(([item, condition, estimate, status], i) => ({
  id: `t-${i + 1}`,
  customer: customer(i + 2),
  item: item as string,
  condition: condition as S.TradeIn["condition"],
  photos: [],
  estimate: estimate as [number, number],
  status: status as S.TradeIn["status"],
}));

const qa: S.QA[] = (
  [
    ["cameras", "Is this the Indian warranty unit?", "Yes. Every body we sell is the authorised India unit with the manufacturer's warranty card and GST invoice. No grey imports."],
    ["cameras", "Can I try it at the store before buying?", "Yes. Bring your own card and lenses, we keep demo bodies charged at the counter in Kochi."],
    ["cameras", "Do you take my old camera in exchange?", "Yes. Use the trade-in estimate online, then we confirm the final value on the bench in 15 minutes."],
    ["lenses", "Will this lens work on my body?", "Use the mount filter or the Mount Finder. Adapted combinations are listed with the adapter and how well autofocus works."],
    ["lenses", "Do you check for decentring?", "We test every lens we open on a chart before it leaves. Sealed boxes are tested on request at no charge."],
    ["lighting", "Which trigger do I need?", "Godox X-series triggers are camera-specific. Tell us your body and we will pack the right one."],
    ["support", "What is the maximum load in practice?", "Rate it at half the listed load for sharp long exposures, especially with telephoto lenses."],
    ["audio", "Does it work with my phone?", "Most of these ship with a USB-C or Lightning cable. Ask us and we will confirm for your model."],
    ["storage-power", "Is it genuine?", "Bought from the distributor only. Counterfeit cards and batteries are common online; ours carry the warranty."],
    ["bags", "Will my kit fit?", "List your body and lenses on WhatsApp and we will tell you, or bring them in and try the bag."],
    ["drones-gimbals", "Do I need to register this drone?", "Drones over 250 g need Digital Sky registration and a UIN. We help with the paperwork at purchase."],
  ] as const
).map(([categoryId, q, a]) => ({ categoryId, q, a }));

const credits: S.Credit[] = [
  {
    asset: "Space Grotesk",
    author: "Florian Karsten",
    url: "https://fonts.google.com/specimen/Space+Grotesk",
    license: "OFL 1.1",
  },
  {
    asset: "Inter",
    author: "Rasmus Andersson",
    url: "https://fonts.google.com/specimen/Inter",
    license: "OFL 1.1",
  },
  {
    asset: "JetBrains Mono",
    author: "JetBrains",
    url: "https://fonts.google.com/specimen/JetBrains+Mono",
    license: "OFL 1.1",
  },
  {
    asset: "Old Soviet camera FED (3D model, modified: new materials, internal parts, animation)",
    author: "AlexKoval (sketchfab.com/AlexKoval)",
    url: "https://sketchfab.com/3d-models/old-soviet-camera-fed-fc19231816724c5ab83c2d0a4f7a507f",
    license: "CC BY 4.0",
  },
];

// ---------------------------------------------------------------- validate + write
const files: Record<string, [z.ZodType, unknown[] | object]> = {
  brands: [S.Brand, brands],
  mounts: [S.Mount, mounts],
  "mount-compat": [S.MountCompat, mountCompat],
  "spec-templates": [S.SpecTemplate, specTemplates],
  categories: [S.Category, categories],
  products: [S.Product, products],
  variants: [S.Variant, variants],
  prices: [S.Price, prices],
  "price-history": [S.PriceHistory, priceHistory],
  kits: [S.Kit, kits],
  journal: [S.JournalPost, journal],
  "home-sections": [S.HomeSection, homeSections],
  "shoot-types": [S.ShootPage, shootTypes],
  "shot-on": [S.ShotOn, shotOn],
  qa: [S.QA, qa],
  orders: [S.Order, orders],
  quotes: [S.Quote, quotes],
  rentals: [S.Rental, rentals],
  "trade-ins": [S.TradeIn, tradeIns],
  users: [S.User, users],
  credits: [S.Credit, credits],
  settings: [S.SiteSettings, settings],
};

// Referential self-checks
const ids = new Set(products.map((p) => p.id));
const vids = new Set(variants.map((v) => v.id));
assert.ok(
  prices.length === variants.length && prices.every((p) => vids.has(p.variantId)),
  "every variant has one price",
);
assert.ok(
  kits.every((k) => k.productIds.every((x) => ids.has(x))),
  "kit products exist",
);
assert.ok(
  products.every(
    (p) => categories.some((c) => c.id === p.categoryId) && brands.some((b) => b.id === p.brandId),
  ),
  "fk category/brand",
);
assert.ok(new Set(products.map((p) => p.slug)).size === products.length, "unique slugs");

await mkdir("src/mock", { recursive: true });
for (const [name, [schema, data]] of Object.entries(files)) {
  if (Array.isArray(data)) z.array(schema).parse(data);
  else schema.parse(data);
  await writeFile(`src/mock/${name}.json`, JSON.stringify(data, null, 2) + "\n");
}
await writeFile("src/mock/meta.json", JSON.stringify({ seedAnchor: SEED_ANCHOR }, null, 2) + "\n");
console.log(
  `seed: ${products.length} products, ${variants.length} variants, ${priceHistory.length} history rows`,
);
