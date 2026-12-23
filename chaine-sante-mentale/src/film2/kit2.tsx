// Dynamic toolkit for v2: camera, pops, impact flashes, and ink that stays readable when zoomed.
import React, { createContext, useContext } from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HAND, INK, PAPER } from "../film/kit";

export { ACCENT, GREY, HAND, INK, LIGHT, PAPER, Paper, lerp, prog, useT, circle } from "../film/kit";

const ZoomCtx = createContext(1);

/** Camera: shows world point (cx, cy) at screen centre with zoom z, plus optional shake (px). */
export const Cam = ({ cx, cy, z = 1, shake = 0, children }: { cx?: number; cy?: number; z?: number; shake?: number; children: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  cx = cx ?? W / 2;
  cy = cy ?? H / 2;
  const k = Math.floor(frame / 2);
  const sx = shake ? (random(`sx${k}`) * 2 - 1) * shake : 0;
  const sy = shake ? (random(`sy${k}`) * 2 - 1) * shake : 0;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${W / 2 - cx * z + sx} ${H / 2 - cy * z + sy}) scale(${z})`}>
        <ZoomCtx.Provider value={z}>{children}</ZoomCtx.Provider>
      </g>
    </svg>
  );
};

/** Screen-space SVG layer (titles, flashes). */
export const Screen = ({ children }: { children: React.ReactNode }) => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
      {children}
    </svg>
  );
};

/** Self-drawing ink. On screen the stroke is `width × √zoom`, so close-ups get bolder but not huge. */
export const Ink = ({ d, p = 1, color = INK, width = 7, fill = "none", opacity = 1 }: { d: string; p?: number; color?: string; width?: number; fill?: string; opacity?: number }) => {
  const z = useContext(ZoomCtx);
  if (p <= 0.001) return null;
  return (
    <path
      d={d}
      pathLength={1}
      fill={p >= 0.98 ? fill : "none"}
      stroke={color}
      strokeWidth={width / Math.sqrt(z)}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      strokeDashoffset={1 - p}
      opacity={opacity}
    />
  );
};

/** Springy pop 0 → 1 (with overshoot) starting at `at` seconds. */
export const usePop = (at: number, damping = 10) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(at * fps), fps, config: { damping, stiffness: 180 } });
};

/** Quick draw: 0 → 1 in `dur` seconds (default 0.3 s, ease-out). */
export const draw = (t: number, at: number, dur = 0.3) =>
  interpolate(t, [at, at + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

/** Ease-in-out tween between camera keys. */
export const tween = (t: number, times: number[], values: number[]) =>
  interpolate(t, times, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

/** Big handwritten title in screen space with a pop-in and a paper halo. */
export const Title = ({ text, t, at, until = 999, y = 170, size = 110, color = INK, rotate = -2, pop: forced }: { text: string; t: number; at: number; until?: number; y?: number; size?: number; color?: string; rotate?: number; pop?: number }) => {
  const sprung = usePop(at, 9);
  const pop = forced ?? sprung;
  const { width } = useVideoConfig();
  const X = width / 2;
  if (t < at || t > until) return null;
  const out = interpolate(t, [until - 0.25, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const common = { x: X, y, fontFamily: HAND, fontWeight: 700, fontSize: size, textAnchor: "middle" as const };
  return (
    <g transform={`translate(${X} ${y}) rotate(${rotate}) scale(${pop}) translate(${-X} ${-y})`} opacity={out}>
      <text {...common} fill="none" stroke={PAPER} strokeWidth={size * 0.24} strokeLinejoin="round">
        {text}
      </text>
      <text {...common} fill={color}>
        {text}
      </text>
    </g>
  );
};

/** White flash on impacts (fades in 0.25 s). */
export const Flash = ({ t, at, strength = 0.85 }: { t: number; at: number; strength?: number }) => {
  const { width, height } = useVideoConfig();
  const o = interpolate(t, [at, at + 0.04, at + 0.25], [0, strength, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return <rect x={0} y={0} width={width} height={height} fill="#FFFFFF" opacity={o} />;
};

/** Radiating impact lines around (x, y). */
export const Impact = ({ x, y, r, t, at, color = INK }: { x: number; y: number; r: number; t: number; at: number; color?: string }) => {
  const p = interpolate(t, [at, at + 0.15, at + 0.5], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p <= 0) return null;
  return (
    <>
      {new Array(10).fill(0).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r1 = r * (1 + 0.15 * p);
        const r2 = r * (1 + 0.5 * p);
        return <Ink key={i} d={`M${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}`} color={color} width={8} opacity={p} />;
      })}
    </>
  );
};
