// Building blocks of the "Carnet" style (see CLAUDE.md): paper, self-drawing ink, handwriting.
import React from "react";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Caveat";

export const { fontFamily: HAND } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

export const INK = "#222";
export const ACCENT = "#E4572E";
export const PAPER = "#F5F0E6";
export const LIGHT = "#F2C14E";
export const GREY = "#A29C90";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Current time in seconds. */
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/** 0 → 1 between `at` and `at + dur` seconds, ease-out cubic (the house curve for drawing). */
export const prog = (t: number, at: number, dur: number, easing = Easing.out(Easing.cubic)) =>
  interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing });

/** Linear map with clamping, for levels that change over time. */
export const lerp = (t: number, input: number[], output: number[]) => interpolate(t, input, output, clamp);

/** Hand tremor: an offset that changes every 2 frames, `amt` px at most. */
export const useJitter = (amt: number, seed: string) => {
  const frame = useCurrentFrame();
  if (amt <= 0) return "0px 0px";
  const k = Math.floor(frame / 2);
  return `${(random(`${seed}x${k}`) * 2 - 1) * amt}px ${(random(`${seed}y${k}`) * 2 - 1) * amt}px`;
};

/** A path that draws itself: p = 0 (nothing) → 1 (complete). */
export const Ink = ({ d, p = 1, color = INK, width = 7, fill = "none", opacity = 1 }: { d: string; p?: number; color?: string; width?: number; fill?: string; opacity?: number }) => {
  if (p <= 0.001) return null;
  return (
    <path
      d={d}
      pathLength={1}
      fill={p >= 1 ? fill : "none"}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      opacity={opacity}
    />
  );
};

/**
 * Handwritten text, revealed letter by letter from `at`, faded out at `until`.
 * A paper halo keeps it readable over drawings.
 */
export const Hand = ({
  text,
  at,
  until = 9999,
  x = 960,
  y = 160,
  size = 76,
  color = INK,
  anchor = "middle",
  halo = true,
}: {
  text: string;
  at: number;
  until?: number;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  halo?: boolean;
}) => {
  const t = useT();
  if (t < at || t > until) return null;
  const writeDur = Math.min(0.8, Math.max(0.5, text.length * 0.03));
  const shown = Math.ceil(prog(t, at, writeDur, Easing.linear) * text.length);
  const opacity = lerp(t, [until - 0.4, until], [1, 0]);
  const letters = (paint: (shown: boolean) => React.SVGProps<SVGTSpanElement>) =>
    text.split("").map((c, i) => (
      <tspan key={i} {...paint(i < shown)}>
        {c}
      </tspan>
    ));
  const common = { x, y, fontFamily: HAND, fontWeight: 700, fontSize: size, textAnchor: anchor } as const;
  return (
    <g opacity={opacity}>
      {/* Paper halo underneath, so the letters never paint over each other */}
      {halo && (
        <text {...common} fill="none" stroke={PAPER} strokeWidth={size * 0.22} strokeLinejoin="round">
          {letters((on) => ({ strokeOpacity: on ? 1 : 0 }))}
        </text>
      )}
      <text {...common} fill={color}>
        {letters((on) => ({ fillOpacity: on ? 1 : 0 }))}
      </text>
    </g>
  );
};

/** Notebook paper: lines every 74 px and a pink margin at x = 140. It never moves. */
export const Paper = ({ children }: { children?: React.ReactNode }) => (
  <div style={{ position: "absolute", inset: 0, background: PAPER, overflow: "hidden" }}>
    {new Array(14).fill(0).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 70 + i * 74, height: 2, background: "#D8CFBF" }} />
    ))}
    <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 3, background: "#E9A99A" }} />
    {children}
  </div>
);

/** Full-frame SVG layer with the gentle sheet wobble (±1.5 px). */
export const Sheet = ({ children }: { children: React.ReactNode }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, translate: `0px ${Math.sin(frame / 30) * 1.5}px` }}>
      {children}
    </svg>
  );
};

// ---------- Shapes ----------

export const circle = (cx: number, cy: number, r: number) => `M${cx} ${cy - r} a${r} ${r} 0 1 1 -0.1 0`;

/** Scribble cloud centred on 0,0 (about 300 × 170). */
export const CLOUD = "M-110 60 q-62 -8 -52 -68 q-6 -60 64 -70 q22 -60 96 -44 q56 -46 112 0 q74 -16 90 50 q62 22 40 80 q22 58 -56 74 q-26 44 -96 30 q-56 34 -110 0 q-70 14 -88 -52 z";

export type CloudIcon = "mail" | "what" | "calendar" | "none";

export const Cloud = ({
  x,
  y,
  scale,
  p,
  icon = "none",
  color = INK,
  opacity = 1,
  jitter = 0,
  seed,
}: {
  x: number;
  y: number;
  scale: number;
  p: number;
  icon?: CloudIcon;
  color?: string;
  opacity?: number;
  jitter?: number;
  seed: string;
}) => {
  const shake = useJitter(jitter, seed);
  if (p <= 0) return null;
  const ip = Math.max(0, (p - 0.5) * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity} style={{ translate: shake }}>
      <Ink d={CLOUD} p={p} color={color} width={7 / scale} fill={PAPER} />
      {icon === "mail" && <Ink d="M-55 -35 h110 v70 h-110 z M-55 -35 l55 40 l55 -40" p={ip} color={color} width={6 / scale} />}
      {icon === "calendar" && (
        <Ink d="M-50 -40 h100 v85 h-100 z M-50 -15 h100 M-25 -55 v25 M25 -55 v25 M-30 8 l14 14 M-16 8 l-14 14 M12 8 l14 14 M26 8 l-14 14" p={ip} color={color} width={6 / scale} />
      )}
      {icon === "what" && ip > 0 && (
        <text x={0} y={30} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={96} fill={color} opacity={ip}>
          ?!
        </text>
      )}
    </g>
  );
};

/** Heart trace. `bpm` sets the spike spacing; `calm` (0 → 1) morphs it into a soft wave. */
export const HeartTrace = ({ x, y, w, t, bpm, calm, color, p }: { x: number; y: number; w: number; t: number; bpm: number; calm: number; color: string; p: number }) => {
  if (p <= 0) return null;
  const period = (60 / bpm) * 160; // px per beat
  const scroll = t * 160;
  const pts: string[] = [];
  const visibleW = w * p;
  for (let i = 0; i <= visibleW; i += 4) {
    const u = (((i + scroll) % period) + period) % period;
    let spike = 0;
    if (u > 20 && u < 32) spike = -((u - 20) / 12) * 40;
    else if (u >= 32 && u < 44) spike = -40 + ((u - 32) / 12) * 100;
    else if (u >= 44 && u < 56) spike = 60 - ((u - 44) / 12) * 60;
    const wave = Math.sin((i + scroll) / 40) * 10;
    pts.push(`${x + i},${y + spike * (1 - calm) + wave * calm}`);
  }
  return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
};
