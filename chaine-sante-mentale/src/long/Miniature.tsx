// Miniature 1280×720 : Plume, moitié sourire, moitié éteinte.
import React from "react";
import { Still } from "remotion";
import { Head } from "../film2/cast";
import { ACCENT, HAND, INK, PAPER } from "../film2/kit2";
import { useFont } from "./engine";

const M = 915, Y = 372, R = 2.95; // axe du visage, hauteur, échelle
const NUIT = "#2c2a36";
const Mini = () => {
  if (!useFont()) return null;
  return (
    <svg width={1280} height={720} style={{ background: PAPER }}>
      <defs>
        <clipPath id="g"><rect x={0} y={0} width={M} height={720} /></clipPath>
        <clipPath id="d"><rect x={M} y={0} width={1280 - M} height={720} /></clipPath>
      </defs>
      {[...Array(9)].map((_, i) => <path key={i} d={`M0 ${50 + i * 80} H1280`} stroke="#D8CFBF" strokeWidth={3} />)}
      <path d="M46 0 V720" stroke="#E9A99A" strokeWidth={4} />
      <rect x={M} y={0} width={1280 - M} height={720} fill={NUIT} />
      <g clipPath="url(#g)"><circle cx={M} cy={Y} r={100 * R} fill="#FFF6DC" /><g transform={`translate(${M} ${Y}) scale(${R})`}><Head mouth="smile" brows="relaxed" alive={false} /></g></g>
      <g clipPath="url(#d)"><circle cx={M} cy={Y} r={100 * R} fill="#8b8794" /><g transform={`translate(${M} ${Y}) scale(${R})`} style={{ mixBlendMode: "multiply" }}><Head mouth="flat" brows="worried" eyes="open" alive={false} /></g>
        <circle cx={M} cy={Y} r={100 * R} fill="none" stroke={PAPER} strokeWidth={14} /></g>
      <path d={`M${M} 0 V720`} stroke={ACCENT} strokeWidth={10} />
      <g transform="rotate(-4 280 360)" fontFamily={HAND} fontWeight={700}>
        <text x={90} y={330} fontSize={200} fill={INK}>Juste</text>
        <text x={66} y={510} fontSize={160} fill={ACCENT}>fatigué ?</text>
      </g>
    </svg>
  );
};
export const MiniStill = () => <Still id="Long-Miniature" component={Mini} width={1280} height={720} />;
