"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * "Path of growth": the home page particle field (see docs/design/path-of-growth.md).
 * Particles travel along an S-shaped ribbon that rises bottom-left to top-right,
 * like the arrow in the brand mark. Brightness fades like the forgetting curve
 * and is renewed at checkpoints spaced further apart as a particle climbs.
 * Plain canvas, no library. Pauses off screen; a still frame under reduced motion.
 */

type Rgb = [number, number, number];

const PALETTES: Record<"light" | "dark", Rgb[]> = {
  // lime -> Leaf -> Forest, the gradient that runs through the logo
  light: [
    [111, 224, 122],
    [31, 219, 120],
    [8, 116, 76],
  ],
  dark: [
    [154, 245, 140],
    [47, 229, 138],
    [31, 184, 116],
  ],
};
const GLYPHS = ["{ }", "</>", "x²", "Σ", "✓", "π", "fn", "[ ]", "≥", "%", "√", "Δ"];
// Spaced-repetition checkpoints: each gap is wider than the one before.
const CHECKPOINTS = [0.06, 0.16, 0.3, 0.48, 0.7, 0.96];
const TRAIL = 9;
const SEED = 20261201;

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

interface Particle {
  t: number;
  speed: number;
  size: number;
  p1: number;
  p2: number;
  f1: number;
  f2: number;
  mem: number;
  tau: number;
  next: number; // index of the next checkpoint
  dx: number;
  dy: number;
  xs: Float32Array;
  ys: Float32Array;
  head: number;
  filled: number;
  glyph: string | null;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function spine(box: Box, t: number): [number, number] {
  return [
    box.x + box.w * (-0.05 + 1.1 * t),
    box.y + box.h * (1.02 - 1.04 * t + 0.21 * Math.sin(2 * Math.PI * t)),
  ];
}

function makeParticle(rand: () => number, t: number, glyph: string | null): Particle {
  const p: Particle = {
    t,
    speed: (glyph ? 0.45 : 1) * (0.032 + rand() * 0.04),
    size: glyph ? 15 + rand() * 9 : 0.9 + rand() * 1.6,
    p1: rand() * Math.PI * 2,
    p2: rand() * Math.PI * 2,
    f1: 0.15 + rand() * 0.35,
    f2: 0.4 + rand() * 0.7,
    mem: 0.4 + rand() * 0.6,
    tau: 0.9,
    next: 0,
    dx: 0,
    dy: 0,
    xs: new Float32Array(TRAIL),
    ys: new Float32Array(TRAIL),
    head: 0,
    filled: 0,
    glyph,
  };
  while (p.next < CHECKPOINTS.length && CHECKPOINTS[p.next]! <= t) {
    p.next += 1;
    p.tau *= 1.6;
  }
  return p;
}

function mix(stops: Rgb[], k: number): string {
  const x = Math.min(0.999, Math.max(0, k)) * (stops.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = stops[i]!;
  const b = stops[i + 1]!;
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
}

export function GrowthField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = mulberry32(SEED);
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let box: Box = { x: 0, y: 0, w: 0, h: 0 };
    let palette = PALETTES.light;
    let colours: string[] = [];
    let font = "ui-sans-serif, system-ui, sans-serif";
    let time = 0;
    let last = 0;
    let frame = 0;
    let visible = true;
    const pointer = { x: -1e4, y: -1e4 };

    const readTheme = () => {
      palette = document.documentElement.classList.contains("dark")
        ? PALETTES.dark
        : PALETTES.light;
      colours = Array.from({ length: 24 }, (_, i) => mix(palette, i / 23));
      font = getComputedStyle(document.body).fontFamily || font;
    };

    const populate = () => {
      const count = Math.round(Math.min(650, Math.max(160, (width * height) / 1700)));
      particles = Array.from({ length: count }, (_, i) =>
        makeParticle(rand, rand(), i < GLYPHS.length ? GLYPHS[i]! : null),
      );
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Wide screens keep the ribbon to the right of the headline.
      box =
        width >= 1024
          ? { x: width * 0.36, y: height * 0.04, w: width * 0.66, h: height * 0.92 }
          : { x: 0, y: height * 0.02, w: width, h: height * 0.96 };
      if (particles.length === 0) populate();
      for (const p of particles) p.filled = 0;
    };

    const step = (dt: number) => {
      time += dt;
      const radius = 110;
      for (const p of particles) {
        p.t += p.speed * dt;
        if (p.t > 1.04) {
          Object.assign(p, makeParticle(rand, -0.04, p.glyph));
          continue;
        }
        // Forgetting curve with renewals at widening checkpoints.
        p.mem *= Math.exp(-dt / p.tau);
        if (p.next < CHECKPOINTS.length && p.t >= CHECKPOINTS[p.next]!) {
          p.mem = 1;
          p.tau *= 1.6;
          p.next += 1;
        }
        const [sx, sy] = spine(box, p.t);
        const [ax, ay] = spine(box, p.t + 0.002);
        let tx = ax - sx;
        let ty = ay - sy;
        const len = Math.hypot(tx, ty) || 1;
        tx /= len;
        ty /= len;
        const u = 0.62 * Math.sin(p.p1 + time * p.f1) + 0.38 * Math.sin(p.p2 + time * p.f2 * 0.7);
        const w = box.h * (0.06 + 0.075 * Math.sin(Math.PI * Math.min(1, Math.max(0, p.t))));
        let x = sx - ty * u * w;
        let y = sy + tx * u * w;
        // The flow parts around the pointer and closes again behind it.
        const ddx = x - pointer.x;
        const ddy = y - pointer.y;
        const d = Math.hypot(ddx, ddy);
        let goalX = 0;
        let goalY = 0;
        if (d < radius && d > 0.01) {
          const push = ((radius - d) / radius) ** 2 * 46;
          goalX = (ddx / d) * push;
          goalY = (ddy / d) * push;
        }
        p.dx += (goalX - p.dx) * 0.12;
        p.dy += (goalY - p.dy) * 0.12;
        x += p.dx;
        y += p.dy;
        p.head = (p.head + 1) % TRAIL;
        p.xs[p.head] = x;
        p.ys[p.head] = y;
        p.filled = Math.min(TRAIL, p.filled + 1);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const p of particles) {
        if (p.filled === 0 || p.t < 0) continue;
        const colour = colours[Math.min(23, Math.max(0, Math.round(p.t * 23)))]!;
        const edge = Math.min(1, p.t / 0.06, (1.04 - p.t) / 0.08);
        if (p.glyph) {
          ctx.globalAlpha = (0.38 + 0.4 * p.mem) * edge;
          ctx.fillStyle = colour;
          ctx.font = `600 ${p.size}px ${font}`;
          ctx.fillText(p.glyph, p.xs[p.head]!, p.ys[p.head]!);
          continue;
        }
        ctx.globalAlpha = (0.22 + 0.7 * p.mem) * edge;
        if (p.filled < 2) {
          ctx.fillStyle = colour;
          ctx.beginPath();
          ctx.arc(p.xs[p.head]!, p.ys[p.head]!, p.size, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.strokeStyle = colour;
        ctx.lineWidth = p.size * 1.25;
        ctx.beginPath();
        for (let k = 0; k < p.filled; k += 1) {
          const i = (p.head - k + TRAIL) % TRAIL;
          if (k === 0) ctx.moveTo(p.xs[i]!, p.ys[i]!);
          else ctx.lineTo(p.xs[i]!, p.ys[i]!);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      step(dt);
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (reduced || frame || !visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const still = () => {
      for (let i = 0; i < 8; i += 1) step(1 / 60);
      draw();
    };

    readTheme();
    resize();
    if (reduced) still();
    else start();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) still();
    });
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
      else stop();
    });
    intersection.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      readTheme();
      if (reduced) still();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const onVisibility = () => (document.hidden ? stop() : start());
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.x = -1e4;
      pointer.y = -1e4;
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-testid="growth-field"
      className={cn("pointer-events-none block h-full w-full", className)}
    />
  );
}
