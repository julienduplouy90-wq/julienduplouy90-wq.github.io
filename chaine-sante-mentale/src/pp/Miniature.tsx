// Miniature 1280×720 : Clara par terre avec Noé sous un nuage gris qui pleut, la bulle rose « Tu dois être si heureuse 😍 », « Heureuse ? » en rouge.
import React from "react";
import { Still } from "remotion";
import { useFont } from "../long/engine";
import { ACCENT, HAND, INK, PAPER, PetitNuage, Pers, ROSE } from "./kit";

const Mini = () => {
  if (!useFont()) return null;
  return (
    <svg width={1280} height={720} style={{ background: PAPER }}>
      {[...Array(9)].map((_, i) => <path key={i} d={`M0 ${50 + i * 80} H1280`} stroke="#D8CFBF" strokeWidth={3} />)}
      <path d="M46 0 V720" stroke="#E9A99A" strokeWidth={4} />
      <path d="M0 640 H1280" stroke={INK} strokeWidth={7} />
      <g transform="translate(330 150) scale(1.2)"><PetitNuage gris={2} /></g>
      {[...Array(14)].map((_, i) => { const x = 175 + (i * 53) % 330, y = 250 + ((i * 97) % 170); return <path key={i} d={`M${x} ${y} l-10 34`} stroke="#6d8fb8" strokeWidth={6} strokeLinecap="round" opacity={0.8} />; })}
      <Pers who="clara" x={330} y={640 - 330 * 0.95} s={0.95} floor arms="cradle" baby="dort" messy={1} brows="worried" tear={1} />
      <g transform="translate(890 190) rotate(-3)">
        <rect x={-300} y={-95} width={600} height={190} rx={42} fill={ROSE} stroke={INK} strokeWidth={8} />
        <path d="M-180 92 L-230 150 L-120 92" fill={ROSE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-176 88 H-118" stroke={ROSE} strokeWidth={12} />
        <text x={0} y={-12} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={66} fill={INK}>Tu dois être</text>
        <text x={0} y={60} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={66} fill={INK}>si heureuse 😍</text>
      </g>
      <g transform="rotate(-5 880 500)">
        <text x={850} y={560} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={170} fill={ACCENT} stroke={PAPER} strokeWidth={16} paintOrder="stroke">Heureuse ?</text>
      </g>
    </svg>
  );
};
export const PpMiniStill = () => <Still id="Pp-Miniature" component={Mini} width={1280} height={720} />;
