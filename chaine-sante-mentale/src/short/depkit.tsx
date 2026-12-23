// Icônes et plan de fin des Shorts « dépression » v3 (mise en page plein écran, couche premium.tsx).
import React from "react";
import { ACCENT, Cam, circle, GREY, HAND, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Burst, KTitle, ShotIn } from "./fx";
import { Box3114, Mark } from "./voshort";
import { CX, PTitle, Spot } from "./premium";

export const Tear = ({ color = ACCENT }: { color?: string }) => <Ink d="M0 -40 q34 50 0 70 q-34 -20 0 -70 z" width={6} color={color} fill={color} />;
export const Bottle = () => <Ink d="M-30 -130 h60 v40 q40 20 40 70 v150 h-140 v-150 q0 -50 40 -70 z M-30 -110 h60" width={8} fill={PAPER} />;
export const Lock = ({ open = 0 }: { open?: number }) => (
  <g>
    <Ink d={`M-70 ${-60 - open * 40} v-50 a70 70 0 0 1 140 0 v${50 + open * 40}`} width={14} />
    <Ink d="M-110 -60 h220 v170 h-220 z" width={10} fill={PAPER} />
    <Ink d={`${circle(0, 10, 18)} M0 28 v40`} width={9} />
  </g>
);
export const Scale = ({ tilt = 0 }: { tilt?: number }) => (
  <g>
    <Ink d="M0 -160 V140 M-90 140 h180" width={9} />
    <g transform={`rotate(${tilt} 0 -150)`}>
      <Ink d="M-220 -150 H220" width={9} />
      <Ink d="M-220 -150 l-60 120 h120 z M220 -150 l-60 120 h120 z" width={7} fill={PAPER} />
    </g>
  </g>
);
export const Gauge = ({ v, labels }: { v: number; labels?: [string, string, string] }) => {
  const a = Math.PI * (1 - v);
  return (
    <g>
      <Ink d="M-220 0 a220 220 0 0 1 440 0" width={11} />
      <Ink d="M110 -190 a220 220 0 0 1 110 190" width={18} color={ACCENT} />
      <Ink d={`M0 0 L${Math.cos(a) * 185} ${-Math.sin(a) * 185}`} width={11} />
      <circle r={18} fill={INK} />
      {labels &&
        labels.map((l, i) => (
          <text key={l} x={[-240, 0, 240][i]} y={i === 1 ? -250 : 60} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={50} fill={i === 2 ? ACCENT : INK}>{l}</text>
        ))}
    </g>
  );
};
export const Baby = () => (
  <g>
    <Ink d={`${circle(0, 0, 56)} M-20 -4 h1 M20 -4 h1 M-14 20 q14 12 28 0 M-6 -56 q10 -20 20 -6`} width={7} fill={PAPER} />
    <Ink d="M-70 60 q70 -40 140 0 v70 h-140 z" width={7} fill={PAPER} />
  </g>
);
export const Crib = () => <Ink d="M-200 -40 V140 M200 -40 V140 M-200 100 H200 M-200 0 H200 M-140 0 v100 M-80 0 v100 M-20 0 v100 M40 0 v100 M100 0 v100 M160 0 v100" width={7} />;
export const Steam = ({ t }: { t: number }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const u = (t * 1.4 + i / 3) % 1;
      return <Ink key={i} d={`M${-60 + i * 60} ${-30 - u * 120} q20 -20 0 -40 q-20 -20 0 -40`} width={7} color={GREY} opacity={1 - u} />;
    })}
  </g>
);
export const Bolt = ({ color = ACCENT }: { color?: string }) => <Ink d="M10 -70 L-30 10 h30 l-20 60 l50 -80 h-30 z" width={6} color={color} fill={color} />;
export const Note = () => <Ink d="M-20 40 a22 16 0 1 1 0.1 0 M2 40 V-50 l50 -16 v20 l-50 16" width={7} />;
export const Pill = () => <Ink d="M-60 -24 h60 a24 24 0 0 1 0 48 h-60 a24 24 0 0 1 0 -48 z M0 -24 v48" width={7} fill={PAPER} />;
export const Zip = () => <Ink d="M-40 0 H40 M-30 -8 v16 M-15 -8 v16 M0 -8 v16 M15 -8 v16 M30 -8 v16" width={5} />;
export const Shield = () => <Ink d="M0 -110 l100 36 q0 120 -100 180 q-100 -60 -100 -180 z M-40 0 l30 30 l60 -70" width={9} fill={PAPER} />;

/** Neuron node + its branches. */
export const Neuron = ({ r = 26, color = INK }: { r?: number; color?: string }) => (
  <g>
    <Ink d={circle(0, 0, r)} width={7} color={color} fill={PAPER} />
    <Ink d={`M${r} 0 l24 -10 M${-r} 0 l-24 10 M0 ${r} l8 22 M0 ${-r} l-8 -22`} width={5} color={color} />
  </g>
);

/** Labelled row (icon left, text right) — vertical lists that use the full stage height. */
export const Row = ({ t, at, y, label, I, check = true, color = INK }: { t: number; at: number; y: number; label: string; I: React.FC; check?: boolean; color?: string }) => {
  const p = usePop(at, 9);
  if (t < at) return null;
  return (
    <G y={y} s={1}>
      <G x={200} s={p}>
        <I />
      </G>
      <text x={330} y={24} fontFamily={HAND} fontWeight={700} fontSize={78} fill={color} stroke={PAPER} strokeWidth={14} paintOrder="stroke" opacity={Math.min(1, p)}>{label}</text>
      {check && <Ink d="M860 0 l22 26 l46 -60" p={Math.max(0, Math.min(1, (t - at - 0.15) / 0.2))} color={ACCENT} width={12} />}
    </G>
  );
};

