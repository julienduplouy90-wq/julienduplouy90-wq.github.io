// Fond vertical 1080×1920 des 3 Shorts : papier, titre en haut, rappel en bas. La vidéo 16:9 recadrée est posée au milieu par ffmpeg (y = 560 à 1370).
import React from "react";
import { Still } from "remotion";
import { ACCENT, HAND, INK, PAPER } from "../film2/kit2";
import { useFont } from "../long/engine";

const Fond = ({ l1, l2 }: { l1: string; l2: string }) => {
  if (!useFont()) return null;
  return (
    <svg width={1080} height={1920} style={{ background: PAPER }}>
      {[...Array(26)].map((_, i) => <path key={i} d={`M0 ${40 + i * 74} H1080`} stroke="#D8CFBF" strokeWidth={3} />)}
      <path d="M90 0 V1920" stroke="#E9A99A" strokeWidth={4} />
      <g fontFamily={HAND} fontWeight={700} textAnchor="middle" transform="rotate(-2 540 380)">
        <text x={540} y={330} fontSize={110} fill={INK}>{l1}</text>
        <text x={540} y={460} fontSize={120} fill={ACCENT}>{l2}</text>
      </g>
      <text x={540} y={1490} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={76} fill={INK}>L'histoire complète sur la chaîne</text>
      <text x={540} y={1570} textAnchor="middle" fontFamily="sans-serif" fontWeight={600} fontSize={34} fill={INK}>Info, pas un diagnostic · 3114, gratuit, 24h/24</text>
    </svg>
  );
};
const L: [string, string, string][] = [["Hommes-Fond-Lait", "Il a crié pour", "un verre de lait"], ["Hommes-Fond-Signe", "Le signe de dépression", "que les hommes cachent"], ["Hommes-Fond-Silence", "« Si je parle,", "tu vas te fâcher »"]];
export const HFonds = () => <>{L.map(([id, a, b]) => <Still key={id} id={id} component={() => <Fond l1={a} l2={b} />} width={1080} height={1920} />)}</>;
