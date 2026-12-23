// Dessins de la vidéo explicative « Dépression : pourquoi tout devient difficile ». Centrés sur (0, 0).
import React from "react";
import { ACCENT, circle, GREY, HAND, INK, Ink, PAPER } from "../film2/kit2";

/** Assiette sale vue de trois quarts. */
export const Assiette = () => (
  <g>
    <ellipse rx={120} ry={40} fill={PAPER} stroke={INK} strokeWidth={8} />
    <ellipse cy={-5} rx={74} ry={21} fill="none" stroke={INK} strokeWidth={5} />
    <Ink d="M-40 -6 q18 -10 34 0 M10 2 q16 -8 30 -2" width={5} color={GREY} />
  </g>
);
/** Évier : plan de travail à y = 0, cuve dessous, robinet derrière. L'assiette dépasse de la cuve. */
export const Evier = ({ assiette = true, goutte = 0, w = 720 }: { assiette?: boolean; goutte?: number; w?: number }) => (
  <g>
    <Ink d="M150 0 V-190 q0 -70 -70 -70 q-70 0 -70 70 v24 M-8 -166 h36" width={16} />
    <Ink d="M196 0 v-46 M172 -46 h48" width={10} />
    {goutte > 0 && goutte < 1 && <Ink d={`M10 ${-140 + goutte * goutte * 100} q-12 20 0 26 q12 -6 0 -26 z`} width={5} fill={PAPER} />}
    {assiette && <g transform="translate(-60 -14) rotate(-5)"><Assiette /></g>}
    <Ink d="M-250 0 v150 q0 40 40 40 h420 q40 0 40 -40 v-150 z" width={9} fill={PAPER} />
    <Ink d={`M${-w / 2} 0 H${w / 2}`} width={12} />
    <Ink d="M-210 40 v90 M-190 40 v50" width={5} color={GREY} />
  </g>
);
/** Bureau : plateau à y = 0, ordinateur vu de dos. */
export const Bureau = () => (
  <g>
    <Ink d="M-330 0 H330 M-280 0 V250 M280 0 V250" width={11} />
    <Ink d="M-100 -124 h200 q14 0 14 14 v82 q0 14 -14 14 h-200 q-14 0 -14 -14 v-82 q0 -14 14 -14 z M-26 -14 v14 M26 -14 v14 M-60 0 h120" width={8} fill={PAPER} />
    <Ink d={circle(0, -68, 11)} width={6} color={GREY} />
  </g>
);
export const Enveloppe = ({ ouverte = 0 }: { ouverte?: number }) => (
  <g>
    {ouverte > 0 && <Ink d={`M-130 -80 L0 ${-80 - 100 * ouverte} L130 -80`} width={8} fill={PAPER} />}
    <Ink d="M-130 -80 h260 v170 h-260 z" width={8} fill={PAPER} />
    <Ink d={ouverte > 0 ? "M-130 90 L-20 0 M130 90 L20 0" : "M-130 -80 L0 24 L130 -80 M-130 90 L-34 -2 M130 90 L34 -2"} width={7} />
  </g>
);
/** Fiole de laboratoire ; `n` = hauteur du liquide 0–1. */
export const Fiole = ({ n = 0.5, t = 0 }: { n?: number; t?: number }) => {
  const y = 130 - 150 * n, w = 34 + (y + 40) * 0.62;
  return (
    <g>
      <Ink d="M-34 -160 V-40 L-140 110 q-16 40 26 40 h228 q42 0 26 -40 L34 -40 V-160" width={9} fill={PAPER} />
      <path d={`M${-w} ${y} q${w / 2} ${-10 + Math.sin(t * 2.4) * 8} ${w} 0 t${w} 0 L130 118 q8 22 -18 22 h-224 q-26 0 -18 -22 z`} fill={ACCENT} opacity={0.85} />
      {[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={-30 + i * 34} cy={y - 10 - k * 120} r={6 + i * 2} fill={PAPER} stroke={INK} strokeWidth={4} opacity={Math.min(1, (1 - k) * 2)} />; })}
      <Ink d="M-52 -160 h104" width={11} />
    </g>
  );
};
/** Silhouette humaine : « le corps ». */
export const Silhouette = () => <g><Ink d={circle(0, -124, 42)} width={9} fill="#F3B7A4" /><Ink d="M-34 -72 H34 Q70 -72 76 -36 L90 60 Q90 78 76 78 Q64 78 61 62 L46 -16 V60 L42 172 H9 L0 80 L-9 172 H-42 L-46 60 V-16 L-61 62 Q-64 78 -76 78 Q-90 78 -90 60 L-76 -36 Q-70 -72 -34 -72 Z" width={9} fill="#F3B7A4" /></g>;
export const Thermo = ({ v = 0.6 }: { v?: number }) => (
  <g>
    <Ink d="M-26 -150 a26 26 0 0 1 52 0 V58 a58 58 0 1 1 -52 0 z" width={9} fill={PAPER} />
    <circle cy={106} r={36} fill={ACCENT} /><line x1={0} x2={0} y1={100} y2={70 - 200 * v} stroke={ACCENT} strokeWidth={20} strokeLinecap="round" />
    <Ink d="M40 -110 h22 M40 -60 h22 M40 -10 h22" width={6} />
  </g>
);
/** Tampon encré : cadre + mot. */
export const Tampon = ({ text, size = 120, w }: { text: string; size?: number; w: number }) => (
  <g>
    <rect x={-w / 2} y={-size * 0.82} width={w} height={size * 1.5} rx={20} fill={PAPER} stroke={ACCENT} strokeWidth={11} />
    <text y={size * 0.26} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={ACCENT}>{text}</text>
  </g>
);
export const Etiquette = ({ text, size = 74, color = INK }: { text: string; size?: number; color?: string }) => {
  const w = text.length * size * 0.42 + 90, h = size * 1.35;
  return (
    <g>
      <Ink d={`M${-w / 2} ${-h / 2} H${w / 2 - 30} L${w / 2 + 12} 0 L${w / 2 - 30} ${h / 2} H${-w / 2} z`} width={7} color={color} fill="#FBF8F1" />
      <circle cx={w / 2 - 22} r={8} fill={PAPER} stroke={color} strokeWidth={5} />
      <text x={-14} y={size * 0.27} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};
