// Dessins partagés par les parties 2 à 9 (balance, grille des neuf signes, cercle, lit…). Centrés sur (0, 0) sauf indication.
import React from "react";
import { ACCENT, circle, GREY, HAND, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { Battery, Eyes, G, Mouth } from "../film2/cast";
import { Heart } from "../short/viralkit";
import { CX, ease, Fade, Pop, S, Tx } from "../long/engine";
import { Nuage, Visage } from "../long/props";

export const SOL = 800;
export const Sol = ({ y = SOL }: { y?: number }) => <Ink d={`M-400 ${y} H2400`} width={7} />;
/** Bonhomme miniature ; pieds à y = 0, tête à −140. `plie` : penché. */
export const Mini = ({ color = INK, triste = false, plein, r = 0 }: { color?: string; triste?: boolean; plein?: string; r?: number }) => (
  <g transform={`rotate(${r})`}>
    <Ink d="M0 -112 V-44 M0 -44 L20 0 M0 -44 L-20 0 M0 -92 L28 -58 M0 -92 L-28 -58" width={7} color={color} />
    <Ink d={circle(0, -140, 29)} width={7} color={color} fill={plein ?? PAPER} />
    <circle cx={-10} cy={-144} r={4} fill={color} /><circle cx={10} cy={-144} r={4} fill={color} />
    <Ink d={triste ? "M-10 -126 q10 -7 20 0" : "M-10 -130 q10 8 20 0"} width={4} color={color} />
  </g>
);
/** Groupe de n bonshommes sur des rangs de `cols`, arrivée en cascade. */
export const Groupe = ({ n, cols, at = 0, x, y, s = 1, dx = 90, dy = 190, triste, color, d = 0.06 }: { n: number; cols: number; at?: number; x: number; y: number; s?: number; dx?: number; dy?: number; triste?: boolean; color?: string | ((i: number) => string); d?: number }) => (
  <g>{new Array(n).fill(0).map((_, i) => { const c = i % cols, r = Math.floor(i / cols), m = Math.min(cols, n - r * cols); return <Pop key={i} at={at + i * d} x={x + (c - (m - 1) / 2) * dx * s} y={y + r * dy * s} s={s}><Mini triste={triste} color={typeof color === "function" ? color(i) : color} /></Pop>; })}</g>
);
export const Poids = ({ s = 1, color = INK, text }: { s?: number; color?: string; text?: string }) => (
  <g transform={`scale(${s})`}><Ink d="M-34 -120 q0 -40 34 -40 q34 0 34 40" width={9} color={color} /><Ink d="M-62 -120 h124 l22 120 h-168 z" width={9} color={color} fill={PAPER} />{text && <text y={-42} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={46} fill={color}>{text}</text>}</g>
);
export const Lune = ({ color = INK }: { color?: string }) => <Ink d="M-20 -92 a94 94 0 1 0 104 122 a76 76 0 0 1 -104 -122 z" width={8} color={color} fill={PAPER} />;
export const Larme = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><Ink d="M0 -90 C18 -48 56 -14 56 24 a56 56 0 0 1 -112 0 C-56 -14 -18 -48 0 -90 z" width={8 / s} color={ACCENT} fill={ACCENT} /></g>;
export const Couverts = () => <Ink d="M-52 -90 v52 q0 26 24 30 v98 M-76 -90 v52 q0 26 24 26 M-28 -90 v52 q0 26 -24 26 M46 90 V-90 q46 30 34 100 h-34" width={8} />;
export const Escargot = () => <g><Ink d="M-120 60 q90 14 210 0 q30 -4 30 -50 q0 -30 -22 -30 q-26 0 -28 40 M112 -16 l18 -40 M96 -20 l4 -42" width={8} /><Ink d={`${circle(-20, -8, 66)} M-20 -8 q18 -18 30 4 q0 30 -34 26 q-32 -10 -22 -46 q22 -36 62 -14`} width={8} fill={PAPER} /></g>;
export const Brume = ({ o = 1 }: { o?: number }) => <g opacity={o}><Ink d="M-130 -30 q32 -26 64 0 t64 0 t64 0 t64 0 M-150 10 q32 -26 64 0 t64 0 t64 0 t64 0 M-120 50 q32 -26 64 0 t64 0 t64 0" width={9} color={GREY} /></g>;
export const Maison = () => <Ink d="M-120 100 V-30 L0 -130 L120 -30 V100 z M-34 100 v-80 h68 v80" width={8} fill={PAPER} />;
export const Montagne = () => <Ink d="M-190 110 L-50 -110 L20 0 L70 -60 L190 110 z M-84 -56 l22 20 l20 -16 l18 20" width={8} fill={PAPER} />;
export const Coche = ({ p = 1, on = true }: { p?: number; on?: boolean }) => <g><rect x={-42} y={-42} width={84} height={84} rx={14} fill={PAPER} stroke={INK} strokeWidth={8} />{on && <Ink d="M-24 2 l18 20 l34 -46" p={p} color={ACCENT} width={13} />}</g>;
export const Ticket = ({ text, size = 58, color = INK, w }: { text: string; size?: number; color?: string; w?: number }) => {
  const W = w ?? text.length * size * 0.42 + 60, h = size * 1.35;
  return <g><rect x={-W / 2} y={-h / 2} width={W} height={h} rx={14} fill="#FBF8F1" stroke={color} strokeWidth={7} /><text y={size * 0.27} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color}>{text}</text></g>;
};
/** Rangée d'icônes légendées, chacune sur son mot. */
export type It = { at: number; c: React.ReactNode; l?: string; s?: number; color?: string; dy?: number };
export const Rangee = ({ items, y = 460, ly = 740, size = 78, dx, f = "pop", v = 0.25 }: { items: It[]; y?: number; ly?: number; size?: number; dx?: number; f?: string; v?: number }) => {
  const d = dx ?? Math.min(560, 1640 / items.length);
  return <g>{items.map((o, i) => { const x = CX + (i - (items.length - 1) / 2) * d; return <g key={i}><Pop at={o.at} x={x} y={y + (o.dy ?? 0)} s={o.s ?? 1.2}>{o.c}</Pop>{o.l && <Fade at={o.at + 0.1}><Tx x={x} y={ly} text={o.l} size={size} color={o.color} /></Fade>}</g>; })}</g>;
};
export const Sons = ({ l }: { l: [number, string, number?][] }) => <>{l.map(([a, f, v], i) => <S key={i} at={a} f={f} v={v ?? 0.25} />)}</>;

