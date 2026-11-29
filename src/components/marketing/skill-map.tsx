/**
 * Original illustration: the first learning path drawn as a trail of lesson
 * stops (Python → NumPy → Pandas). A light travels the trail once on load and
 * rests at the end; it does not move at all under reduced motion.
 * Decorative: the text next to it says the same thing in words.
 */

type Point = readonly [number, number];

const stops: { label?: string; at: Point; done: boolean }[] = [
  { label: "Python", at: [56, 334], done: true },
  { at: [108, 312], done: true },
  { at: [152, 280], done: true },
  { label: "NumPy", at: [204, 248], done: true },
  { at: [252, 214], done: false },
  { at: [288, 176], done: false },
  { label: "Pandas", at: [334, 140], done: false },
  { at: [386, 108], done: false },
  { at: [430, 64], done: false },
];

/** Smooth curve through points (Catmull-Rom converted to cubic Béziers). */
function smoothPath(points: readonly Point[]): string {
  const p = points;
  let d = `M${p[0]![0]} ${p[0]![1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]!;
    const p1 = p[i]!;
    const p2 = p[i + 1]!;
    const p3 = p[i + 2] ?? p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const trail = smoothPath(stops.map((s) => s.at));
const doneTrail = smoothPath(stops.filter((s) => s.done).map((s) => s.at));

export function SkillMap({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 480 400" className="h-auto w-full" role="presentation" focusable="false">
        <defs>
          <pattern id="sm-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.1" className="fill-border" />
          </pattern>
          <radialGradient id="sm-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" className="[stop-color:var(--primary)]" stopOpacity="0.45" />
            <stop offset="100%" className="[stop-color:var(--primary)]" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sm-fade" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" className="[stop-color:var(--accent)]" stopOpacity="0.9" />
            <stop offset="100%" className="[stop-color:var(--accent)]" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="480" height="400" rx="24" className="fill-card" />
        <rect x="0" y="0" width="480" height="400" rx="24" fill="url(#sm-dots)" />
        <rect x="0" y="0" width="480" height="400" rx="24" fill="url(#sm-fade)" />

        {/* The whole trail, then the part already walked. */}
        <path
          d={trail}
          fill="none"
          className="stroke-border"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d={trail}
          fill="none"
          className="stroke-muted-foreground/40"
          strokeWidth="2"
          strokeDasharray="2 8"
          strokeLinecap="round"
        />
        <path
          d={doneTrail}
          fill="none"
          className="sm-walked stroke-primary"
          strokeWidth="4"
          strokeLinecap="round"
          pathLength={1}
        />

        {stops.map((s, i) => (
          <g key={i}>
            {s.done ? (
              <>
                <circle cx={s.at[0]} cy={s.at[1]} r={s.label ? 13 : 9} className="fill-primary" />
                <path
                  d={`M${s.at[0] - 4} ${s.at[1]} l3 3 l5.5 -6`}
                  fill="none"
                  className="stroke-primary-foreground"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            ) : (
              <circle
                cx={s.at[0]}
                cy={s.at[1]}
                r={s.label ? 12 : 8}
                className="fill-card stroke-muted-foreground/50"
                strokeWidth="2"
              />
            )}
            {s.label ? (
              <text
                x={s.at[0] + 20}
                y={s.at[1] + 5}
                className="fill-foreground font-mono text-[15px] font-medium"
              >
                {s.label}
              </text>
            ) : null}
          </g>
        ))}

        {/* Where the learner is now. */}
        <circle cx={stops[4]!.at[0]} cy={stops[4]!.at[1]} r="30" fill="url(#sm-glow)" />
        <circle
          cx={stops[4]!.at[0]}
          cy={stops[4]!.at[1]}
          r="8"
          className="fill-card stroke-primary"
          strokeWidth="3"
        />

        {/* Small notes from the trail. */}
        <g transform="translate(24 182)">
          <rect width="148" height="40" rx="10" className="fill-card stroke-border" />
          <circle cx="20" cy="20" r="7" className="fill-primary" />
          <text x="34" y="25" className="fill-foreground text-[13px] font-medium">
            Quiz passed · 3/3
          </text>
        </g>
        <g transform="translate(272 226)">
          <rect width="188" height="40" rx="10" className="fill-card stroke-border" />
          <text x="14" y="25" className="fill-muted-foreground font-mono text-[12.5px]">
            <tspan className="fill-primary">df</tspan>.groupby(&quot;month&quot;)
          </text>
        </g>
        <g transform="translate(250 24)">
          <rect width="200" height="32" rx="16" className="fill-accent" />
          <text
            x="100"
            y="21"
            textAnchor="middle"
            className="fill-accent-foreground text-[12.5px] font-medium"
          >
            Next stop: Broadcasting
          </text>
        </g>

        {/* A light that walks the finished part once, then rests. */}
        <circle
          r="6"
          className="sm-traveler fill-primary"
          style={{ offsetPath: `path("${doneTrail}")` }}
        />
      </svg>
    </div>
  );
}
