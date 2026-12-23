// Plume and the visual symbols of the film. Everything is drawn in local units around (0, 0).
import React from "react";
import { random, useCurrentFrame } from "remotion";
import { ACCENT, HAND, INK, Ink, LIGHT, PAPER, circle } from "./kit2";

export type Eyes = "closed" | "open" | "wide";
export type Brows = "none" | "worried" | "relaxed";
export type Mouth = "none" | "smile" | "wavy" | "o" | "yawn" | "flat";

/** Plume's head, radius 100. `look` moves the pupils; `p` draws it in. */
export const Head = ({ eyes: eyesIn = "open", brows = "none", mouth: mouthIn = "flat", look = [0, 0], blush = 0, sweat = 0, p = 1, alive = true }: {
  eyes?: Eyes; brows?: Brows; mouth?: Mouth; look?: [number, number]; blush?: number; sweat?: number; p?: number; alive?: boolean;
}) => {
  const [lx, ly] = look;
  const f = p >= 1;
  const frame = useCurrentFrame();
  // Toujours une bouche (règle de la chaîne) ; « none » devient une bouche neutre.
  const mouth: Mouth = mouthIn === "none" ? "flat" : mouthIn;
  // Vivant : clignement ~toutes les 2,6 s (3 images) et respiration légère.
  const blink = alive && eyesIn !== "closed" && (frame + 31) % 78 < 3;
  const eyes: Eyes = blink ? "closed" : eyesIn;
  const breath = alive ? 1 + 0.018 * Math.sin(frame / 9) : 1;
  return (
    <g transform={`scale(${2 - breath} ${breath})`}>
      <Ink d={circle(0, 0, 100)} p={p} fill={PAPER} width={8} />
      {f && (
        <>
          {[-36, 36].map((x) =>
            eyes === "closed" ? (
              <Ink key={x} d={`M${x - 16} -6 q16 14 32 0`} width={7} />
            ) : eyes === "open" ? (
              <circle key={x} cx={x + lx} cy={-10 + ly} r={13} fill={INK} />
            ) : (
              <g key={x}>
                <Ink d={circle(x, -12, 28)} width={6} fill="#FFFFFF" />
                <circle cx={x + lx * 1.4} cy={-12 + ly * 1.4} r={11} fill={INK} />
              </g>
            ),
          )}
          {brows === "worried" && <Ink d="M-64 -50 L-16 -66 M16 -66 L64 -50" width={7} />}
          {brows === "relaxed" && <Ink d="M-60 -52 q24 -12 44 0 M16 -52 q24 -12 44 0" width={6} />}
          {mouth === "smile" && <Ink d="M-24 38 q24 20 48 0" width={7} />}
          {mouth === "flat" && <Ink d="M-20 44 h40" width={7} />}
          {mouth === "wavy" && <Ink d="M-34 46 l11 -8 l11 8 l11 -8 l11 8 l11 -8" width={6} />}
          {mouth === "o" && <Ink d={circle(0, 46, 13)} width={6} />}
          {mouth === "yawn" && <Ink d="M-30 40 a30 38 0 1 0 60 0 a30 38 0 1 0 -60 0" width={7} fill={INK} />}
          {blush > 0 &&
            [-62, 50].map((x) => <Ink key={x} d={`M${x} 18 l12 -14 M${x + 10} 22 l12 -14 M${x + 20} 26 l12 -14`} color={ACCENT} width={5} opacity={blush} />)}
          {sweat > 0 && <Ink d="M96 -50 q-18 26 0 34 q18 -8 0 -34 z" width={5} fill={PAPER} opacity={sweat} />}
        </>
      )}
    </g>
  );
};

/** Stick body under a head placed at (0, 0). `walk` is a phase in radians; `sit` folds the legs. */
export const Body = ({ walk = 0, sit = false, armsUp = 0, p = 1 }: { walk?: number; sit?: boolean; armsUp?: number; p?: number }) => {
  const legA = Math.sin(walk) * 28;
  const legs = sit
    ? "M0 330 L130 345 L130 470 M0 330 L105 360 L105 470"
    : `M0 330 L${legA} 480 M0 330 L${-legA} 480`;
  const arms = `M0 180 L${80} ${260 - armsUp * 120} M0 180 L${-80 + Math.sin(walk) * 20} 260`;
  return <Ink d={`M0 100 V330 ${legs} ${arms}`} p={p} width={8} />;
};

// ---------- Room pieces (world units) ----------

