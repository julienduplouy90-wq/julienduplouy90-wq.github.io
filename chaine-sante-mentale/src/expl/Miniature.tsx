// Miniature 1280×720 : le même poids sur une simple assiette. Peu de mots, lisible en tout petit.
import React from "react";
import { Still } from "remotion";
import { Head } from "../film2/cast";
import { ACCENT, HAND, INK, LIGHT, PAPER } from "../film2/kit2";
import { useFont } from "../long/engine";
import { Poids } from "./commun";

const MiniExpl = () => {
  if (!useFont()) return null;
  return (
    <svg width={1280} height={720} style={{ background: PAPER }}>
      {[...Array(9)].map((_, i) => <path key={i} d={`M0 ${50 + i * 80} H1280`} stroke="#D8CFBF" strokeWidth={3} />)}
      <circle cx={900} cy={360} r={310} fill={LIGHT} opacity={0.55} />
      <g transform="translate(775 400) scale(1.75)"><Head mouth="wavy" brows="worried" look={[8, 6]} alive={false} /></g>
      <g transform="translate(1075 580)">
        <ellipse cx={0} cy={26} rx={175} ry={42} fill="#fff" stroke={INK} strokeWidth={13} />
        <ellipse cx={0} cy={18} rx={118} ry={22} fill="none" stroke={INK} strokeWidth={8} />
        <g transform="translate(0 22) scale(1.45)"><Poids /></g>
      </g>
      <path d="M-10 640 H1290" stroke={INK} strokeWidth={13} />
      <g transform="rotate(-4 300 380)" fontFamily={HAND} fontWeight={700}>
        <text x={50} y={340} fontSize={142} fill={INK}>Manque de</text>
        <text x={44} y={500} fontSize={172} fill={ACCENT}>volonté ?</text>
      </g>
    </svg>
  );
};
export const MiniExplStill = () => <Still id="Expl-Miniature" component={MiniExpl} width={1280} height={720} />;
