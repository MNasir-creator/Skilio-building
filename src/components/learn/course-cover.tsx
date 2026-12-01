import { cn } from "@/lib/utils";

/**
 * A generated cover for a course or path, drawn from its slug (same slug, same
 * picture). The same idea as the home page particle field, held still: S-shaped
 * ribbons rising left to right, with beads of light along them. Pure SVG, so it
 * renders on the server, costs nothing to load, and needs no stock photos.
 */

const PALETTES = [
  // [background, far ribbons, near ribbons, beads]
  ["#e4f6ea", "#8ef07e", "#08744c", "#1fdb78"],
  ["#0f2e24", "#1f6b4e", "#3ddc8e", "#9af58c"],
  ["#08744c", "#1fdb78", "#e4f6ea", "#ffffff"],
  ["#f3fbf5", "#c2dfcc", "#0b5e3e", "#1fdb78"],
] as const;

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 320;
const H = 180;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Points of one ribbon: a rising line bent by one sine period. */
function ribbon(rand: () => number, offset: number) {
  const amp = 0.12 + rand() * 0.14;
  const tilt = 0.55 + rand() * 0.5;
  const phase = rand() * 0.6 - 0.3;
  const points: [number, number][] = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    const x = W * (-0.08 + 1.16 * t);
    const y = H * (0.5 + offset + tilt * (0.5 - t) + amp * Math.sin(2 * Math.PI * (t + phase)));
    points.push([x, y]);
  }
  return points;
}

function smoothPath(points: [number, number][]) {
  let d = `M${r1(points[0]![0])} ${r1(points[0]![1])}`;
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    d += ` Q${r1(x0)} ${r1(y0)} ${r1((x0 + x1) / 2)} ${r1((y0 + y1) / 2)}`;
  }
  const last = points.at(-1)!;
  return `${d} L${r1(last[0])} ${r1(last[1])}`;
}

export function coverSeed(slug: string) {
  return hash(slug);
}

export function CourseCover({ slug, className }: { slug: string; className?: string }) {
  const seed = coverSeed(slug);
  const rand = mulberry32(seed);
  const [bg, far, near, bead] = PALETTES[seed % PALETTES.length]!;
  const count = 5 + Math.floor(rand() * 4);
  const ribbons = Array.from({ length: count }, (_, i) => {
    const offset = (i - (count - 1) / 2) * (0.07 + rand() * 0.03);
    const points = ribbon(rand, offset);
    const isNear = i % 3 === 1;
    return {
      d: smoothPath(points),
      points,
      colour: isNear ? near : far,
      width: isNear ? 5 + rand() * 7 : 1.5 + rand() * 3,
      opacity: isNear ? 0.85 : 0.35 + rand() * 0.35,
    };
  });
  const beads = ribbons.flatMap((r) =>
    r.points
      .filter(() => rand() < 0.22)
      .map(([x, y]) => ({ x: r1(x), y: r1(y + (rand() - 0.5) * 10), size: r1(1 + rand() * 2.4) })),
  );

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn("block h-full w-full", className)}
    >
      <rect width={W} height={H} fill={bg} />
      {ribbons.map((r, i) => (
        <path
          key={i}
          d={r.d}
          fill="none"
          stroke={r.colour}
          strokeWidth={r1(r.width)}
          strokeOpacity={r1(r.opacity * 100) / 100}
          strokeLinecap="round"
        />
      ))}
      {beads.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.size} fill={bead} fillOpacity={0.9} />
      ))}
    </svg>
  );
}
