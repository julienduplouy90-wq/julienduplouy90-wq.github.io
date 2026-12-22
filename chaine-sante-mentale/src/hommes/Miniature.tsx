// Miniature 1280×720 : le dessin de Lou (papa sous le nuage), Tom en colère, « Papa méchant ? ».
import React from "react";
import { Still } from "remotion";
import { ACCENT, HAND, INK, PAPER } from "../film2/kit2";
import { useFont } from "../long/engine";
import { Dessin, Face } from "./kit";

const Mini = () => {
  if (!useFont()) return null;
  return (
    <svg width={1280} height={720} style={{ background: PAPER }}>
      {[...Array(9)].map((_, i) => <path key={i} d={`M0 ${50 + i * 80} H1280`} stroke="#D8CFBF" strokeWidth={3} />)}
      <path d="M46 0 V720" stroke="#E9A99A" strokeWidth={4} />
      <g transform="translate(320 300) rotate(-5) scale(1.2)"><Dessin kind="nuage" /></g>
      <g transform="translate(1010 300) scale(2.0)"><Face who="tom" brows="angry" mouth="shout" /></g>
      <g transform="rotate(-4 640 640)" fontFamily={HAND} fontWeight={700} textAnchor="middle">
                <text x={640} y={650} fontSize={150} fill={ACCENT} stroke={PAPER} strokeWidth={14} paintOrder="stroke">Papa méchant ?</text>
      </g>
      <path d="M0 0" stroke={INK} />
    </svg>
  );
};
export const HMiniStill = () => <Still id="Hommes-Miniature" component={Mini} width={1280} height={720} />;
