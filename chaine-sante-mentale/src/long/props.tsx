// Personnages, décors et objets de la vidéo longue. Dessins centrés sur (0, 0) sauf indication.
import React from "react";
import { ACCENT, circle, draw, GREY, HAND, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { Brows, Eyes, G, Head, Mouth } from "../film2/cast";
import { Tx } from "./engine";

export type Who = "plume" | "sam" | "soeur" | "papa" | "mamie" | "tante" | "doc" | "psy" | "autre";
const Hair = ({ who }: { who: Who }) => {
  if (who === "sam") return <Ink d="M-88 -52 q-8 -62 40 -72 q14 -30 44 -14 q34 -22 52 8 q46 4 42 74 q-20 -34 -48 -38 q-26 18 -52 2 q-40 4 -78 40 z" width={7} fill={INK} />;
  if (who === "soeur") return <><Ink d="M-96 -30 q-6 -84 96 -80 q104 -2 96 82 q-30 -46 -96 -46 q-62 0 -96 44 z" width={7} fill={INK} /><Ink d={circle(0, -134, 30)} width={7} fill={INK} /></>;
  if (who === "papa") return <><Ink d="M-34 24 q18 -16 34 -2 q16 -14 34 2" width={10} /><Ink d="M-96 -30 q-6 -16 2 -34 M96 -30 q6 -16 -2 -34" width={9} /></>;
  if (who === "mamie") return <><Ink d="M-98 -20 q-30 -20 -8 -48 q-8 -40 36 -44 q22 -34 70 -20 q50 -12 66 22 q42 8 32 46 q20 26 -4 44" width={7} /><Ink d={`${circle(-36, -10, 28)} ${circle(36, -10, 28)} M-8 -10 h16`} width={5} /></>;
  if (who === "tante") return <Ink d="M-100 40 q-26 -150 100 -150 q126 0 100 150 q-14 -90 -50 -112 q-50 20 -110 8 q-34 34 -40 104 z" width={7} fill={GREY} />;
  if (who === "doc") return <Ink d={`${circle(-36, -10, 28)} ${circle(36, -10, 28)} M-8 -10 h16 M-84 -56 q30 -50 84 -44 q54 -6 84 44`} width={6} />;
  if (who === "psy") return <Ink d="M-100 60 q-20 -166 100 -166 q120 0 100 166 q-6 -60 -22 -96 q-30 -40 -84 -32 q-50 0 -72 34 q-18 40 -22 94 z" width={7} />;
  return null;
};
export type Face = { eyes?: Eyes; brows?: Brows; mouth?: Mouth; look?: [number, number]; blush?: number; sweat?: number };
/** Tête (rayon 100) avec coiffure. `tear` 0–1 : une larme. */
export const Visage = ({ who = "plume", tear = 0, fade = 1, ...f }: Face & { who?: Who; tear?: number; fade?: number }) => (
  <g opacity={fade}>
    <Head {...f} />
    <Hair who={who} />
    {tear > 0 && <Ink d={`M46 ${8 + tear * 46} q-14 22 0 30 q14 -8 0 -30 z`} width={5} fill={PAPER} opacity={Math.min(1, tear * 4)} />}
  </g>
);
/** Personnage entier. Tête en (0,0), pieds à y = 480 (debout) ; assis : bassin à 330, pieds à 470. */
export const Pers = ({ who = "plume", x = 0, y = 0, s = 0.75, flip = false, sit = false, walk = 0, arms = "down", slump = 0, ...f }: Face & {
  who?: Who; x?: number; y?: number; s?: number; flip?: boolean; sit?: boolean; walk?: number; arms?: "down" | "up" | "phone" | "front" | "hip"; slump?: number; tear?: number;
}) => {
  const A = {
    down: `M0 180 L74 290 M0 180 L-74 290`,
    up: `M0 180 L96 90 M0 180 L-96 90`,
    phone: `M0 180 L70 250 L104 170 M0 180 L-74 290`,
    front: `M0 180 L60 270 L130 262 M0 180 L20 280 L112 292`,
    hip: `M0 180 L80 220 L30 300 M0 180 L-74 290`,
  }[arms];
  const l = Math.sin(walk) * 46;
  const legs = sit ? "M0 330 L125 340 L125 470 M0 330 L100 352 L100 470" : `M0 330 L${26 + l} 480 M0 330 L${-26 - l} 480`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Ink d={`M${slump * 20} 100 Q${-slump * 26} 220 0 330 ${legs} ${A}`} width={9} />
      <g transform={`translate(${slump * 20} ${slump * 22}) rotate(${slump * 9})`}><Visage who={who} {...f} /></g>
    </g>
  );
};