/** Final shot: question with big head, then end card (3114). Full-stage layout. */
export const EndShotP = ({ duration, start, tq, seed = "e" }: { duration: number; start: number; tq: number; seed?: string }) => {
  const t = useT();
  const voEnd = duration - start;
  const q = usePop(tq, 7);
  const end = t >= voEnd + 0.1;
  const box = usePop(voEnd + 0.4, 9);
  const head = usePop(voEnd + 0.15, 10);
  return (
    <>
      {!end && (
        <>
          <Cam z={tween(t, [0, voEnd], [1.14, 1])}>
            <Spot y={960} r={560} shadowY={1300} />
            <G x={CX} y={960} s={3}><Head eyes="open" brows="relaxed" mouth="o" /></G>
            {q > 0 && <G x={CX + 330} y={560} s={q} r={14 + Math.sin(t * 9) * 6}><Mark text="?" size={320} /></G>}
            <Burst x={CX + 330} y={560} t={t} at={tq} r={190} color={ACCENT} n={10} seed={seed} />
          </Cam>
          <Screen>
            <PTitle text="Et toi ?" t={t} size={150} highlight="toi" />
          </Screen>
        </>
      )}
      {end && (
        <ShotIn kind="punch" at={voEnd + 0.1} sfx={false}>
          <Cam>
            <Spot y={760} r={460} />
            <G x={CX} y={760} s={1.8 * head}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
            <G x={CX} y={1180} s={box * 1.1}><Box3114 /></G>
          </Cam>
          <Screen>
            <KTitle text={"Parles-en\nà un médecin."} t={t} at={voEnd + 0.1} y={330} size={120} highlight="médecin" rotate={0} />
            <KTitle text="Info, pas un diagnostic." t={t} at={voEnd + 0.6} y={1420} size={60} rotate={0} color={GREY} />
          </Screen>
        </ShotIn>
      )}
      <Sfx at={tq} file="pop2.wav" volume={0.5} />
      <Sfx at={voEnd + 0.1} file="swish.wav" volume={0.35} />
      <Sfx at={voEnd + 0.35} file="ding3.wav" volume={0.45} />
    </>
  );
};

// ---------- Bipolar helpers (wave of mood) ----------
/** Polyline path of a mood wave from x0 to x1 around y. amp(u) gives the amplitude at u ∈ [0,1];
 *  sign = 1 goes UP first (excitation), -1 goes DOWN first (depression). Drawn up to `p`. */
export const wavePath = (x0: number, x1: number, y: number, amp: (u: number) => number, cycles: number, sign = 1, p = 1, n = 120) => {
  const pts: string[] = [];
  for (let k = 0; k <= Math.round(n * p); k++) {
    const u = k / n;
    pts.push(`${(x0 + (x1 - x0) * u).toFixed(1)} ${(y - sign * amp(u) * Math.sin(u * cycles * Math.PI * 2)).toFixed(1)}`);
  }
  return pts.length > 1 ? `M${pts.join(" L")}` : "M0 0";
};
/** Small person used in "1 in N" grids (no face, so it reads as a crowd). */
export const Dot = ({ color = INK }: { color?: string }) => <Ink d={`${circle(0, -16, 14)} M-20 22 q0 -22 20 -22 q20 0 20 22`} width={5} color={color} fill={color === INK ? PAPER : color} />;

// ---------- More depression icons (series 3) ----------
export const House = () => <Ink d="M-150 120 V-60 L0 -150 L150 -60 V120 z M-50 120 v-80 h100 v80 M-110 -20 h50 v40 h-50 z M60 -20 h50 v40 h-50 z" width={8} fill={PAPER} />;
/** Smiling mask held in front of a face (local coords of a radius-100 head). */
export const Mask = () => <Ink d="M-112 -72 q112 -50 224 0 q22 112 -112 164 q-134 -52 -112 -164 z M-62 -22 q16 -14 32 0 M30 -22 q16 -14 32 0 M-52 30 q52 48 104 0" width={7} fill={PAPER} />;
export const Snowflake = ({ s = 1 }: { s?: number }) => <Ink d={`M0 ${-30 * s} V${30 * s} M${-26 * s} ${-15 * s} L${26 * s} ${15 * s} M${26 * s} ${-15 * s} L${-26 * s} ${15 * s}`} width={5} />;
export const Candy = () => <Ink d={`${circle(0, 0, 40)} M-40 0 l-40 -30 v60 z M40 0 l40 -30 v60 z M-20 -30 l40 60`} width={7} fill={PAPER} />;
export const LightBox = ({ on = 1 }: { on?: number }) => (
  <g>
    {on > 0 && <Ink d="M-200 -80 l-60 -30 M-200 0 h-70 M-200 80 l-60 30 M200 -80 l60 -30 M200 0 h70 M200 80 l60 30" width={8} color="#F2C14E" opacity={on} />}
    <rect x={-170} y={-130} width={340} height={230} rx={20} fill={on > 0 ? "#FBEFC8" : PAPER} stroke="#222" strokeWidth={9} />
    <Ink d="M-60 100 l-30 60 h180 l-30 -60" width={8} />
  </g>
);
export const Ear = () => <Ink d="M-30 -60 q60 -40 80 20 q10 40 -30 60 q-20 10 -16 40 q4 30 -30 30 M-10 -20 q30 -10 30 20" width={8} />;