/** LA BALANCE. tilt en degrés : positif = penche à gauche (coût). g et d = contenu posé sur les plateaux. */
export const Balance = ({ tilt = 0, g, d, p = 1, lg, ld, dash = false }: { tilt?: number; g?: React.ReactNode; d?: React.ReactNode; p?: number; lg?: string; ld?: string; dash?: boolean }) => {
  const a = -tilt * Math.PI / 180, R = 400, x = Math.cos(a) * R, y = Math.sin(a) * R;
  const D = { strokeDasharray: "22 20" };
  const plateau = (px: number, py: number, c: React.ReactNode, l?: string) => (
    <g transform={`translate(${px} ${py})`}>
      {dash ? <path d="M0 0 L-130 230 M0 0 L130 230 M-160 230 H160 q-20 54 -90 54 h-140 q-70 0 -90 -54" fill="none" stroke={INK} strokeWidth={9} {...D} /> : <><Ink d="M0 0 L-130 230 M0 0 L130 230" p={p} width={6} /><Ink d="M-160 230 H160 q-20 54 -90 54 h-140 q-70 0 -90 -54 z" p={p} width={9} fill={PAPER} /></>}
      <g transform="translate(0 226)">{c}</g>
      {l && <Tx x={0} y={356} text={l} size={74} color={l === "coût" ? ACCENT : INK} />}
    </g>
  );
  return (
    <g transform="translate(0 -210)">
      {dash ? <path d={`M0 0 V560 M-150 560 H150 M${-x} ${-y} L${x} ${y}`} fill="none" stroke={INK} strokeWidth={12} {...D} /> : <><Ink d="M0 -20 V560 M-150 560 H150" p={p} width={13} /><Ink d={`M${-x} ${-y} L${x} ${y}`} p={p} width={13} /></>}
      <circle r={16} fill={ACCENT} opacity={p} />
      {plateau(-x, -y, g, lg)}{plateau(x, y, d, ld)}
    </g>
  );
};
/** Oscillation amortie autour de v, à partir de l'instant a. */
export const osc = (t: number, a: number, de: number, v: number) => t < a ? de : v + (de - v) * Math.exp(-(t - a) * 2.6) * Math.cos((t - a) * 6);
export const VerreEau = ({ o = 1 }: { o?: number }) => <g opacity={o}><path d="M-44 -78 L-36 -6 H36 L44 -78 z" fill="#BFD9DE" /><Ink d="M-54 -130 L-38 0 H38 L54 -130 z" width={8} /></g>;