export const BED = "M380 940 V600 M380 800 H1420 M1420 720 V940";
export const PILLOW = "M410 740 q-12 -70 70 -70 h110 q70 0 60 70 q-6 24 -60 24 h-120 q-54 0 -60 -24 z";
export const BLANKET = "M640 800 C640 660, 780 620, 940 660 C1100 700, 1260 650, 1410 690 L1420 800";
export const NIGHTSTAND = "M140 940 V760 H330 V940 M140 840 H330 M215 800 h40";
export const WINDOW = "M1500 140 h300 v300 h-300 z M1650 140 v300 M1500 290 h300";

/** Digital alarm clock (box 180 × 100) centred at 0,0. `faceDown` draws it flipped. */
export const Clock = ({ time, red = false, faceDown = false, p = 1 }: { time: string; red?: boolean; faceDown?: boolean; p?: number }) =>
  faceDown ? (
    <Ink d="M-90 50 h180 v-26 h-180 z M-60 24 v-10 M60 24 v-10" p={p} fill={PAPER} />
  ) : (
    <g>
      <Ink d="M-90 -50 h180 a14 14 0 0 1 14 14 v72 a14 14 0 0 1 -14 14 h-180 a14 14 0 0 1 -14 -14 v-72 a14 14 0 0 1 14 -14 z M-60 50 l-10 16 M60 50 l10 16" p={p} fill={PAPER} />
      {p >= 1 && (
        <text x={0} y={30} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={84} fill={red ? ACCENT : INK}>
          {time}
        </text>
      )}
    </g>
  );

export const Moon = ({ p = 1 }: { p?: number }) => <Ink d="M1700 200 a70 70 0 1 0 50 110 a56 56 0 1 1 -50 -110 z" p={p} fill={PAPER} />;

// ---------- Worry symbols (centred on 0,0, about 260 wide) ----------

export const ThoughtBubble = ({ p = 1, color = INK }: { p?: number; color?: string }) => (
  <Ink
    d="M-180 70 q-80 -10 -66 -90 q-8 -80 86 -92 q28 -80 128 -58 q74 -62 148 0 q98 -22 120 66 q82 28 54 106 q28 78 -74 98 q-34 58 -128 40 q-74 46 -146 0 q-92 18 -122 -70 z"
    p={p}
    color={color}
    fill={PAPER}
    width={8}
  />
);

export const Envelope = ({ p = 1, stamp = 0 }: { p?: number; stamp?: number }) => (
  <g>
    <Ink d="M-110 -70 h220 v140 h-220 z M-110 -70 l110 80 l110 -80" p={p} width={8} />
    {stamp > 0 && <Ink d="M-60 -50 L60 60 M60 -50 L-60 60" p={stamp} color={ACCENT} width={14} />}
  </g>
);

/** Memory: photo frame, small Plume saying "?!", three laughing heads. */
export const Memory = ({ p = 1, laugh = 0 }: { p?: number; laugh?: number }) => (
  <g>
    <Ink d="M-150 -100 h300 v200 h-300 z M-150 -70 h300" p={p} width={6} />
    <Ink d={`${circle(-90, -10, 26)} M-90 16 v50`} p={p} width={5} />
    {p >= 1 && (
      <text x={-50} y={-30} fontFamily={HAND} fontWeight={700} fontSize={44} fill={ACCENT}>
        ?!
      </text>
    )}
    {[20, 70, 120].map((x, i) => (
      <g key={x} transform={`translate(${x} ${30 + Math.sin(laugh * 12 + i) * 6 * laugh})`}>
        <Ink d={circle(0, 0, 20)} p={p} width={5} />
        {laugh > 0 && <Ink d="M-10 4 q10 12 20 0 z" width={4} fill={INK} />}
      </g>
    ))}
    {laugh > 0 && (
      <text x={70} y={-20} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={34} fill={INK} opacity={laugh}>
        ha ha ha
      </text>
    )}
  </g>
);

export const Calendar = ({ p = 1, marks = 0 }: { p?: number; marks?: number }) => (
  <g>
    <Ink d="M-120 -90 h240 v190 h-240 z M-120 -50 h240 M-70 -110 v36 M70 -110 v36 M-120 0 h240 M-120 50 h240 M-60 -50 v150 M0 -50 v150 M60 -50 v150" p={p} width={6} />
    {[[-90, -25], [-30, 25], [30, -25], [90, 75], [-90, 75], [30, 75]].map(([x, y], i) =>
      i < marks ? <Ink key={i} d={`M${x - 14} ${y - 14} l28 28 M${x + 14} ${y - 14} l-28 28`} color={ACCENT} width={7} /> : null,
    )}
  </g>
);