// ---------- Objets ----------
export const Guitare = ({ dust = 0, color = INK }: { dust?: number; color?: string }) => (
  <g>
    <Ink d="M-14 -40 V-250 h28 V-40 M-20 -250 h40 l6 -50 h-52 z M-34 -290 h-12 M34 -290 h12 M-32 -268 h-12 M32 -268 h12" width={7} fill={PAPER} color={color} />
    <Ink d="M0 -60 q-70 0 -66 60 q4 34 -26 54 q-36 60 16 104 q34 24 76 24 q42 0 76 -24 q52 -44 16 -104 q-30 -20 -26 -54 q4 -60 -66 -60 z" width={8} fill={PAPER} color={color} />
    <Ink d={`${circle(0, 40, 26)} M-26 120 h52 M-5 -250 V120 M5 -250 V120`} width={5} color={color} />
    {dust > 0 && <g opacity={dust}><Ink d="M-14 -200 L-120 -260 M-14 -120 L-120 -150 M-14 -200 L-110 -100 M-60 -226 q-6 30 -4 74 M-90 -244 q-10 40 -6 104" width={3} color={GREY} />
      {[[-60, 60], [40, 100], [20, -20], [-30, 130], [66, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={GREY} />)}</g>}
  </g>
);
export const NoteM = ({ color = INK }: { color?: string }) => <Ink d="M-20 40 a22 16 0 1 1 0.1 0 M2 40 V-50 l50 -16 v20 l-50 16" width={8} color={color} fill={color} />;
/** Horloge ronde ; h et m en heures/minutes. */
export const Horloge = ({ h, m = 0, r = 110 }: { h: number; m?: number; r?: number }) => {
  const a = ((h % 12) + m / 60) * 30 * Math.PI / 180, b = m * 6 * Math.PI / 180;
  return (
    <g>
      <Ink d={circle(0, 0, r)} width={9} fill={PAPER} />
      {new Array(12).fill(0).map((_, i) => <line key={i} x1={Math.sin(i * Math.PI / 6) * r * 0.82} y1={-Math.cos(i * Math.PI / 6) * r * 0.82} x2={Math.sin(i * Math.PI / 6) * r * 0.9} y2={-Math.cos(i * Math.PI / 6) * r * 0.9} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
      <Ink d={`M0 0 L${Math.sin(a) * r * 0.5} ${-Math.cos(a) * r * 0.5}`} width={11} />
      <Ink d={`M0 0 L${Math.sin(b) * r * 0.74} ${-Math.cos(b) * r * 0.74}`} width={7} />
      <circle r={8} fill={ACCENT} />
    </g>
  );
};
export type Msg = { txt: string; me?: boolean; o?: number };
/** Grand téléphone (≈ 470 × 720) : conversation. `lit` 0–1 = écran allumé ; draft = réponse en cours. */
export const Tel = ({ name = "Sam", msgs = [], draft, lit = 1, cursor = true, time = "15:00", pct }: { name?: string; msgs?: Msg[]; draft?: string; lit?: number; cursor?: boolean; time?: string; pct?: string }) => {
  const t = useT();
  return (
    <g>
      <rect x={-235} y={-360} width={470} height={720} rx={46} fill={lit > 0.5 ? "#FFFDF7" : "#3a3942"} stroke={INK} strokeWidth={11} />
      <g opacity={lit}>
        <Tx x={-196} y={-306} text={time} size={36} anchor="start" halo={false} />
        {pct && <Tx x={196} y={-306} text={pct} size={36} anchor="end" color={ACCENT} halo={false} />}
        <Tx y={-248} x={0} text={name} size={62} halo={false} />
        <Ink d="M-205 -224 H205" width={4} color={GREY} />
        {msgs.map((m, i) => {
          const w = Math.min(380, 60 + m.txt.length * 21);
          const x = m.me ? 205 - w : -205;
          return (
            <g key={i} opacity={m.o ?? 1}>
              <rect x={x} y={-196 + i * 92} width={w} height={74} rx={24} fill={m.me ? "#EADFCB" : PAPER} stroke={INK} strokeWidth={5} />
              <text x={x + w / 2} y={-146 + i * 92} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={48} fill={INK}>{m.txt}</text>
            </g>
          );
        })}
        <rect x={-205} y={262} width={410} height={70} rx={30} fill={PAPER} stroke={INK} strokeWidth={5} />
        <Tx x={-180} y={312} text={draft ?? ""} size={42} anchor="start" halo={false} />
        {cursor && Math.floor(t * 1.8) % 2 === 0 && <rect x={-178 + (draft ? draft.length * 17 : 0)} y={276} width={5} height={42} fill={ACCENT} />}
      </g>
    </g>
  );
};
/** Bulle : largeur selon le texte ; lignes séparées par \n. tail -1 gauche, 1 droite, 0 aucune. */
export const Bulle = ({ text, size = 60, tail = -1, color = INK, w }: { text: string; size?: number; tail?: number; color?: string; w?: number }) => {
  const L = text.split("\n");
  const ww = w ?? Math.max(...L.map((l) => l.length)) * size * 0.44 + 70;
  const h = L.length * size * 1.05 + 44;
  const b = h / 2, a = ww / 2;
  const q = tail === 0 ? `h${-ww}` : `h${-a + 70 * tail} l${-34 * tail - 14} 46 v-46 h${-(ww - (a - 70 * tail) - 34 * tail - 14)}`;
  return (
    <g>
      <Ink d={`M${-a} ${-b} h${ww} q24 0 24 24 v${h - 48} q0 24 -24 24 ${q} q-24 0 -24 -24 v${-(h - 48)} q0 -24 24 -24 z`} width={7} fill={PAPER} color={color} />
      {L.map((l, i) => <text key={i} y={-b + 22 + size * 0.78 + i * size * 1.05} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color}>{l}</text>)}
    </g>
  );
};
export const Page = ({ month, sub, w = 300, h = 300 }: { month: string; sub?: string; w?: number; h?: number }) => (
  <g>
    <Ink d={`M${-w / 2} ${-h / 2} h${w} v${h} h${-w} z M${-w / 2} ${-h / 2 + 62} h${w} M${-w / 4} ${-h / 2 - 22} v44 M${w / 4} ${-h / 2 - 22} v44`} width={8} fill={PAPER} />
    <text y={sub ? 50 : 70} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={Math.min(100, (w * 2.1) / month.length)} fill={INK}>{month}</text>
    {sub && <text y={118} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={50} fill={ACCENT}>{sub}</text>}
  </g>
);
/** Grille de jours : cols × rows, `n` cases cochées. */
export const Jours = ({ n, cols = 7, rows = 2, c = 100, word }: { n: number; cols?: number; rows?: number; c?: number; word?: string }) => (
  <g transform={`translate(${-cols * c / 2} ${-rows * c / 2})`}>
    {new Array(cols * rows).fill(0).map((_, i) => {
      const x = (i % cols) * c, y = Math.floor(i / cols) * c;
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={5} y={5} width={c - 10} height={c - 10} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} />
          {i < n && (word ? <text x={c / 2} y={c * 0.62} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={c * 0.26} fill={ACCENT}>{word}</text>
            : <Ink d={`M${c * 0.26} ${c * 0.5} l${c * 0.18} ${c * 0.2} l${c * 0.3} ${-c * 0.4}`} width={9} color={ACCENT} />)}
        </g>
      );
    })}
  </g>
);
/** Masque souriant tenu devant le visage. */
export const Masque = ({ p = 1 }: { p?: number }) => <g><Ink d="M-104 -66 q104 -44 208 0 q18 112 -104 160 q-122 -48 -104 -160 z" width={8} fill="#FBF3DF" p={p} /><Ink d="M-58 -16 q18 -20 36 0 M22 -16 q18 -20 36 0 M-50 26 q50 54 100 0" width={8} p={p} /></g>;
export const Nuage = ({ dark = false, rain = 0 }: { dark?: boolean; rain?: number }) => {
  const t = useT();
  return (
    <g>
      <Ink d="M-120 30 q-50 0 -46 -46 q4 -44 54 -42 q14 -56 82 -50 q56 -40 108 12 q60 -6 70 52 q44 20 20 60 z" fill={dark ? "#55535c" : PAPER} width={8} />
      {rain > 0 && [-80, -25, 30, 85].map((x, i) => { const c = (t * 0.9 + i * 0.27) % 1; return <line key={x} x1={x} y1={52 + c * 110} x2={x - 8} y2={82 + c * 110} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={(1 - c) * rain} />; })}
    </g>
  );
};
export const Cerveau = ({ color = INK }: { color?: string }) => <Ink d="M0 -110 q-60 -30 -100 10 q-60 0 -60 60 q-40 40 0 90 q10 60 80 50 q40 30 80 0 q40 30 80 0 q70 10 80 -50 q40 -50 0 -90 q0 -60 -60 -60 q-40 -40 -100 -10 z M0 -110 v210 M-90 -40 q30 10 40 40 M90 -40 q-30 10 -40 40 M-130 40 q40 -10 60 20 M130 40 q-40 -10 -60 20" width={4} color={color} fill={PAPER} />;
export const Ampoule = ({ on }: { on: number }) => (
  <g>
    <circle r={300} cy={-40} fill={LIGHT} opacity={0.16 * on} /><circle r={190} cy={-40} fill={LIGHT} opacity={0.22 * on} />
    <Ink d="M0 -130 a92 92 0 0 1 52 168 v34 h-104 v-34 a92 92 0 0 1 52 -168 z M-42 92 h84 M-32 116 h64 M-24 30 q10 -60 24 -20 q14 -40 24 20" width={8} fill={on > 0.6 ? LIGHT : on > 0.05 ? "#F7EBCB" : PAPER} />
  </g>
);
export const Inter = ({ on = false }: { on?: boolean }) => <g><rect x={-80} y={-110} width={160} height={220} rx={24} fill={PAPER} stroke={INK} strokeWidth={9} /><rect x={-36} y={-66} width={72} height={132} rx={14} fill={PAPER} stroke={INK} strokeWidth={7} /><rect x={-26} y={on ? -56 : 2} width={52} height={54} rx={10} fill={on ? ACCENT : INK} /></g>;
export const Porte = ({ open = 0, w = 260, h = 540 }: { open?: number; w?: number; h?: number }) => {
  const k = w * (1 - open * 0.72);
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill={open > 0.02 ? "#FBE9BE" : PAPER} stroke={INK} strokeWidth={9} />
      <Ink d={`M${-w / 2} ${-h} L${-w / 2 + k} ${-h + open * 40} V${-open * 40} L${-w / 2} 0 z`} width={9} fill={PAPER} />
      <circle cx={-w / 2 + k - 28} cy={-h / 2} r={11} fill={INK} />
    </g>
  );
};
export const Fauteuil = ({ flip = false }: { flip?: boolean }) => <g transform={`scale(${flip ? -1 : 1} 1)`}><Ink d="M-120 -230 q-10 -40 30 -40 h40 q30 0 30 40 v150 h120 q30 0 30 30 v80 h-250 z M-110 30 v46 M112 30 v46" width={8} fill={PAPER} /></g>;
export const Chaise = () => <Ink d="M-60 -170 V120 M-60 0 H70 V120 M-60 -160 h16 M-60 -90 h16" width={9} />;
export const Papier = ({ lines = 4, w = 260, h = 330 }: { lines?: number; w?: number; h?: number }) => <Ink d={`M${-w / 2} ${-h / 2} h${w} v${h} h${-w} z ${new Array(lines).fill(0).map((_, i) => `M${-w / 2 + 34} ${-h / 2 + 70 + i * 52} h${w - 68 - (i % 3 === 2 ? 60 : 0)}`).join(" ")}`} width={7} fill={PAPER} />;
export const Croix = ({ p = 1, w = 200, h = 60 }: { p?: number; w?: number; h?: number }) => <Ink d={`M${-w / 2} ${h / 2} L${w / 2} ${-h / 2}`} p={p} color={ACCENT} width={14} />;
export const Fleche = ({ x1, y1, x2, y2, p = 1, color = INK, bend = 0, width = 10 }: { x1: number; y1: number; x2: number; y2: number; p?: number; color?: string; bend?: number; width?: number }) => {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const a = Math.atan2(y2 - my, x2 - mx);
  const c = (d: number) => `${x2 - Math.cos(a + d) * 40} ${y2 - Math.sin(a + d) * 40}`;
  return <g><Ink d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} p={p} color={color} width={width} />{p > 0.95 && <Ink d={`M${c(0.5)} L${x2} ${y2} L${c(-0.5)}`} color={color} width={width} />}</g>;
};
export const Reveil = ({ time, red = false }: { time: string; red?: boolean }) => <g><rect x={-170} y={-84} width={340} height={168} rx={26} fill={PAPER} stroke={INK} strokeWidth={10} /><Ink d="M-110 84 l-14 26 M110 84 l14 26" width={9} /><text y={42} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={130} fill={red ? ACCENT : INK}>{time}</text></g>;
export const Carte3114 = () => (
  <g>
    <rect x={-430} y={-170} width={860} height={340} rx={40} fill={PAPER} stroke={ACCENT} strokeWidth={12} />
    <text y={30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={170} fill={ACCENT}>3114</text>
    <text y={112} textAnchor="middle" fontFamily="sans-serif" fontWeight={600} fontSize={46} fill={INK}>gratuit · 24h/24 · 7j/7</text>
  </g>
);

// ---------- La chambre (repère écran, sol à y = 790) ----------
/** volets 0 = fermés, 1 = ouverts. */
export const Chambre = ({ volets = 1, guitare = 0, sun = 0, children }: { volets?: number; guitare?: number; sun?: number; children?: React.ReactNode }) => (
  <g>
    <Ink d="M120 790 H1800" width={7} />
    {/* fenêtre */}
    <rect x={330} y={200} width={330} height={330} fill={volets > 0.5 ? "#FCEFC9" : "#4a4954"} stroke={INK} strokeWidth={9} opacity={volets > 0.5 ? 1 : 0.9} />
    <Ink d="M495 200 v330 M330 365 h330 M300 540 h390" width={7} />
    {volets < 0.98 && [0, 1].map((i) => {
      const w = 165 * (1 - volets * 0.8);
      const x = i ? 660 - w : 330;
      return <g key={i}><rect x={x} y={200} width={w} height={330} fill="#CFC6B6" stroke={INK} strokeWidth={8} /><Ink d={new Array(9).fill(0).map((_, k) => `M${x + 14} ${230 + k * 34} h${Math.max(4, w - 28)}`).join(" ")} width={4} /></g>;
    })}
    {sun > 0 && <path d="M335 535 L655 535 L900 785 L420 785 z" fill={LIGHT} opacity={0.32 * sun} />}
    {/* lit */}
    <Ink d="M900 790 V640 h640 V790 M1540 790 V500 M900 690 h640" width={9} fill={PAPER} />
    <Ink d="M1370 640 q-14 -62 50 -62 h70 q46 0 46 62" width={7} fill={PAPER} />
    <Ink d="M900 640 q30 -34 110 -18 q100 -26 200 0 q90 -20 160 18 v44 h-470 z" width={7} fill="#EADFCB" />
    {/* guitare */}
    <G x={1690} y={650} s={0.8} r={9}><Guitare dust={guitare} /></G>
    {children}
  </g>
);
/** Fil de téléphone entre deux têtes. */
export const Fil = ({ x1, x2, y, t, tangle = 0 }: { x1: number; x2: number; y: number; t: number; tangle?: number }) => {
  const n = 40, pts = new Array(n + 1).fill(0).map((_, i) => { const u = i / n; return `${x1 + (x2 - x1) * u} ${y + Math.sin(u * Math.PI) * 60 + Math.sin(u * 26 + t * 2) * (8 + tangle * 26) * Math.sin(u * Math.PI)}`; });
  return <Ink d={`M${pts.join(" L")}`} width={7} />;
};
/** Ombre de Plume (la petite voix) : même silhouette, grise, sans être menaçante. */
export const Ombre = ({ o = 0.55, mouth = "flat" as Mouth }: { o?: number; mouth?: Mouth }) => (
  <g opacity={o}><path d={circle(0, 0, 100)} fill="#55535c" /><path d="M0 100 Q-60 330 -80 480 H80 Q60 330 0 100" fill="#55535c" />
    <circle cx={-36} cy={-10} r={12} fill={PAPER} /><circle cx={36} cy={-10} r={12} fill={PAPER} />
    <Ink d={mouth === "o" ? circle(0, 42, 14) : "M-22 42 h44"} width={7} color={PAPER} /></g>
);
export const Doigt = () => <Ink d="M-34 260 V20 q0 -40 34 -40 q34 0 34 40 V260 M-16 14 q16 -16 32 0" width={9} fill={PAPER} />;
export { draw };
