// Vertical Short toolkit: multi-line titles, beat punch, mood graph and extra icons.
import React from "react";
import { interpolate, useVideoConfig } from "remotion";
import { ACCENT, GREY, HAND, INK, Ink, LIGHT, PAPER, circle, usePop } from "../film2/kit2";

export const BEAT = 0.5; // 120 BPM

/** Zoom kick on every beat (`t` must be beat-aligned: shots start on beats). */
export const punch = (t: number, amount = 0.035) => 1 + amount * Math.exp(-((t % BEAT) / BEAT) * 6);

/** Multi-line handwritten title (split with \n), centred, with pop and paper halo. */
export const VTitle = ({ text, t, at, until = 999, y, size = 110, color = INK, rotate = -2, highlight }: {
  text: string; t: number; at: number; until?: number; y: number; size?: number; color?: string; rotate?: number; highlight?: string;
}) => {
  const pop = usePop(at, 9);
  const { width } = useVideoConfig();
  if (t < at || t > until) return null;
  const X = width / 2;
  const out = interpolate(t, [until - 0.2, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = text.split("\n");
  const lh = size * 1.08;
  const y0 = y - ((lines.length - 1) * lh) / 2;
  const render = (stroke: boolean) =>
    lines.map((l, i) => (
      <text key={i} x={X} y={y0 + i * lh} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size}
        fill={stroke ? "none" : highlight && l.includes(highlight) ? ACCENT : color}
        stroke={stroke ? PAPER : "none"} strokeWidth={stroke ? size * 0.26 : 0} strokeLinejoin="round">
        {l}
      </text>
    ));
  return (
    <g transform={`translate(${X} ${y}) rotate(${rotate}) scale(${pop}) translate(${-X} ${-y})`} opacity={out}>
      {render(true)}
      {render(false)}
    </g>
  );
};

/** Plain handwritten label in world space. */
export const Label = ({ x, y, text, size = 56, color = INK, anchor = "middle", o = 1 }: { x: number; y: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; o?: number }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={HAND} fontWeight={700} fontSize={size} fill={color} opacity={o} stroke={PAPER} strokeWidth={size * 0.2} paintOrder="stroke" strokeLinejoin="round">
    {text}
  </text>
);

// ---------- Mood graph ----------

export const GRAPH = { x0: 150, x1: 960, y: 900, amp: 380 };

const smooth = (a: number, b: number, u: number) => {
  const k = Math.min(1, Math.max(0, (u - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Mood level −1…1 along u ∈ [0, 1]: stable, high episode, crash, low episode, back to stable. */
export const mood = (u: number) =>
  smooth(0.08, 0.2, u) * (1 - smooth(0.4, 0.5, u)) * (0.95 + 0.05 * Math.sin(u * 90)) -
  smooth(0.42, 0.52, u) * (1 - smooth(0.72, 0.84, u)) * (0.95 + 0.05 * Math.sin(u * 70));

export const graphPoint = (u: number, amp = 1) => ({
  x: GRAPH.x0 + u * (GRAPH.x1 - GRAPH.x0),
  y: GRAPH.y - mood(u) * GRAPH.amp * amp,
});
export const PEAK_U = 0.3;
export const TROUGH_U = 0.62;

/** The mood curve drawn up to `p`, with axes; `amp` flattens it (stability). */
export const MoodGraph = ({ p = 1, amp = 1, axes = 1, color = INK }: { p?: number; amp?: number; axes?: number; color?: string }) => {
  const pts: string[] = [];
  for (let u = 0; u <= p + 1e-6; u += 0.005) {
    const q = graphPoint(u, amp);
    pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  }
  return (
    <g>
      <Ink d={`M${GRAPH.x0 - 40} ${GRAPH.y - 470} V${GRAPH.y + 470} M${GRAPH.x0 - 40} ${GRAPH.y} H${GRAPH.x1 + 30}`} p={axes} width={6} />
      <Ink d={`M${GRAPH.x0 - 40} ${GRAPH.y + 470} H${GRAPH.x1 + 30}`} p={axes} width={4} color={GREY} />
      {axes >= 1 &&
        new Array(9).fill(0).map((_, i) => {
          const x = GRAPH.x0 + (i / 8) * (GRAPH.x1 - GRAPH.x0);
          return <line key={i} x1={x} y1={GRAPH.y + 455} x2={x} y2={GRAPH.y + 485} stroke={GREY} strokeWidth={4} strokeLinecap="round" />;
        })}
      {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

// ---------- Icons (centred on 0,0) ----------

export const SunIcon = ({ p = 1, color = LIGHT }: { p?: number; color?: string }) => (
  <Ink d={`${circle(0, 0, 30)} M0 -48 v-16 M0 48 v16 M-48 0 h-16 M48 0 h16 M-34 -34 l-11 -11 M34 34 l11 11 M34 -34 l11 -11 M-34 34 l-11 11`} p={p} color={color} width={7} />
);

export const RainCloud = ({ p = 1, t = 0, dark = true }: { p?: number; t?: number; dark?: boolean }) => (
  <g>
    <Ink d="M-120 30 q-50 0 -46 -46 q4 -44 54 -42 q14 -56 82 -50 q56 -40 108 12 q60 -6 70 52 q44 20 20 60 z" p={p} fill={dark ? "#3a3a3a" : PAPER} width={7} />
    {p >= 1 &&
      [-80, -30, 20, 70].map((x, i) => {
        const c = ((t * 2.2 + i * 0.27) % 1);
        return <line key={x} x1={x - 6 * c} y1={50 + c * 120} x2={x - 6 * c - 8} y2={80 + c * 120} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={1 - c} />;
      })}
  </g>
);

export const Rocket = () => <Ink d="M0 -70 q40 40 26 110 h-52 q-14 -70 26 -110 z M-26 30 l-24 30 l26 -6 M26 30 l24 30 l-26 -6 M0 -20 a12 12 0 1 1 -0.1 0 M-12 54 q12 30 24 0" width={6} fill={PAPER} />;
export const Bulb = () => <Ink d="M0 -70 a52 52 0 0 1 30 94 v22 h-60 v-22 a52 52 0 0 1 30 -94 z M-24 62 h48 M-18 78 h36 M-80 -40 l-20 -12 M80 -40 l20 -12 M0 -96 v-20" width={6} fill={LIGHT} />;
export const Card = () => <Ink d="M-80 -50 h160 v100 h-160 z M-80 -24 h160 M-60 24 h40" width={6} fill={PAPER} />;

export const PillBottle = ({ variant = 0 }: { variant?: number }) => (
  <g>
    <Ink d="M-70 -110 h140 v40 h-140 z M-80 -70 h160 v190 q0 20 -20 20 h-120 q-20 0 -20 -20 z" width={8} fill={PAPER} />
    {variant === 0 ? (
      <Ink d="M-40 20 a22 22 0 1 1 -0.1 0 M30 20 a22 22 0 1 1 -0.1 0 M-5 80 a22 22 0 1 1 -0.1 0" width={6} />
    ) : (
      <Ink d="M-50 10 h50 a20 20 0 0 1 0 40 h-50 a20 20 0 0 1 0 -40 z M-25 10 v40 M5 70 h50 a20 20 0 0 1 0 40 h-50 a20 20 0 0 1 0 -40 z M30 70 v40" width={6} />
    )}
  </g>
);

export const Capsule = () => <Ink d="M-70 -30 h70 a30 30 0 0 1 0 60 h-70 a30 30 0 0 1 0 -60 z M0 -30 v60" width={8} fill={PAPER} />;

export const MoonClock = () => (
  <g>
    <Ink d="M-40 -60 a60 60 0 1 0 40 100 a48 48 0 1 1 -40 -100 z" width={7} fill={PAPER} />
    <Ink d={`${circle(60, 20, 42)} M60 20 v-26 M60 20 l18 10`} width={7} fill={PAPER} />
  </g>
);

export const Talk = () => (
  <g>
    <Ink d="M-100 -60 h110 q20 0 20 20 v50 q0 20 -20 20 h-70 l-30 26 v-26 h-10 q-20 0 -20 -20 v-50 q0 -20 20 -20 z" width={7} fill={PAPER} />
    <Ink d="M20 -10 h100 q20 0 20 20 v44 q0 20 -20 20 h-6 v24 l-28 -24 h-66 q-20 0 -20 -20 v-44 q0 -20 20 -20 z" width={7} fill={PAPER} />
  </g>
);

export const Stamp = ({ text }: { text: string }) => (
  <g>
    <rect x={-300} y={-120} width={600} height={240} rx={24} fill="none" stroke={ACCENT} strokeWidth={18} />
    <text y={70} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={210} fill={ACCENT}>
      {text}
    </text>
  </g>
);

export const BigX = ({ p }: { p: number }) => <Ink d="M-260 -260 L260 260 M260 -260 L-260 260" p={p} color={ACCENT} width={26} />;

export const Bed = () => <Ink d="M-330 120 V-120 M-330 60 H330 V120 M330 0 V60 M-300 60 q-10 -60 60 -60 h80 q60 0 50 60" width={8} />;

export { React };