/** Sleep battery (≈ 300 × 150): 4 bars, `level` 0–4 (fractional allowed), red when low, yellow when charging. */
export const Battery = ({ level, charging = false, p = 1 }: { level: number; charging?: boolean; p?: number }) => {
  const color = charging ? LIGHT : level <= 1.5 ? ACCENT : INK;
  return (
    <g>
      <Ink d="M-150 -75 h280 v150 h-280 z M130 -30 h24 v60 h-24" p={p} width={9} />
      {p >= 1 &&
        [0, 1, 2, 3].map((i) => {
          const fill = Math.max(0, Math.min(1, level - i));
          return fill > 0 ? <rect key={i} x={-130 + i * 66} y={-55} width={54 * fill} height={110} rx={6} fill={color} /> : null;
        })}
    </g>
  );
};

export const HEART = "M0 60 C-120 -20 -80 -120 0 -60 C80 -120 120 -20 0 60 z";

/** Scribble tangle of radius ~R; `p` draws (or, decreasing, unravels) it. Deterministic. */
export const tanglePath = (R: number, loops = 34) => {
  let d = "M0 0";
  let a = 0;
  for (let i = 0; i < loops; i++) {
    a += 0.9 + random(`ta${i}`) * 1.6;
    const r = R * (0.25 + 0.75 * random(`tr${i}`));
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r * 0.8;
    const cx = Math.cos(a - 0.7) * r * 1.25;
    const cy = Math.sin(a - 0.7) * r;
    d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
};
export const TANGLE = tanglePath(200);

export const Tangle = ({ p = 1, color = ACCENT, width = 7 }: { p?: number; color?: string; width?: number }) => <Ink d={TANGLE} p={p} color={color} width={width} />;

/** ECG trace across `w` px at speed set by `bpm`; `calm` (0–1) turns it into a wave. */
export const Ecg = ({ x, y, w, t, bpm, calm = 0, color = ACCENT, height = 60 }: { x: number; y: number; w: number; t: number; bpm: number; calm?: number; color?: string; height?: number }) => {
  const period = (60 / bpm) * 220;
  const scroll = t * 380;
  const pts: string[] = [];
  for (let i = 0; i <= w; i += 5) {
    const u = (((i + scroll) % period) + period) % period;
    let s = 0;
    if (u > 20 && u < 34) s = -((u - 20) / 14);
    else if (u >= 34 && u < 48) s = -1 + ((u - 34) / 14) * 2.4;
    else if (u >= 48 && u < 62) s = 1.4 - ((u - 48) / 14) * 1.4;
    const wave = Math.sin((i + scroll * 0.3) / 50) * 0.25;
    pts.push(`${x + i},${y + (s * (1 - calm) + wave * calm) * height}`);
  }
  return <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
};

export const Zz = ({ t, x, y, size = 60 }: { t: number; x: number; y: number; size?: number }) => (
  <>
    {[0, 1, 2].map((i) => {
      const c = (t / 1.6 + i / 3) % 1;
      return (
        <text key={i} x={x + c * size * 1.4} y={y - c * size * 2.4} fontFamily={HAND} fontWeight={700} fontSize={size * (0.6 + c)} fill={INK} opacity={(1 - c) * Math.min(1, c * 6)}>
          Z
        </text>
      );
    })}
  </>
);

export const Sun = ({ p = 1 }: { p?: number }) => (
  <Ink d={`${circle(0, 0, 22)} M0 -36 v-12 M0 36 v12 M-36 0 h-12 M36 0 h12 M-26 -26 l-8 -8 M26 26 l8 8 M26 -26 l8 -8 M-26 26 l-8 8`} p={p} color={LIGHT} width={6} />
);

export const Lamp = ({ on }: { on: number }) => (
  <g>
    <circle cx={0} cy={-260} r={360} fill="url(#halo2)" opacity={on} />
    <Ink d="M-50 120 h100 M0 120 V-230 M-80 -230 h160 l-34 -90 h-92 z" fill={on > 0.5 ? LIGHT : PAPER} />
  </g>
);

export const HaloDefs = () => (
  <defs>
    <radialGradient id="halo2">
      <stop offset="0%" stopColor={LIGHT} stopOpacity={0.6} />
      <stop offset="100%" stopColor={LIGHT} stopOpacity={0} />
    </radialGradient>
  </defs>
);

export const Armchair = ({ p = 1 }: { p?: number }) => <Ink d="M-230 -120 V160 H230 V-120 M-230 20 H230 M-230 -120 q-10 -70 70 -70 h320 q80 0 70 70 M-205 160 v50 M205 160 v50" p={p} />;

export const G = ({ x = 0, y = 0, s = 1, r = 0, o = 1, children }: { x?: number; y?: number; s?: number; r?: number; o?: number; children: React.ReactNode }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    {children}
  </g>
);
