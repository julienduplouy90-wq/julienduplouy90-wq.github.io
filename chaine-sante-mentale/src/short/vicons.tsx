// Icônes et plans communs des Shorts « sous-sujets » (voix off + motion).
import React from "react";
import { ACCENT, Cam, circle, GREY, HAND, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Burst, KTitle, ShotIn } from "./fx";
import { Box3114, Mark } from "./voshort";

export const CX = 540;

/** Sound waves (right side by default), wobbling. */
export const Waves = ({ p = 1, t = 0, color = INK, side = 1 }: { p?: number; t?: number; color?: string; side?: number }) => {
  const w = 1 + 0.08 * Math.sin(t * 18);
  return (
    <g transform={`scale(${side * w} 1)`}>
      <Ink d="M40 -40 q30 40 0 80 M80 -75 q55 75 0 150 M120 -110 q80 110 0 220" p={p} width={8} color={color} />
    </g>
  );
};

/** Speech bubble with a short handwritten line. tail: -1 left, 1 right, 0 centre. */
export const Bubble = ({ text, w = 420, color = INK, tail = -1, size = 66 }: { text: string; w?: number; color?: string; tail?: number; size?: number }) => (
  <g>
    <Ink d={`M${-w / 2} -70 h${w} q22 0 22 22 v96 q0 22 -22 22 h${-w / 2 + 60 * tail} l${-30 * tail} 40 v-40 h${-w / 2 - 60 * tail + 30 * tail} q-22 0 -22 -22 v-96 q0 -22 22 -22 z`} width={7} fill={PAPER} color={color} />
    <text y={22} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color}>{text}</text>
  </g>
);

export const Moon = () => <Ink d="M10 -80 a80 80 0 1 0 60 130 a64 64 0 1 1 -60 -130 z" width={8} fill={PAPER} />;
export const Check = ({ p }: { p: number }) => (
  <g>
    <Ink d="M-40 -40 h80 v80 h-80 z" width={7} fill={PAPER} />
    <Ink d="M-26 0 l20 22 l40 -52" p={p} color={ACCENT} width={11} />
  </g>
);
export const Cross = ({ p = 1, size = 260 }: { p?: number; size?: number }) => (
  <Ink d={`M${-size} ${-size * 0.6} L${size} ${size * 0.6} M${size} ${-size * 0.6} L${-size} ${size * 0.6}`} p={p} color={ACCENT} width={18} />
);
export const Tv = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <Ink d="M-200 -130 h400 v250 h-400 z M-60 -200 l60 70 l60 -70 M-120 150 h240" width={9} fill={PAPER} />
    {children}
  </g>
);
export const CamIcon = () => <Ink d="M-90 -40 h140 v80 h-140 z M50 -20 l60 -30 v100 l-60 -30 M-60 40 v60 h-40" width={8} fill={PAPER} />;
export const Leaf = ({ color = INK }: { color?: string }) => (
  <Ink
    d="M0 110 V-10 M0 -10 q-20 -80 0 -150 q20 70 0 150 M0 -10 q-80 -40 -120 -110 q80 20 120 110 M0 -10 q80 -40 120 -110 q-80 20 -120 110 M0 0 q-90 0 -150 -40 q90 -20 150 40 M0 0 q90 0 150 -40 q-90 -20 -150 40"
    width={7}
    color={color}
  />
);
export const Joint = () => (
  <g>
    <Ink d="M-150 -18 h280 l20 18 l-20 18 h-280 z M-110 -18 v36" width={7} fill={PAPER} />
    <Ink d="M150 -30 q20 -40 0 -70 q-20 -30 0 -70" width={5} color={GREY} />
  </g>
);
export const Brain = ({ color = INK }: { color?: string }) => (
  <Ink
    d="M0 -110 q-60 -30 -100 10 q-60 0 -60 60 q-40 40 0 90 q10 60 80 50 q40 30 80 0 q70 10 80 -50 q40 -50 0 -90 q0 -60 -60 -60 q-40 -40 -100 -10 z M0 -110 v220 M-90 -40 q30 10 40 40 M90 -40 q-30 10 -40 40"
    width={8}
    color={color}
    fill={PAPER}
  />
);
export const Door = ({ open = 0 }: { open?: number }) => (
  <g>
    <Ink d="M-100 -180 h200 v360 h-200 z" width={8} fill={PAPER} />
    <Ink d={`M-100 -180 L${-100 + 200 * (1 - open * 0.5)} ${-180 + open * 30} V${180 - open * 30} L-100 180 z`} width={8} fill={open > 0 ? "#efe6d6" : PAPER} />
    <Ink d={circle(-100 + 200 * (1 - open * 0.5) - 30, 0, 10)} width={6} />
  </g>
);
export const Doctor = () => (
  <g>
    <Head eyes="open" brows="relaxed" mouth="smile" alive={false} />
    <Ink d="M-30 -150 h60 M0 -180 v60" width={12} color={ACCENT} />
  </g>
);
export const Cup = () => <Ink d="M-60 -50 h120 v70 q0 50 -60 50 q-60 0 -60 -50 z M60 -30 q40 0 40 30 q0 30 -40 30 M-30 -90 q10 -20 0 -40 M10 -90 q10 -20 0 -40" width={7} fill={PAPER} />;
export const Envelope = () => <Ink d="M-110 -70 h220 v140 h-220 z M-110 -70 l110 80 l110 -80" width={7} fill={PAPER} />;
export const Shoe = () => <Ink d="M-90 -40 v60 h170 q20 0 20 -20 q0 -20 -40 -24 l-50 -16 v-20 z" width={7} fill={PAPER} />;
export const Box = ({ w = 220, h = 120 }: { w?: number; h?: number }) => <Ink d={`M${-w / 2} ${-h / 2} h${w} v${h} h${-w} z M${-w / 2} ${-h / 6} h${w}`} width={7} fill={PAPER} />;
export const ChartDown = ({ p = 1 }: { p?: number }) => (
  <g>
    <Ink d="M-160 110 V-110 M-160 110 H170" width={8} />
    <Ink d="M-130 -70 l60 20 l50 60 l60 -10 l70 90" p={p} width={9} color={ACCENT} />
  </g>
);

