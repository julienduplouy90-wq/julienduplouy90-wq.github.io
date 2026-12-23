// Briques communes des Shorts « viral » : aucun texte dans les dessins (sauf « ? » et « … »).
import React from "react";
import { ACCENT, circle, GREY, Ink, INK, LIGHT, PAPER, tween } from "../film2/kit2";
import { HEART } from "../film2/cast";
import { Bubble } from "./vicons";
import { Mark } from "./voshort";

/** 0 → 1 à partir de `a`, en `d` secondes. */
export const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

export const Heart = ({ color = ACCENT, full = true }: { color?: string; full?: boolean }) => <Ink d={HEART} color={color} fill={full ? color : PAPER} width={8} />;
export const Drop = () => <Ink d="M0 -60 q52 76 0 106 q-52 -30 0 -106 z" width={8} fill={PAPER} />;
export const Sunny = () => <Ink d="M-46 0 a46 46 0 1 0 92 0 a46 46 0 1 0 -92 0 M0 -74 v-30 M0 74 v30 M-74 0 h-30 M74 0 h30 M-52 -52 l-22 -22 M52 52 l22 22 M52 -52 l22 -22 M-52 52 l-22 22" width={8} fill={LIGHT} />;

/** Bulle avec un signe (« ? » ou « … ») bien centré. */
export const Say = ({ text, tail = -1 }: { text: string; tail?: number }) => (
  <g><Bubble text="" w={240} tail={tail} /><g transform={`translate(0 ${text === "…" ? -34 : -4})`}><Mark text={text} size={130} color={INK} /></g></g>
);
/** Bulle qui contient un dessin. */
export const Talks = ({ tail = -1, w = 260, children }: { tail?: number; w?: number; children?: React.ReactNode }) => (
  <g><Bubble text="" w={w} tail={tail} />{children}</g>
);
/** Gribouillis = des mots qu'on ne lit pas. */
export const Scribble = ({ p = 1, n = 2, w = 5 }: { p?: number; n?: number; w?: number }) => (
  <Ink d={Array.from({ length: n }, (_, k) => `M${-w * 20} ${(k - (n - 1) / 2) * 46} q20 -26 40 0${" t40 0".repeat(k === n - 1 && n > 1 ? w - 3 : w - 1)}`).join(" ")} p={p} width={6} />
);
/** Cœur qui se vide : `level` de 1 (plein) à 0. */
export const HeartLevel = ({ level, id }: { level: number; id: string }) => (
  <g>
    <Ink d={HEART} width={8} fill={PAPER} />
    <clipPath id={id}><rect x={-120} y={62 - 150 * level} width={240} height={160} /></clipPath>
    <g clipPath={`url(#${id})`}><Ink d={HEART} color={ACCENT} fill={ACCENT} width={4} /></g>
    <Ink d={HEART} width={8} />
  </g>
);
/** Carte carrée qui met un symptôme en avant. */
export const Frame = ({ children, w = 340, h = 340 }: { children?: React.ReactNode; w?: number; h?: number }) => (
  <g><Ink d={`M${-w / 2 + 24} ${-h / 2} h${w - 48} q24 0 24 24 v${h - 48} q0 24 -24 24 h${-w + 48} q-24 0 -24 -24 v${-h + 48} q0 -24 24 -24 z`} width={8} fill={PAPER} />{children}</g>
);
/** Mémo à enregistrer : une fiche, et le signet qui se remplit (`saved` 0 → 1). */
export const Memo = ({ saved = 0 }: { saved?: number }) => (
  <g>
    <Ink d="M-130 -170 h260 v340 h-260 z M-90 -20 h150 M-90 35 h180 M-90 90 h120" width={8} fill={PAPER} />
    <g transform={`translate(70 ${-190 + 40 * saved})`}><Ink d="M-34 -30 h68 v130 l-34 -32 l-34 32 z" width={8} color={saved > 0.05 ? ACCENT : INK} fill={saved > 0.05 ? ACCENT : PAPER} /></g>
  </g>
);
/** Calendrier sans chiffres : `on` cases cochées, `soft` cases en jaune. */
export const Grid = ({ cols, rows, cell, on = 0, soft = 0, skip = [] }: { cols: number; rows: number; cell: number; on?: number; soft?: number; skip?: number[] }) => {
  const W = cols * cell, H = rows * cell;
  return (
    <g>
      <Ink d={`M${-W / 2} ${-H / 2 - 60} h${W} v${H + 60} h${-W} z`} width={9} fill={PAPER} />
      <Ink d={`M${-W / 2} ${-H / 2} h${W} M${-W / 4} ${-H / 2 - 90} v56 M${W / 4} ${-H / 2 - 90} v56`} width={9} />
      <Ink d={[...Array.from({ length: cols - 1 }, (_, k) => `M${-W / 2 + (k + 1) * cell} ${-H / 2} v${H}`), ...Array.from({ length: rows - 1 }, (_, k) => `M${-W / 2} ${-H / 2 + (k + 1) * cell} h${W}`)].join(" ")} width={5} color={GREY} />
      {Array.from({ length: cols * rows }, (_, k) => {
        if (k >= on || skip.includes(k)) return null;
        const x = -W / 2 + ((k % cols) + 0.5) * cell, y = -H / 2 + (Math.floor(k / cols) + 0.5) * cell;
        return <circle key={k} cx={x} cy={y} r={cell * 0.27} fill={k < soft ? LIGHT : ACCENT} />;
      })}
    </g>
  );
};
export const Plane = () => <Ink d="M-120 10 L120 -70 L20 80 L-10 24 z M120 -70 L-10 24 L-20 90 L20 80" width={8} fill={PAPER} />;
export const Boulder = () => <Ink d="M-150 60 q-40 -90 30 -150 q70 -80 170 -40 q110 30 110 130 q10 110 -90 140 q-170 30 -220 -80 z M-60 -50 l50 -30 M40 40 l60 -10" width={9} fill="#dcd4c4" />;
export const Umbrella = () => (
  <g><Ink d="M0 -30 v170 q0 34 32 34 q28 0 28 -28" width={9} /><Ink d="M-230 0 q20 -190 230 -190 q210 0 230 190 q-57 -40 -115 0 q-57 -40 -115 0 q-57 -40 -115 0 q-57 -40 -115 0 z M0 -190 v-30" width={9} fill={LIGHT} /></g>
);
/** Cerveau symétrique (celui de vicons a le sillon de travers une fois agrandi). */
export const Mind = () => (
  <g>
    <Ink d="M0 -100 C-30 -140 -90 -130 -100 -90 C-150 -80 -160 -20 -130 10 C-150 60 -100 110 -60 95 C-40 120 -10 115 0 95 C10 115 40 120 60 95 C100 110 150 60 130 10 C160 -20 150 -80 100 -90 C90 -130 30 -140 0 -100 z" width={8} fill={PAPER} />
    <Ink d="M0 -96 V92 M-95 -45 q35 -10 50 20 M-100 30 q30 -20 60 10 M95 -45 q-35 -10 -50 20 M100 30 q-30 -20 -60 10" width={7} />
  </g>
);
export const Megaphone = () => <Ink d="M-120 -30 h50 L70 -100 V100 L-70 30 h-50 z M-90 30 l20 80 h36 l-16 -72" width={8} fill={PAPER} />;
export const Bone = () => <Ink d="M-70 -18 h140 a26 26 0 1 1 34 -14 a26 26 0 1 1 0 64 a26 26 0 1 1 -34 -14 h-140 a26 26 0 1 1 -34 14 a26 26 0 1 1 0 -64 a26 26 0 1 1 34 14 z" width={8} fill={PAPER} />;
export const Lens = ({ children }: { children?: React.ReactNode }) => (
  <g><Ink d="M120 120 L230 230" width={26} /><Ink d={circle(0, 0, 165)} width={14} fill={PAPER} />{children}</g>
);
export const Bin = () => <Ink d="M-100 -90 h200 l-22 220 h-156 z M-124 -90 h248 M-40 -50 l8 140 M40 -50 l-8 140 M0 -50 v140" width={8} fill={PAPER} />;
export const Plate = () => (
  <g><Ink d="M-150 -10 h300 q-10 100 -100 110 h-100 q-90 -10 -100 -110 z" width={8} fill={PAPER} /><Ink d="M-60 -50 q24 -24 0 -48 q-24 -24 0 -44 M0 -50 q24 -24 0 -48 q-24 -24 0 -44 M60 -50 q24 -24 0 -48 q-24 -24 0 -44" width={7} /></g>
);
export const Sofa = () => <Ink d="M-330 -60 q-40 0 -40 40 v170 h740 v-170 q0 -40 -40 -40 q-40 0 -40 40 v60 h-580 v-60 q0 -40 -40 -40 z M-290 -20 v-150 q0 -40 40 -40 h500 q40 0 40 40 v150 M-320 150 v36 M320 150 v36" width={9} fill={PAPER} />;
export const Spiral = ({ t = 0 }: { t?: number }) => <g transform={`rotate(${t * 120})`}><Ink d="M-12 8 q20 -16 26 10 q0 34 -38 30 q-46 -12 -34 -62 q22 -52 80 -34 q56 30 38 92" width={8} color={ACCENT} /></g>;
