import type { Product } from "@/lib/data/schemas";
import { cn } from "@/lib/cn";

/**
 * "Precision Lab" engineering line drawing per category, parametrised by specs.
 * Stand-in visual until real photos/renders arrive: hand-built SVG, not generated imagery.
 */
type P = Pick<Product, "categoryId" | "specs" | "sensor" | "name"> & { mountName?: string };

const ridges = (x: number, y: number, w: number, h: number, step = 5) =>
  Array.from({ length: Math.floor(w / step) }, (_, i) => (
    <line key={i} x1={x + i * step + 2} y1={y} x2={x + i * step + 2} y2={y + h} />
  ));

function Dim({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return (
    <g opacity={0.55}>
      <line x1={x1} y1={y} x2={x2} y2={y} />
      <line x1={x1} y1={y - 5} x2={x1} y2={y + 5} />
      <line x1={x2} y1={y - 5} x2={x2} y2={y + 5} />
      <text
        x={(x1 + x2) / 2}
        y={y + 16}
        textAnchor="middle"
        className="fill-current stroke-none font-mono"
        fontSize={9}
      >
        {label}
      </text>
    </g>
  );
}

function Camera({ p }: { p: P }) {
  const ff = p.sensor === "full-frame";
  const [sw, sh] = ff ? [52, 35] : [40, 27];
  return (
    <g>
      <line x1={40} y1={170} x2={360} y2={170} strokeDasharray="6 4" opacity={0.3} />
      <line x1={180} y1={40} x2={180} y2={258} strokeDasharray="6 4" opacity={0.3} />
      <path d="M150,95 L166,62 H234 L250,95" />
      <rect x={70} y={95} width={260} height={150} rx={10} />
      <path d="M292,95 V245" opacity={0.6} />
      <rect x={255} y={84} width={28} height={11} rx={2} />
      <circle cx={306} cy={89} r={6} className="fill-signal stroke-signal" />
      <circle cx={270} cy={118} r={4} />
      <circle cx={180} cy={170} r={60} />
      <circle cx={180} cy={170} r={52} />
      <circle cx={180} cy={170} r={45} strokeDasharray="3 3" opacity={0.6} />
      <rect
        x={180 - sw / 2}
        y={170 - sh / 2}
        width={sw}
        height={sh}
        className="fill-current"
        fillOpacity={0.08}
      />
      <Dim
        x1={70}
        x2={330}
        y={272}
        label={`${p.mountName ?? "Fixed lens"} / ${ff ? "36 x 24 mm" : "23.5 x 15.6 mm"}`.toUpperCase()}
      />
    </g>
  );
}

function Lens({ p }: { p: P }) {
  const fl = String(p.specs.focalLength ?? "50");
  const focals = fl.split("-").map(Number);
  const zoom = focals.length > 1;
  const long = Math.max(...focals);
  const L = Math.min(280, (zoom ? 150 : 95) + Math.log10(long) * (zoom ? 45 : 22));
  const R = 26 + Number(p.specs.filterThread ?? 67) * 0.34;
  const x0 = 200 - (L + 12) / 2;
  const y = 150;
  const b = x0 + 12;
  return (
    <g>
      <line x1={x0 - 20} y1={y} x2={b + L + 30} y2={y} strokeDasharray="6 4" opacity={0.3} />
      <rect x={x0} y={y - R + 10} width={12} height={2 * R - 20} />
      <rect x={b} y={y - R} width={L} height={2 * R} rx={4} />
      {zoom && <g opacity={0.7}>{ridges(b + L * 0.28, y - R, L * 0.26, 2 * R)}</g>}
      <g opacity={0.7}>{ridges(b + L * 0.66, y - R, L * 0.16, 2 * R, 4)}</g>
      <rect x={b + L - 16} y={y - R - 5} width={18} height={2 * R + 10} rx={3} />
      <path d={`M${b + L + 2},${y - R + 4} Q${b + L + 16},${y} ${b + L + 2},${y + R - 4}`} />
      <rect x={b + 10} y={y - 6} width={30} height={12} rx={2} opacity={0.5} />
      <Dim
        x1={x0}
        x2={b + L + 2}
        y={y + R + 34}
        label={`${fl} MM  ${String(p.specs.maxAperture ?? "").toUpperCase()}`}
      />
    </g>
  );
}

function Light() {
  return (
    <g>
      <rect x={80} y={110} width={150} height={90} rx={6} />
      <path d="M230,104 L322,66 V244 L230,206 Z" />
      <line x1={238} y1={155} x2={314} y2={155} strokeDasharray="2 3" />
      <rect x={95} y={125} width={50} height={30} rx={2} opacity={0.6} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={170 + i * 18} cy={140} r={5} />
      ))}
      <rect x={140} y={200} width={20} height={50} />
      <Dim x1={80} x2={322} y={272} label="BOWENS / 5600K" />
    </g>
  );
}

function Tripod() {
  return (
    <g>
      <rect x={178} y={46} width={44} height={7} rx={2} />
      <circle cx={200} cy={70} r={15} />
      <rect x={192} y={85} width={16} height={14} />
      <rect x={196} y={99} width={8} height={70} opacity={0.7} />
      {[
        [110, 266],
        [200, 274],
        [290, 266],
      ].map(([x, yy], i) => (
        <g key={i}>
          <line x1={200} y1={100} x2={x} y2={yy} />
          <line
            x1={200 + (x - 200) * 0.45 - 4}
            y1={100 + (yy - 100) * 0.45}
            x2={200 + (x - 200) * 0.45 + 4}
            y2={100 + (yy - 100) * 0.45}
          />
        </g>
      ))}
    </g>
  );
}