/** Last shot: big head + "?" while the question plays, then the end card with 3114. */
export const EndShot = ({ duration, start, tq, mouth = "o", seed = "end" }: { duration: number; start: number; tq: number; mouth?: "o" | "smile"; seed?: string }) => {
  const t = useT();
  const voEnd = duration - start;
  const q = usePop(tq, 7);
  const end = t >= voEnd + 0.1;
  const box = usePop(voEnd + 0.4, 9);
  return (
    <>
      {!end && (
        <>
          <Cam z={tween(t, [0, voEnd], [1.12, 1])}>
            <G x={CX} y={820} s={2.6}><Head eyes="open" brows="relaxed" mouth={mouth} /></G>
            {q > 0 && <G x={CX + 330} y={520} s={q} r={14 + Math.sin(t * 9) * 6}><Mark text="?" size={300} /></G>}
            <Burst x={CX + 330} y={520} t={t} at={tq} r={180} color={ACCENT} n={10} seed={seed} />
          </Cam>
          <Screen>
            <KTitle text="Et toi ?" t={t} at={0.05} y={330} size={140} highlight="toi" />
          </Screen>
        </>
      )}
      {end && (
        <ShotIn kind="punch" at={voEnd + 0.1}>
          <Cam>
            <G x={CX} y={680} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
            <G x={CX} y={1090} s={box}><Box3114 /></G>
          </Cam>
          <Screen>
            <KTitle text={"Parles-en\nà un médecin."} t={t} at={voEnd + 0.1} y={330} size={115} highlight="médecin" rotate={0} />
            <KTitle text="Info, pas un diagnostic." t={t} at={voEnd + 0.6} y={1400} size={56} rotate={0} color={GREY} />
          </Screen>
        </ShotIn>
      )}
      <Sfx at={tq} file="pop2.wav" volume={0.5} />
      <Sfx at={voEnd + 0.35} file="ding3.wav" volume={0.45} />
    </>
  );
};

/** A row of items popping in on given times (icon + label), the common "list" shot body. */
export const PopRow = ({ items, y = 720, labelY = 180, scale = 1 }: {
  items: { at: number; x: number; label?: string; I: React.FC; color?: string }[]; y?: number; labelY?: number; scale?: number;
}) => {
  const t = useT();
  return (
    <>
      {items.map((it, i) => (
        <PopItem key={i} t={t} {...it} y={y} labelY={labelY} scale={scale} />
      ))}
    </>
  );
};
const PopItem = ({ t, at, x, y, label, I, color = INK, labelY, scale }: { t: number; at: number; x: number; y: number; label?: string; I: React.FC; color?: string; labelY: number; scale: number }) => {
  const p = usePop(at, 9);
  if (t < at) return null;
  return (
    <G x={x} y={y} s={p * scale}>
      <I />
      {label && (
        <text y={labelY} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={56} fill={color} stroke={PAPER} strokeWidth={11} paintOrder="stroke">
          {label}
        </text>
      )}
    </G>
  );
};