/** Grille des neuf signes ; `on(i)` = instant d'apparition de l'icône i ; `hi` = cases en rouge. */
export const SIGNES = ["tristesse", "perte de plaisir", "sommeil", "appétit", "fatigue", "ralenti ou agité", "concentration", "culpabilité", "idées de mort"];
const ICO: [React.ReactNode, number][] = [
  [<Larme />, 0.62], [<Heart full={false} color={INK} />, 0.72], [<Lune />, 0.62], [<Couverts />, 0.62], [<Battery level={0.6} />, 0.6], [<Escargot />, 0.62], [<Brume />, 0.66], [<g transform="translate(0 74)"><Poids /></g>, 0.7],
  [<g>{[-46, 0, 46].map((x) => <circle key={x} cx={x} r={13} fill={INK} />)}</g>, 1],
];
export const Grille = ({ on, hi = () => 0, x = CX, y = 500, s = 1, p = 1 }: { on: (i: number) => number; hi?: (i: number) => number; x?: number; y?: number; s?: number; p?: number }) => {
  const t = useT(), w = 350, h = 196, g = 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {ICO.map(([c, k], i) => {
        const cx = (i % 3 - 1) * (w + g), cy = (Math.floor(i / 3) - 1) * (h + g), q = Math.min(1, Math.max(0, p * 3 - i * 0.22)), a = hi(i);
        return (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <Ink d={`M${-w / 2 + 16} ${-h / 2} h${w - 32} q16 0 16 16 v${h - 32} q0 16 -16 16 h${-w + 32} q-16 0 -16 -16 v${-h + 32} q0 -16 16 -16 z`} p={q} width={a > 0 ? 12 : 7} color={a > 0 ? ACCENT : INK} fill={a > 0 ? "#FBE3DA" : PAPER} />
            {t >= on(i) && <><Pop at={on(i)} y={-24} s={k}>{c}</Pop><Fade at={on(i)}><text y={82} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={46} fill={INK}>{SIGNES[i]}</text></Fade></>}
          </g>
        );
      })}
    </g>
  );
};
/** Lit avec dormeur ; sol à y = 150. */
export const Dormeur = ({ eyes = "closed", mouth = "flat", look }: { eyes?: Eyes; mouth?: Mouth; look?: [number, number] }) => (
  <g>
    <Ink d="M-400 150 V-150 M-400 70 H400 V150 M400 -30 V70" width={11} />
    <Ink d="M-384 66 q-20 -74 60 -74 h120 q60 0 50 74 z" width={8} fill={PAPER} />
    <g transform="translate(-250 -52) rotate(-14) scale(0.86)"><Visage eyes={eyes} mouth={mouth} brows={eyes === "closed" ? "none" : "worried"} look={look} /></g>
    <Ink d="M-160 66 q-10 -90 90 -96 q170 -34 300 -6 q150 6 160 102 z" width={9} fill="#EADFCB" />
  </g>
);
/** LE CERCLE : quatre étapes, quatre flèches. p[i] = tracé de la flèche i ; e[i] = instant de l'étape i ; tour = position du point rouge (en tours). */
export const ETAPES = ["moins d'énergie", "j'annule", "moins de bons moments", "le moral baisse"];
export const Cercle = ({ e = [-1, -1, -1, -1], p = [1, 1, 1, 1], tour, x = CX, y = 490, s = 1, labels = ETAPES, ouvert = -1, o = 0, size = 74 }: { e?: number[]; p?: number[]; tour?: number; x?: number; y?: number; s?: number; labels?: string[]; ouvert?: number; o?: number; size?: number }) => {
  const RX = 560, RY = 262, P = (k: number) => [Math.sin(k * Math.PI * 2) * RX, -Math.cos(k * Math.PI * 2) * RY];
  const arc = (i: number) => { const a = i / 4 + (i % 2 ? 0.045 : 0.105), b = (i + 1) / 4 - (i % 2 ? 0.105 : 0.045); return new Array(17).fill(0).map((_, k) => P(a + (b - a) * k / 16)); };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2, 3].map((i) => {
        const L = arc(i), [bx, by] = L[16], [ax, ay] = L[14], g = Math.atan2(by - ay, bx - ax), c = (d: number) => `${bx - Math.cos(g + d) * 44} ${by - Math.sin(g + d) * 44}`, q = ouvert === i ? p[i] * (1 - o) : p[i];
        return <g key={i}><Ink d={`M${L.map((z) => z.map((n) => n.toFixed(1)).join(" ")).join(" L")}`} p={q} color={ACCENT} width={13} />{q > 0.96 && <Ink d={`M${c(0.55)} L${bx} ${by} L${c(-0.55)}`} color={ACCENT} width={13} />}</g>;
      })}
      {tour !== undefined && (() => { const [a, b] = P(tour % 1); return <circle cx={a} cy={b} r={24} fill={ACCENT} stroke={PAPER} strokeWidth={6} />; })()}
      {labels.map((l, i) => { const [a, b] = P(i / 4); return <Pop key={i} at={e[i]} x={a} y={b}><Tx x={0} y={24} text={l} size={size} /></Pop>; })}
    </g>
  );
};
/** Barre verticale posée sur y = 0. */
export const Barre = ({ h, w = 190, color = INK, l, v, p = 1 }: { h: number; w?: number; color?: string; l?: string; v?: string; p?: number }) => (
  <g>
    <rect x={-w / 2} y={-h * p} width={w} height={Math.max(2, h * p)} rx={10} fill={color} opacity={0.88} />
    {l && <Tx x={0} y={74} text={l} size={62} color={color} />}
    {v && p > 0.95 && <Tx x={0} y={-h - 44} text={v} size={110} color={color} />}
  </g>
);
/** Boîte fermée avec étiquette. */
export const BoiteE = ({ text, open = 0 }: { text: string; open?: number }) => <g><Ink d="M-190 -60 h380 v220 h-380 z" width={9} fill={PAPER} /><g transform={`translate(-205 -60) rotate(${-open * 22})`}><Ink d="M0 0 h410 v-54 h-410 z" width={9} fill={PAPER} /></g><g transform="translate(0 56)"><Ticket text={text} size={62} /></g></g>;
/** Gros nuage de brouillard/pluie au-dessus de (x, y). */
export const Orage = ({ s = 1, rain = 1 }: { s?: number; rain?: number }) => <g transform={`scale(${s})`}><Nuage dark rain={rain} /></g>;
export const Gelule = () => <g transform="rotate(-24)"><Ink d="M-90 -36 h90 v72 h-90 a36 36 0 0 1 0 -72 z" width={8} fill={ACCENT} /><Ink d="M0 -36 h90 a36 36 0 0 1 0 72 h-90 z" width={8} fill={PAPER} /></g>;
export const Bouteille = () => <Ink d="M-22 -140 h44 v74 q34 26 34 66 v130 q0 10 -10 10 h-92 q-10 0 -10 -10 v-130 q0 -40 34 -66 z M-56 20 h112 v64 h-112" width={8} fill={PAPER} />;
/** Carnet de papier avec lignes de texte manuscrit. */
export const Fiche = ({ w = 980, h = 470, children }: { w?: number; h?: number; children?: React.ReactNode }) => <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#FFFDF7" stroke={INK} strokeWidth={9} />{children}</g>;
export const Lumiere = ({ r = 420, o = 0.3 }: { r?: number; o?: number }) => <g><circle r={r} fill={LIGHT} opacity={o * 0.5} /><circle r={r * 0.66} fill={LIGHT} opacity={o * 0.7} /></g>;
export { ease };
