// Dessins communs aux Shorts face caméra. Cadrage "haut" : x 90-990, sol à y = 800. "plein" : autocollant vers (860, 370). "papier" : y 400-1300.
import React from "react";
import { ACCENT, circle, GREY, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { ease, Pop, S } from "../long/engine";
export { ease, Pop, S };
import { Colle } from "./engine";

export const V = ({ children }: { children: React.ReactNode }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
export const At = ({ x = 0, y = 0, s = 1, r = 0, o = 1, children }: { x?: number; y?: number; s?: number; r?: number; o?: number; children: React.ReactNode }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>{children}</g>;
/** Autocollant qui surgit à côté du visage. */
export const Stick = ({ at = 0, x = 865, y = 375, s = 1, r = 6, f = "pop", v = 0.28, children }: { at?: number; x?: number; y?: number; s?: number; r?: number; f?: string; v?: number; children: React.ReactNode }) => {
  const t = useT();
  return <><Pop at={at} x={x} y={y} s={s} r={r + Math.sin(t * 5) * 2}><Colle>{children}</Colle></Pop><S at={at} f={f} v={v} /></>;
};
export const Sol = ({ y = 800 }: { y?: number }) => <Ink d={`M80 ${y} H1000`} width={9} />;
export const Cloche = () => <Ink d="M0 -96 q64 6 64 84 q0 56 30 84 h-188 q30 -28 30 -84 q0 -78 64 -84 z M-24 92 q24 30 48 0 M0 -96 v-18" width={9} fill={ACCENT} />;
export const Bouton = ({ press = 0 }: { press?: number }) => <g><Ink d="M-130 50 h260 v44 h-260 z" width={10} fill={PAPER} /><path d={`M-88 50 v${-40 + press * 24} q0 -44 88 -44 q88 0 88 44 v${40 - press * 24} z`} fill={ACCENT} stroke={INK} strokeWidth={10} strokeLinejoin="round" /></g>;
export const Piece = () => <g><Ink d={circle(0, 0, 40)} width={7} fill="#F2C14E" /><Ink d={circle(0, 0, 24)} width={4} /></g>;
export const Drapeau = () => <g><Ink d="M0 0 V-260" width={10} /><Ink d="M0 -256 L130 -210 L0 -160 z" width={8} fill={ACCENT} /></g>;
export const Cible = () => <g><Ink d={circle(0, 0, 100)} width={9} fill={PAPER} /><Ink d={circle(0, 0, 62)} width={9} color={ACCENT} /><circle r={24} fill={ACCENT} /></g>;
export const Fleche1 = () => <Ink d="M-150 0 H0 M-26 -20 L0 0 L-26 20 M-150 0 l-22 -20 M-150 0 l-22 20 M-128 0 l-22 -20 M-128 0 l-22 20" width={9} />;
export const Chaussure = ({ color = PAPER }: { color?: string }) => <g><Ink d="M-120 -60 q30 18 70 0 q34 58 110 66 q60 8 60 50 h-240 z" width={9} fill={color} /><Ink d="M-120 56 h242 v18 h-242 z M-30 -34 l-24 22 M-8 -8 l-24 22" width={8} fill={PAPER} /></g>;
export const Loupe = ({ children }: { children?: React.ReactNode }) => <g><Ink d="M84 84 L170 170" width={22} /><Ink d={circle(0, 0, 118)} width={12} fill={PAPER} />{children}</g>;
/** Bulle de pensée avec un gribouillis ; le texte est dans les sous-titres. */
export const Pensee = ({ color = INK, p = 1 }: { color?: string; p?: number }) => <g><Ink d="M-120 40 q-70 -20 -50 -80 q10 -46 66 -40 q30 -60 100 -40 q64 -34 102 26 q70 0 68 66 q-6 60 -70 62 q-40 44 -96 16 q-66 36 -120 -10 z" width={9} color={color} fill={PAPER} /><Ink d="M-100 -20 q20 -26 40 0 t40 0 t40 0 t40 0 t40 0 M-70 18 q20 -26 40 0 t40 0 t40 0" p={p} width={7} color={color} /></g>;
export const Cadran = ({ t }: { t: number }) => <g><Ink d={circle(0, 0, 78)} width={9} fill={PAPER} /><Ink d={`M0 0 L${Math.sin(t * 5) * 50} ${-Math.cos(t * 5) * 50} M0 0 L${Math.sin(t * 0.8) * 32} ${-Math.cos(t * 0.8) * 32}`} width={9} color={ACCENT} /></g>;
/** Calendrier : n cases cochées sur cols x rows. */
export const Cases = ({ n, cols = 7, rows = 2, c = 100, color = ACCENT }: { n: number; cols?: number; rows?: number; c?: number; color?: string }) => <g>{Array.from({ length: cols * rows }, (_, i) => { const x = (i % cols - (cols - 1) / 2) * c, y = (Math.floor(i / cols) - (rows - 1) / 2) * c, q = Math.max(0, Math.min(1, n - i)); return <g key={i} transform={`translate(${x} ${y})`}><Ink d={`M${-c / 2 + 6} ${-c / 2 + 6} h${c - 12} v${c - 12} h${12 - c} z`} width={6} fill={PAPER} color={q > 0 ? INK : GREY} />{q > 0 && <Ink d={`M${-c * 0.24} 0 l${c * 0.18} ${c * 0.2} l${c * 0.32} ${-c * 0.42}`} p={q} width={11} color={color} />}</g>; })}</g>;
export const Etoile = ({ color = "#F2C14E" }: { color?: string }) => <Ink d="M0 -44 L13 -14 L45 -12 L20 9 L28 41 L0 23 L-28 41 L-20 9 L-45 -12 L-13 -14 z" width={6} fill={color} />;
/** Onde de l'humeur, tracée de gauche à droite. */
export const onde = (a: number, n = 3, x0 = 110, x1 = 970, y = 560) => Array.from({ length: 91 }, (_, i) => { const k = i / 90; return `${i ? "L" : "M"}${(x0 + (x1 - x0) * k).toFixed(1)} ${(y - Math.sin(k * n * Math.PI * 2) * a).toFixed(1)}`; }).join(" ");
/** Bureau de consultation. */
export const Table = () => <Ink d="M-170 0 H170 M-140 0 V170 M140 0 V170" width={10} />;
/** Anneau de flèches qui tourne, `ouvert` = largeur de l'ouverture (0-1). */
export const Anneau = ({ r = 230, rot = 0, ouvert = 0, color = ACCENT }: { r?: number; rot?: number; ouvert?: number; color?: string }) => <g>{[0, 1, 2, 3].map((i) => { const a = (i / 4 + 0.05) * Math.PI * 2 + rot, b = ((i + 1) / 4 - 0.05) * Math.PI * 2 + rot, P = (g: number, R = r) => `${(Math.sin(g) * R).toFixed(1)} ${(-Math.cos(g) * R).toFixed(1)}`, o = i === 0 ? 1 - ouvert : 1; return o > 0.02 && <g key={i} opacity={o}><Ink d={`M${P(a)} ${Array.from({ length: 9 }, (_, k) => `L${P(a + (b - a) * (k + 1) / 9)}`).join(" ")}`} width={14} color={color} /><Ink d={`M${P(b - 0.17, r - 34)} L${P(b)} L${P(b - 0.17, r + 34)}`} width={14} color={color} /></g>; })}</g>;
export { ACCENT, circle, GREY, INK, Ink, LIGHT, PAPER, useT };
