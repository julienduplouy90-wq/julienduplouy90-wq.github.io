// Briques verticales des trois Shorts-histoires « post-partum » (1080 × 1920).
// Téléphone plein écran (le texte des SMS reste lisible : c'est l'histoire), carrelage, horloge sans chiffres,
// bulles-icônes (aucun texte sauf « ? »), passage en noir et blanc.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ACCENT, circle, GREY, HAND, Ink, INK, LIGHT, PAPER, useT } from "../film2/kit2";
import { HEART } from "../film2/cast";
import { Bubble } from "../short/vicons";
import { Mark } from "../short/voshort";
import { Dim } from "../long/engine";
import { GRIS } from "./kit";

export const NUIT_BG = "#1d2238";
export const VERT = "#cfe8c4";
export const VERT_F = "#4f9a52";

/** Fond de nuit plein écran (repère monde). */
export const NuitFond = () => <rect x={-2000} y={-2000} width={6000} height={6000} fill={NUIT_BG} />;
/** Halo de nuit autour d'un point (le reste s'assombrit). */
export const Nuit = ({ o = 0.78, x = 540, y = 900, r = 640 }: { o?: number; x?: number; y?: number; r?: number }) => <Dim o={o} x={x} y={y} r={r} color={NUIT_BG} />;
/** Lueur chaude d'un écran dans le noir. */
export const Lueur = ({ x = 540, y = 900, r = 640, o = 1, id = "lu" }: { x?: number; y?: number; r?: number; o?: number; id?: string }) => (
  <g opacity={o}>
    <defs><radialGradient id={id}><stop offset="0%" stopColor="#fff1d6" stopOpacity={0.5} /><stop offset="60%" stopColor="#fff1d6" stopOpacity={0.12} /><stop offset="100%" stopColor="#fff1d6" stopOpacity={0} /></radialGradient></defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

/** Noir et blanc (k = 0 couleur → 1 gris), appliqué au dessin seulement. */
export const Gris = ({ k, children }: { k: number; children: React.ReactNode }) => (
  <AbsoluteFill style={{ filter: k > 0.002 ? `grayscale(${Math.min(1, k)}) contrast(${1 - 0.08 * k}) brightness(${1 - 0.06 * k})` : undefined }}>{children}</AbsoluteFill>
);

/** Carrelage (lignes) sur un rectangle. */
export const Carrelage = ({ x0 = 0, x1 = 1080, y0 = 300, y1 = 1300, step = 120, color = "#cfc6b6", w = 3 }: { x0?: number; x1?: number; y0?: number; y1?: number; step?: number; color?: string; w?: number }) => {
  const h: string[] = [];
  for (let y = y0; y <= y1; y += step) h.push(`M${x0} ${y} H${x1}`);
  for (let x = x0; x <= x1; x += step) h.push(`M${x} ${y0} V${y1}`);
  return <path d={h.join(" ")} stroke={color} strokeWidth={w} fill="none" />;
};

/** Horloge à aiguilles, sans chiffres (h, m). */
export const Horloge = ({ h = 3, m = 13, r = 90 }: { h?: number; m?: number; r?: number }) => {
  const ah = ((h % 12) + m / 60) * 30 * (Math.PI / 180), am = m * 6 * (Math.PI / 180);
  return (
    <g>
      <Ink d={circle(0, 0, r)} width={8} fill={PAPER} />
      <Ink d={[0, 1, 2, 3].map((k) => { const a = k * Math.PI / 2; return `M${Math.sin(a) * r * 0.78} ${-Math.cos(a) * r * 0.78} L${Math.sin(a) * r * 0.9} ${-Math.cos(a) * r * 0.9}`; }).join(" ")} width={6} />
      <Ink d={`M0 0 L${Math.sin(ah) * r * 0.5} ${-Math.cos(ah) * r * 0.5} M0 0 L${Math.sin(am) * r * 0.78} ${-Math.cos(am) * r * 0.78}`} width={8} />
      <circle r={7} fill={INK} />
    </g>
  );
};

/** Pouce qui tape (pointe en haut à gauche). */
export const Pouce = ({ press = 0 }: { press?: number }) => (
  <g transform={`rotate(-32) translate(0 ${press * 14})`}>
    <Ink d="M-46 260 V-10 a46 50 0 0 1 92 0 V260" width={8} fill="#f3d9c4" />
    <Ink d="M-24 -6 a24 28 0 0 1 48 0 v26 h-48 z" width={5} fill="#fbeee4" />
  </g>
);

// ---------- Téléphone plein écran ----------
export type MsgS = { txt?: string; me?: boolean; o?: number; pop?: number; sep?: boolean };
const lines = (s: string) => s.split("\n");
const bw = (L: string[]) => Math.min(482, 64 + Math.max(...L.map((l) => l.length)) * 24);
const bh = (L: string[]) => 36 + L.length * 56;
/** Coupe un brouillon en lignes de `n` caractères au plus (mots entiers). */
const wrap = (s: string, n = 21) => {
  const out: string[] = [];
  let cur = "";
  s.split(" ").forEach((w) => { if ((cur + " " + w).trim().length > n && cur) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
  if (s.endsWith(" ") && cur) cur += " ";
  out.push(cur);
  return out;
};
/** Hauteur occupée par une liste de messages (pour faire défiler). */
export const msgsHeight = (msgs: MsgS[]) => msgs.reduce((a, m) => a + (m.sep ? 50 : bh(lines(m.txt ?? "")) + 20), 0);

/** Téléphone vertical 560 × 980 centré sur (0, 0). lit < 0.5 = écran éteint. send = 0–1 flash du bouton d'envoi. */
export const PhoneS = ({ name = "Sarah", time = "03:13", msgs = [], draft, dots = false, scroll = 0, lit = 1, send = 0, id = "ph" }: {
  name?: string; time?: string; msgs?: MsgS[]; draft?: string; dots?: boolean; scroll?: number; lit?: number; send?: number; id?: string;
}) => {
  const t = useT();
  let y = -300 - scroll;
  const D = draft !== undefined ? wrap(draft) : [];
  const on = lit > 0.5;
  return (
    <g>
      <rect x={-280} y={-490} width={560} height={980} rx={62} fill={INK} stroke={INK} strokeWidth={12} />
      <rect x={-258} y={-468} width={516} height={936} rx={48} fill={on ? "#FFFDF7" : "#2f2e36"} />
      <rect x={-64} y={-460} width={128} height={24} rx={12} fill={INK} />
      {on && (
        <g opacity={Math.min(1, (lit - 0.5) * 2)}>
          <text x={-214} y={-400} fontFamily={HAND} fontWeight={700} fontSize={38} fill={GRIS}>{time}</text>
          <Ink d={`${circle(-150, -350, 30)}`} width={5} fill="#EADFCB" />
          <text x={-104} y={-334} fontFamily={HAND} fontWeight={700} fontSize={58} fill={INK}>{name}</text>
          <Ink d="M-236 -310 H236" width={4} color={GREY} />
          <defs><clipPath id={id}><rect x={-250} y={-306} width={500} height={600} /></clipPath></defs>
          <g clipPath={`url(#${id})`}>
            {msgs.map((m, i) => {
              if (m.sep) { const ys = y; y += 50; return <g key={i} opacity={m.o ?? 1}><Ink d={`M-200 ${ys + 24} H-40 M40 ${ys + 24} H200`} width={4} color={GREY} />{[-16, 0, 16].map((x) => <circle key={x} cx={x} cy={ys + 24} r={4} fill={GREY} />)}</g>; }
              const L = lines(m.txt ?? "");
              const w = bw(L), h = bh(L);
              const x = m.me ? 236 - w : -236;
              const y0 = y;
              y += h + 20;
              const p = m.pop ?? 1;
              const cx = x + w / 2, cy = y0 + h / 2;
              return (
                <g key={i} opacity={(m.o ?? 1) * Math.min(1, p * 2)} transform={`translate(${cx} ${cy}) scale(${0.6 + 0.4 * p}) translate(${-cx} ${-cy})`}>
                  <rect x={x} y={y0} width={w} height={h} rx={28} fill={m.me ? "#cfe0f2" : "#ECE6DA"} stroke={INK} strokeWidth={5} />
                  {L.map((l, k) => <text key={k} x={cx} y={y0 + 62 + k * 56} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={51} fill={INK}>{l}</text>)}
                </g>
              );
            })}
            {dots && <g transform={`translate(-160 ${y + 40})`}><rect x={-76} y={-40} width={152} height={80} rx={30} fill="#ECE6DA" stroke={INK} strokeWidth={5} />{[-36, 0, 36].map((x, i) => <circle key={x} cx={x} cy={-6 * Math.max(0, Math.sin(t * 8 - i * 0.9))} r={10} fill={GRIS} />)}</g>}
          </g>
          <rect x={-236} y={310} width={404} height={124} rx={38} fill={PAPER} stroke={INK} strokeWidth={5} />
          {D.map((l, k) => <text key={k} x={-210} y={(D.length > 1 ? 360 : 386) + k * 50} fontFamily={HAND} fontWeight={700} fontSize={42} fill={INK} style={{ whiteSpace: "pre" }}>{l}</text>)}
          {draft !== undefined && Math.floor(t * 2.2) % 2 === 0 && <rect x={-206 + D[D.length - 1].length * 17.6} y={(D.length > 1 ? 324 : 350) + (D.length - 1) * 50} width={5} height={46} fill={ACCENT} />}
          <circle cx={206} cy={372} r={40} fill={send > 0 ? ACCENT : PAPER} stroke={INK} strokeWidth={5} />
          <Ink d="M188 372 h36 M210 356 l16 16 l-16 16" width={6} color={send > 0 ? PAPER : INK} />
        </g>
      )}
    </g>
  );
};

// ---------- Bulles-icônes (aucun mot) ----------
export const Oeil = () => (
  <g>
    <Ink d="M-74 0 q74 -66 148 0 q-74 66 -148 0 z" width={7} fill="#FFFFFF" />
    <Ink d={circle(0, 0, 28)} width={6} fill="#7a4b2a" />
    <circle r={12} fill={INK} />
  </g>
);
export const Lune = () => <Ink d="M10 -80 a80 80 0 1 0 60 130 a64 64 0 1 1 -60 -130 z" width={8} fill={LIGHT} />;
/** Petite balance pour bébé, sans chiffres. */
export const Pese = () => (
  <g>
    <Ink d="M-120 -20 q0 -36 36 -36 h168 q36 0 36 36 z M-96 -20 V40 h192 V-20" width={8} fill="#F3EEE4" />
    <Ink d="M-40 0 h80 v24 h-80 z" width={6} fill={PAPER} />
  </g>
);
export const Coeur = ({ color = ACCENT, s = 1 }: { color?: string; s?: number }) => <g transform={`scale(${s})`}><Ink d={HEART} color={color} fill={color} width={8} /></g>;
/** Bulle avec un dessin à gauche et « ? » à droite. tail : -1 queue à gauche, 1 à droite. dashed = la question qu'on ne pose pas. */
export const BulleQ = ({ children, tail = -1, q = true, w = 300, dashed = false, color = INK }: { children?: React.ReactNode; tail?: number; q?: boolean; w?: number; dashed?: boolean; color?: string }) => (
  <g>
    {dashed
      ? <path d={`M${-w / 2} -70 h${w} q22 0 22 22 v96 q0 22 -22 22 h${-w / 2 + 60 * tail} l${-30 * tail} 40 v-40 h${-w / 2 - 60 * tail + 30 * tail} q-22 0 -22 -22 v-96 q0 -22 22 -22 z`} fill={PAPER} fillOpacity={0.7} stroke={color} strokeWidth={7} strokeDasharray="20 14" strokeLinecap="round" />
      : <Bubble text="" w={w} tail={tail} color={color} />}
    {children && <g transform={`translate(${q ? -w * 0.2 : 0} 0)`}>{children}</g>}
    {q && <g transform={`translate(${children ? w * 0.26 : 0} -4)`}><Mark text="?" size={120} color={color} /></g>}
  </g>
);
/** Gribouillis de paroles (des mots qu'on ne lit pas). */
export const Paroles = ({ p = 1, n = 2, w = 4 }: { p?: number; n?: number; w?: number }) => (
  <Ink d={Array.from({ length: n }, (_, k) => `M${-w * 20} ${(k - (n - 1) / 2) * 40} q20 -24 40 0${" t40 0".repeat(Math.max(0, w - 1 - (k === n - 1 ? 1 : 0)))}`).join(" ")} p={p} width={6} />
);
/** Chaise vue de côté (en unités du personnage assis : bassin à y = 330). */
export const Chaise = () => <Ink d="M-40 340 H140 M-30 340 V470 M130 340 V470 M-40 340 V150" width={9} color="#8a6a4a" />;
/** Pansement en croix (sur un cœur). */
export const Pansement = () => (
  <g>
    <g transform="rotate(-30)"><rect x={-70} y={-20} width={140} height={40} rx={18} fill="#f6e2c8" stroke={INK} strokeWidth={5} /><circle cx={-8} r={4} fill={INK} /><circle cx={8} r={4} fill={INK} /></g>
  </g>
);
/** Lit simple vu de côté, oreiller à gauche (repère : matelas à y = 0). */
export const LitS = ({ w = 520 }: { w?: number }) => (
  <g>
    <Ink d={`M${-w / 2} 0 h${w} v50 h${-w} z M${-w / 2} 50 v50 M${w / 2} 50 v50 M${-w / 2} 0 v-120`} width={8} fill="#e9e2d6" />
    <Ink d={`M${-w / 2 + 20} -10 q-6 -50 40 -50 h80 q46 0 40 50 z`} width={6} fill={PAPER} />
  </g>
);
/** Nuage blanc avec le soleil derrière (même contour que PetitNuage). */
export const NuageSoleil = () => {
  const t = useT();
  return (
    <g transform={`translate(0 ${Math.sin(t * 1.3) * 5})`}>
      <g transform="translate(70 -40)"><Ink d={`${circle(0, 0, 56)} M0 -76 v-26 M76 0 h26 M54 -54 l18 -18 M-54 -54 l-18 -18 M54 54 l18 18`} width={7} color="#E0A21B" fill="#F2C14E" /></g>
      <Ink d="M-120 30 q-50 0 -46 -46 q4 -44 54 -42 q14 -56 82 -50 q56 -40 108 12 q60 -6 70 52 q44 20 20 60 z" fill="#FFFFFF" width={8} />
    </g>
  );
};
/** Bas de l'écran repassé en papier sous les scènes de nuit : les sous-titres (halo papier) restent nets. Calque écran. */
export const BasPapier = ({ y0 = 1430, y1 = 1560 }: { y0?: number; y1?: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id="baspap" x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor={PAPER} stopOpacity={0} /><stop offset="100%" stopColor={PAPER} stopOpacity={1} /></linearGradient></defs>
    <rect x={0} y={y0} width={1080} height={1920 - y0} fill="url(#baspap)" />
  </svg>
);
export { ACCENT, INK, PAPER, GREY, LIGHT, HAND, Ink, circle };