function Audio({ p }: { p: P }) {
  if (String(p.specs.type).toLowerCase().includes("wireless"))
    return (
      <g>
        {[90, 175].map((x) => (
          <g key={x}>
            <rect x={x} y={90} width={62} height={92} rx={8} />
            <circle cx={x + 31} cy={120} r={16} />
            <circle cx={x + 31} cy={120} r={10} strokeDasharray="2 2" />
            <line x1={x + 18} y1={160} x2={x + 44} y2={160} />
          </g>
        ))}
        <rect x={262} y={110} width={58} height={72} rx={8} />
        <rect x={272} y={122} width={38} height={22} rx={2} opacity={0.6} />
        <Dim x1={90} x2={320} y={222} label={String(p.specs.range ?? "").toUpperCase()} />
      </g>
    );
  return (
    <g>
      <rect x={70} y={136} width={240} height={26} rx={13} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={130 + i * 13} y={143} width={7} height={12} rx={2} opacity={0.6} />
      ))}
      <ellipse cx={180} cy={149} rx={6} ry={26} />
      <ellipse cx={250} cy={149} rx={6} ry={26} />
      <path d="M180,175 V200 H250 V175" />
      <rect x={200} y={200} width={30} height={12} />
      <Dim x1={70} x2={310} y={242} label={String(p.specs.pickup ?? "").toUpperCase()} />
    </g>
  );
}

function Storage({ p }: { p: P }) {
  const cap = String(p.specs.capacity ?? "");
  if (String(p.specs.type).toLowerCase().includes("battery"))
    return (
      <g>
        <rect x={110} y={95} width={180} height={110} rx={6} />
        <rect x={130} y={85} width={40} height={10} />
        <rect x={230} y={85} width={40} height={10} />
        <text
          x={200}
          y={160}
          textAnchor="middle"
          className="fill-current stroke-none font-mono"
          fontSize={18}
        >
          {cap}
        </text>
      </g>
    );
  return (
    <g>
      <path d="M135,70 H245 L265,90 V230 H135 Z" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={146 + i * 13} y={78} width={8} height={18} opacity={0.6} />
      ))}
      <rect x={128} y={130} width={7} height={22} />
      <text x={200} y={176} textAnchor="middle" className="fill-current stroke-none font-mono" fontSize={20}>
        {cap}
      </text>
      <text
        x={200}
        y={196}
        textAnchor="middle"
        className="fill-current stroke-none font-mono"
        fontSize={8}
        opacity={0.6}
      >
        {String(p.specs.type ?? "").toUpperCase()}
      </text>
    </g>
  );
}

function Bag({ p }: { p: P }) {
  return (
    <g>
      <path d="M175,70 Q200,40 225,70" />
      <rect x={120} y={68} width={160} height={204} rx={30} />
      <rect x={140} y={170} width={120} height={80} rx={14} />
      <path d="M140,110 H260" strokeDasharray="3 3" />
      <line x1={120} y1={140} x2={108} y2={140} />
      <line x1={280} y1={140} x2={292} y2={140} />
      <text x={200} y={215} textAnchor="middle" className="fill-current stroke-none font-mono" fontSize={12}>
        {String(p.specs.capacity ?? "")} L
      </text>
    </g>
  );
}

function Aerial({ p }: { p: P }) {
  if (String(p.specs.type).toLowerCase().includes("gimbal"))
    return (
      <g>
        <rect x={185} y={190} width={30} height={80} rx={8} />
        <circle cx={200} cy={176} r={13} />
        <path d="M200,163 V130 H270 V100" />
        <circle cx={270} cy={92} r={11} />
        <path d="M259,92 H140 V112" />
        <circle cx={140} cy={122} r={10} />
        <rect x={150} y={60} width={100} height={22} rx={3} opacity={0.6} />
      </g>
    );
  const rotors = [
    [115, 85],
    [285, 85],
    [115, 215],
    [285, 215],
  ];
  return (
    <g>
      {rotors.map(([x, y]) => (
        <g key={`${x}${y}`}>
          <line x1={200} y1={150} x2={x} y2={y} />
          <circle cx={x} cy={y} r={40} strokeDasharray="4 4" opacity={0.6} />
          <circle cx={x} cy={y} r={6} />
        </g>
      ))}
      <rect x={168} y={128} width={64} height={44} rx={14} className="fill-graphite" />
      <circle cx={200} cy={120} r={6} />
    </g>
  );
}

const CODES: Record<string, string> = {
  cameras: "CAM",
  lenses: "LNS",
  lighting: "LGT",
  support: "SUP",
  audio: "AUD",
  "storage-power": "STR",
  bags: "BAG",
  "drones-gimbals": "AER",
};

export function ProductSchematic({ product, className }: { product: P; className?: string }) {
  const Draw = (
    {
      cameras: Camera,
      lenses: Lens,
      lighting: Light,
      support: Tripod,
      audio: Audio,
      "storage-power": Storage,
      bags: Bag,
      "drones-gimbals": Aerial,
    } as Record<string, (props: { p: P }) => React.ReactNode>
  )[product.categoryId];
  return (
    <svg
      viewBox="0 0 400 300"
      role="img"
      aria-label={`Line drawing of ${product.name}`}
      className={cn("aspect-[4/3] w-full bg-graphite text-bone", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      vectorEffect="non-scaling-stroke"
    >
      <text x={16} y={24} className="fill-current stroke-none font-mono" fontSize={9} opacity={0.45}>
        FIG. {CODES[product.categoryId] ?? "GEN"}
      </text>
      <g opacity={0.78}>{Draw ? <Draw p={product} /> : null}</g>
    </svg>
  );
}
