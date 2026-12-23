// Personnages, décors et objets de la vidéo longue « la dépression des hommes » (Tom, Lou, Inès).
// Dessins centrés sur (0, 0) sauf indication. Même univers Carnet que Plume.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, circle, GREY, HAND, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { Head, type Brows, type Eyes, type Mouth } from "../film2/cast";
import { Visage } from "../long/props";
import { norm, Tx } from "../long/engine";
import type { VOData } from "../short/voshort";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const GRIS = "#55535c";
export const CRAYON_BLEU = "#3d6fb6";

// ---------- Visages ----------
export type Who2 = "tom" | "lou" | "ines" | "doc" | "psy" | "collegue" | "plume" | "pere";
export type Face2 = { eyes?: Eyes; brows?: Brows | "angry"; mouth?: Mouth | "shout"; look?: [number, number]; blush?: number; sweat?: number; tear?: number };

const Hair2 = ({ who }: { who: Who2 }) => {
  if (who === "tom") return (
    <>
      <Ink d="M-92 -42 q-6 -40 20 -58 l4 -22 l16 16 l10 -26 l16 22 l14 -28 l14 26 l16 -24 l12 26 l18 -16 l2 24 q26 18 22 60 q-30 -34 -88 -34 q-56 0 -76 34 z" width={7} fill={INK} />
      {[[-46, 72], [-30, 82], [-12, 88], [8, 88], [26, 84], [44, 74], [-56, 58], [56, 58], [-20, 76], [18, 76]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.2} fill={INK} />)}
    </>
  );
  if (who === "lou") return (
    <>
      <Ink d="M-96 -20 q-4 -86 96 -84 q100 -2 96 84 q-34 -40 -96 -42 q-62 2 -96 42 z" width={7} fill={INK} />
      <Ink d={`${circle(-118, -6, 30)} ${circle(118, -6, 30)}`} width={7} fill={INK} />
      <Ink d="M-100 -22 l-8 -14 l16 4 z M100 -22 l8 -14 l-16 4 z" width={6} color={ACCENT} fill={ACCENT} />
    </>
  );
  if (who === "ines") return <Ink d="M-104 70 q-30 -180 104 -182 q134 2 104 182 q-14 -60 -24 -104 q-40 -40 -80 -30 q-60 20 -84 -6 q-14 60 -20 140 z" width={7} fill={INK} />;
  if (who === "collegue") return <Ink d="M-100 -40 q0 -90 100 -90 q100 0 100 90 h-200 z M-110 -40 h220" width={8} fill="#E8D9A8" />;
  if (who === "pere") return <><Ink d="M-34 24 q18 -16 34 -2 q16 -14 34 2" width={10} /><Ink d="M-96 -30 q-6 -16 2 -34 M96 -30 q6 -16 -2 -34" width={9} /></>;
  return null;
};

/** Tête (rayon 100). brows « angry », mouth « shout » en plus des expressions de Plume. */
export const Face = ({ who = "tom", tear = 0, brows = "none", mouth = "flat", ...f }: Face2 & { who?: Who2 }) => {
  if (who === "plume" || who === "doc" || who === "psy") return <Visage who={who} tear={tear} brows={brows === "angry" ? "worried" : brows} mouth={mouth === "shout" ? "o" : mouth} {...f} />;
  const s = who === "lou" ? 0.86 : 1;
  return (
    <g transform={`scale(${s})`}>
      <Head {...f} brows={brows === "angry" ? "none" : brows} mouth={mouth === "shout" ? "yawn" : mouth} />
      {brows === "angry" && <Ink d="M-66 -62 L-14 -44 M14 -44 L66 -62" width={9} />}
      <Hair2 who={who} />
      {tear > 0 && <Ink d={`M46 ${8 + tear * 46} q-14 22 0 30 q14 -8 0 -30 z`} width={5} fill={PAPER} opacity={Math.min(1, tear * 4)} />}
    </g>
  );
};

/** Personnage entier : tête en (0,0), pieds à y = 480 (debout) ; assis : bassin à 330, pieds à 470.
 *  Lou est plus petite : utiliser s ≈ 0.5. */
export type Arms = "down" | "up" | "front" | "hip" | "fists" | "hold" | "reach" | "back" | "hug" | "wheel";
export const Perso = ({ who = "tom", x = 0, y = 0, s = 0.75, flip = false, sit = false, walk = 0, arms = "down", slump = 0, kneel = false, children, ...f }: Face2 & {
  who?: Who2; x?: number; y?: number; s?: number; flip?: boolean; sit?: boolean; walk?: number; arms?: Arms; slump?: number; kneel?: boolean; children?: React.ReactNode;
}) => {
  const A = {
    down: "M0 180 L74 290 M0 180 L-74 290",
    up: "M0 180 L96 90 M0 180 L-96 90",
    front: "M0 180 L60 270 L130 262 M0 180 L20 280 L112 292",
    hip: "M0 180 L80 220 L30 300 M0 180 L-74 290",
    fists: "M0 180 L70 250 L90 300 M0 180 L-70 250 L-90 300",
    hold: "M0 180 L80 250 L140 210 M0 180 L-60 260 L40 250",
    reach: "M0 180 L150 170 M0 180 L-74 290",
    back: "M0 180 L50 250 L-10 300 M0 180 L-74 290",
    hug: "M0 180 L90 230 L150 200 M0 180 L60 240 L130 230",
    wheel: "M0 180 L110 200 L150 150 M0 180 L90 230 L150 210",
  }[arms];
  const l = Math.sin(walk) * 46;
  const legs = kneel ? "M0 330 L60 420 L-20 470 M0 330 L40 440 L-40 470" : sit ? "M0 330 L125 340 L125 470 M0 330 L100 352 L100 470" : `M0 330 L${26 + l} 480 M0 330 L${-26 - l} 480`;
  const fists = arms === "fists" ? <><circle cx={90} cy={306} r={16} fill={INK} /><circle cx={-90} cy={306} r={16} fill={INK} /></> : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <Ink d={`M${slump * 20} 100 Q${-slump * 26} 220 0 330 ${legs} ${A}`} width={9} />
      {fists}
      {children}
      <g transform={`translate(${slump * 20} ${slump * 22}) rotate(${slump * 9}) scale(${flip ? -1 : 1} 1)`}><Face who={who} {...f} /></g>
    </g>
  );
};

// ---------- Objets ----------
/** Verre de lait. `tip` 0–1 : il bascule ; `broken` : éclats et flaque. */
export const Verre = ({ tip = 0, broken = 0 }: { tip?: number; broken?: number }) => {
  if (broken > 0) return (
    <g>
      <Ink d="M-210 30 q-30 -40 40 -46 q40 -30 110 -10 q70 -26 140 0 q80 -6 70 40 q30 34 -60 36 q-80 20 -170 4 q-120 10 -130 -24 z" width={6} fill="#FFFFFF" opacity={Math.min(1, broken * 2)} />
      {[[-150, -60, -30], [-40, -110, 20], [90, -80, 60], [170, -40, -50], [20, -30, 10], [-100, 0, 80]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x * (0.6 + 0.4 * broken)} ${y * (0.6 + 0.4 * broken)}) rotate(${r})`}><Ink d="M-16 -22 L18 -8 L4 22 z" width={5} fill="#EEF3F6" /></g>
      ))}
    </g>
  );
  return (
    <g transform={`rotate(${tip * 100})`}>
      <path d="M-46 -60 L-38 70 h76 L46 -60 z" fill="#FFFFFF" />
      <Ink d="M-56 -120 L-42 80 h84 L56 -120" width={8} />
      <Ink d="M-48 -60 h96" width={5} />
    </g>
  );
};
export const Canette = ({ open = false }: { open?: boolean }) => (
  <g>
    <Ink d="M-46 -100 q0 -16 16 -18 h60 q16 2 16 18 V100 q0 14 -16 14 h-60 q-16 0 -16 -14 z M-46 -70 h92 M-46 70 h92" width={7} fill={PAPER} />
    {open && <Ink d="M-10 -118 q10 -16 24 0" width={5} />}
  </g>
);
export const Tumbler = ({ level = 0.5 }: { level?: number }) => (
  <g>
    <path d={`M-52 ${80 - 120 * level} L-48 80 h96 L52 ${80 - 120 * level} z`} fill="#C98A3D" opacity={0.75} />
    <Ink d="M-60 -60 L-48 80 h96 L60 -60" width={8} />
  </g>
);
/** Livre de l'ours. */
export const Livre = ({ open = 0, dust = 0 }: { open?: number; dust?: number }) => (
  <g>
    <Ink d="M-150 -110 h300 v220 h-300 z M-150 -110 v220" width={8} fill="#E9DEC6" />
    <Ink d={`${circle(0, -4, 52)} ${circle(-40, -50, 18)} ${circle(40, -50, 18)}`} width={6} fill={PAPER} />
    <circle cx={-16} cy={-12} r={6} fill={INK} /><circle cx={16} cy={-12} r={6} fill={INK} />
    <Ink d="M-8 10 q8 8 16 0 M0 4 v6" width={5} />
    <Ink d="M-110 84 h220" width={5} />
    {open > 0 && <Ink d={`M0 -110 Q${-160 * open} -120 ${-300 * open} -110 V110 Q${-160 * open} 100 0 110`} width={7} fill={PAPER} />}
    {dust > 0 && [[-120, -120], [-40, -124], [60, -118], [120, -124]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={GREY} opacity={dust} />)}
  </g>
);
/** Dessin d'enfant au feutre sur une feuille. kind : famille au soleil, papa sous le nuage, papa au soleil + parapluie. */
export const Dessin = ({ kind, w = 420, h = 320, p = 1 }: { kind: "soleil" | "nuage" | "fin"; w?: number; h?: number; p?: number }) => {
  const t = useT();
  const papa = (x: number, mouth: "up" | "down") => (
    <g transform={`translate(${x} 40)`}>
      <Ink d={`${circle(0, -60, 30)} M0 -30 V40 M0 40 l-26 54 M0 40 l26 54 M0 -10 l-40 30 M0 -10 l40 30`} width={6} color={CRAYON_BLEU} p={p} />
      <Ink d="M-10 -66 h2 M10 -66 h2" width={7} color={CRAYON_BLEU} p={p} />
      <Ink d={mouth === "up" ? "M-12 -50 q12 12 24 0" : "M-12 -44 q12 -12 24 0"} width={5} color={CRAYON_BLEU} p={p} />
    </g>
  );
  const lou = <g transform="translate(90 70)"><Ink d={`${circle(0, -40, 22)} M0 -18 V30 M0 30 l-18 36 M0 30 l18 36 M0 -4 l-28 20 M0 -4 l28 20`} width={6} color={ACCENT} p={p} /><Ink d="M-8 -32 q8 8 16 0" width={4} color={ACCENT} p={p} /></g>;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#FFFDF7" stroke={INK} strokeWidth={5} />
      {kind === "soleil" && <><g transform="translate(130 -90)"><Ink d={`${circle(0, 0, 34)} M0 -54 v-20 M0 54 v20 M-54 0 h-20 M54 0 h20 M-40 -40 l-14 -14 M40 40 l14 14 M40 -40 l14 -14 M-40 40 l-14 14`} width={6} color={GRIS} p={p} /></g>{papa(-70, "up")}{lou}</>}
      {kind === "nuage" && (
        <>
          <g transform="translate(-60 -80)"><Ink d="M-100 30 q-40 0 -36 -36 q4 -36 44 -34 q12 -46 66 -40 q46 -32 88 10 q50 -4 56 42 q36 16 16 48 z" width={6} fill={GRIS} p={p} />
            {[-70, -30, 10, 50].map((x, i) => { const c = (t * 0.8 + i * 0.3) % 1; return <line key={x} x1={x} y1={50 + c * 40} x2={x - 6} y2={70 + c * 40} stroke={CRAYON_BLEU} strokeWidth={5} strokeLinecap="round" opacity={1 - c} />; })}</g>
          {papa(-60, "down")}
          <g transform="translate(130 80) scale(0.8)">{lou}</g>
        </>
      )}
      {kind === "fin" && (
        <>
          <g transform="translate(-60 -110)"><Ink d={`${circle(0, 0, 30)} M0 -46 v-16 M0 46 v16 M-46 0 h-16 M46 0 h16 M-34 -34 l-12 -12 M34 34 l12 12 M34 -34 l12 -12 M-34 34 l-12 12`} width={6} color="#E0A21B" fill={LIGHT} p={p} /></g>
          <g transform="translate(160 -120) scale(0.45)"><Ink d="M-100 30 q-40 0 -36 -36 q4 -36 44 -34 q12 -46 66 -40 q46 -32 88 10 q50 -4 56 42 q36 16 16 48 z" width={9} fill={GRIS} p={p} /></g>
          <g transform="translate(-60 -30)"><Ink d="M-60 0 q60 -60 120 0 z M0 0 v30" width={6} color={ACCENT} fill={PAPER} p={p} /></g>
          {papa(-60, "up")}
          {lou}
        </>
      )}
    </g>
  );
};
/** Frigo (repère : bas à y = 0, largeur 360, hauteur 680) avec des dessins aimantés. */
export const Frigo = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <Ink d="M-180 -680 h360 v680 h-360 z M-180 -440 h360 M150 -620 v100 M150 -400 v140" width={9} fill="#F3EEE4" />
    {children}
  </g>
);
/** Cuisine : sol à y = 800, plan de travail à gauche, table au centre-droit. */
export const Cuisine = ({ frigoX = 360, table = true, children }: { frigoX?: number; table?: boolean; children?: React.ReactNode }) => (
  <g>
    <Ink d="M100 800 H1820" width={7} />
    <Ink d="M600 800 V560 h520 V800 M600 600 h520 M860 600 v200 M820 700 h20 M880 700 h20" width={8} fill={PAPER} />
    <Ink d="M640 320 h440 v120 h-440 z M860 320 v120" width={7} fill={PAPER} />
    {table && <Ink d="M1240 640 h480 M1270 640 V800 M1690 640 V800" width={9} />}
    <g transform={`translate(${frigoX} 800)`}><Frigo /></g>
    {children}
  </g>
);
/** Plusieurs dessins d'enfant aimantés sur la porte du frigo (repère frigo). */
export const DessinsFrigo = ({ last }: { last?: "nuage" | "fin" | null }) => (
  <g>
    <g transform="translate(-70 -560) rotate(-6) scale(0.28)"><Dessin kind="soleil" /></g>
    <g transform="translate(70 -590) rotate(5) scale(0.22)"><Dessin kind="soleil" /></g>
    {last && <g transform="translate(0 -330) rotate(-3) scale(0.5)"><Dessin kind={last} /></g>}
    {[[-70, -605], [70, -625], [0, -405]].map(([x, y], i) => (i < 2 || last) && <circle key={i} cx={x} cy={y} r={9} fill={ACCENT} />)}
  </g>
);
/** Chambre de Lou : sol à 800, lit d'enfant, lampe de chevet (`lamp` 0–1), fenêtre de nuit. */
export const ChambreLou = ({ lamp = 0, night = 1, children }: { lamp?: number; night?: number; children?: React.ReactNode }) => (
  <g>
    <Ink d="M100 800 H1820" width={7} />
    <rect x={1380} y={220} width={260} height={260} fill={night > 0.5 ? "#4a4954" : "#FCEFC9"} stroke={INK} strokeWidth={8} />
    <Ink d="M1510 220 v260 M1380 350 h260" width={6} />
    {night > 0.5 && <Ink d="M1590 260 a26 26 0 1 0 22 40 a20 20 0 1 1 -22 -40 z" width={5} fill={PAPER} />}
    <Ink d="M620 800 V660 h560 V800 M620 800 V560 M1180 800 V610 M620 700 h560" width={9} fill={PAPER} />
    <Ink d="M650 660 q-10 -50 40 -50 h70 q40 0 40 50" width={7} fill={PAPER} />
    <Ink d="M300 800 V650 h180 V800 M300 710 h180" width={8} fill={PAPER} />
    <circle cx={390} cy={470} r={260 * lamp} fill={LIGHT} opacity={0.16 * lamp} />
    <Ink d="M390 650 V560 M340 560 h100 l-24 -70 h-52 z" width={7} fill={lamp > 0.5 ? "#FBE9BE" : PAPER} />
    {children}
  </g>
);
/** Salle de contrôle du cerveau : sirène (alarme) et levier (frein). */
export const Sirene = ({ on = 0, size = 1 }: { on?: number; size?: number }) => (
  <g transform={`scale(${size})`}>
    {on > 0 && [0, 1, 2].map((i) => <Ink key={i} d={`M${-140 - i * 34} ${-90 - i * 20} q-20 50 0 100 M${140 + i * 34} ${-90 - i * 20} q20 50 0 100`} width={7} color={ACCENT} opacity={on * (1 - i * 0.25)} />)}
    <Ink d="M-90 40 V-60 a90 90 0 0 1 180 0 V40 z M-120 40 h240 v40 h-240 z" width={9} fill={on > 0.5 ? ACCENT : PAPER} />
    <Ink d="M-50 -60 a50 50 0 0 1 40 -48" width={6} color={on > 0.5 ? PAPER : INK} />
  </g>
);
export const Levier = ({ down = 0, rust = 0 }: { down?: number; rust?: number }) => {
  const a = (-35 + down * 70) * Math.PI / 180;
  return (
    <g>
      <Ink d="M-120 60 h240 v40 h-240 z M-60 60 a60 60 0 0 1 120 0" width={9} fill={PAPER} />
      <Ink d={`M0 40 L${Math.sin(a) * 200} ${40 - Math.cos(a) * 200}`} width={14} />
      <circle cx={Math.sin(a) * 200} cy={40 - Math.cos(a) * 200} r={30} fill={ACCENT} stroke={INK} strokeWidth={8} />
      {rust > 0 && [[-80, 80], [40, 74], [90, 86], [-20, 90], [10, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8 + (i % 2) * 4} fill="#9a6a3a" opacity={rust} />)}
    </g>
  );
};
/** Compteur des 4 signes (repère écran, coin haut gauche). n cases cochées, `pulse` 0–1 = rebond, `q` = « ? » sur la 4e. */
export const Cases = ({ n, q = true, hi = -1 }: { n: number; q?: boolean; hi?: number }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(${i * 92} 0) scale(${i === hi ? 1.25 : 1})`}>
        <rect x={-36} y={-36} width={72} height={72} rx={12} fill={PAPER} stroke={INK} strokeWidth={6} />
        {i < n && <Ink d="M-20 0 l14 16 l26 -32" width={9} color={ACCENT} />}
        {i >= n && i === 3 && q && <text y={22} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={64} fill={ACCENT}>?</text>}
      </g>
    ))}
  </g>
);
/** Couche écran du compteur : keys = [instant absolu (s), nombre de cases] ; caché avant la 1re clé ou si n < 0. */
export const CasesHud = ({ keys }: { keys: [number, number][] }) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = f / fps;
  let i = -1;
  keys.forEach((k, j) => { if (t >= k[0]) i = j; });
  if (i < 0 || keys[i][1] < 0) return null;
  const lt = t - keys[i][0];
  const changed = i > 0 && keys[i - 1][1] !== keys[i][1] && keys[i - 1][1] >= 0;
  const hi = changed ? keys[i][1] - 1 : -1;
  const pop = changed ? 1 + 0.25 * Math.exp(-lt * 5) * Math.cos(lt * 14) : interpolate(lt, [0, 0.3], [0.6, 1], clamp);
  return (
    <svg width={width} height={height} style={{ position: "absolute", inset: 0 }} opacity={i === 0 || keys[i - 1][1] < 0 ? interpolate(lt, [0, 0.3], [0, 1], clamp) : 1}>
      <g transform={`translate(150 120) scale(${0.85})`}>
        <Cases n={keys[i][1]} hi={lt < 0.6 ? hi : -1} />
      </g>
      {changed && lt < 0.6 && <g transform={`translate(${150 + hi * 78} 120) scale(${pop})`} />}
    </svg>
  );
};
/** Instant (s, dans la voix) du mot w de la phrase si. */
export const wt = (VO: VOData, si: number, w?: string, nth = 0) => {
  const s = VO.sentences[si];
  if (!w) return s.start;
  const hits = s.words.filter((x) => norm(x.word) === norm(w));
  const h2 = hits.length ? hits : s.words.filter((x) => norm(x.word).includes(norm(w)));
  if (!h2.length) throw new Error(`« ${w} » absent de la phrase ${si}`);
  return (h2[nth] ?? h2[h2.length - 1]).start;
};
export const Voiture = ({ t = 0 }: { t?: number }) => (
  <g>
    <Ink d="M-520 120 V-40 q0 -30 30 -40 l140 -60 h420 l150 70 q40 10 40 50 V120 z M-300 -140 l-40 90 h300 v-90 M20 -140 v90 h260 l-90 -90" width={9} fill={PAPER} />
    <Ink d={`${circle(-330, 130, 66)} ${circle(330, 130, 66)}`} width={9} fill={PAPER} />
    <g transform={`rotate(${t * 200}, -330, 130)`}><Ink d="M-330 90 v80 M-370 130 h80" width={6} /></g>
  </g>
);
export const Volant = () => <Ink d={`${circle(0, 0, 150)} ${circle(0, 0, 40)} M-40 0 H-150 M40 0 H150 M0 40 V150`} width={14} fill="none" />;
export const Bureau = ({ lamp = 1 }: { lamp?: number }) => (
  <g>
    <circle cx={1100} cy={420} r={330} fill={LIGHT} opacity={0.12 * lamp} />
    <Ink d="M600 800 V600 h760 V800 M640 600 V800 M1320 600 V800" width={9} />
    <Ink d="M780 600 V420 h300 v180 M930 600 v-10 M780 420 h300 z" width={8} fill="#FFFDF7" />
    <Ink d="M1220 600 v-150 l-60 -80 M1120 370 h90 l-30 -50 h-40 z" width={7} fill={lamp > 0.5 ? "#FBE9BE" : PAPER} />
    <Ink d="M1240 520 h60 v80 h-60 z M1240 560 h60" width={6} fill={PAPER} />
  </g>
);
/** Casque de chantier. */
export const Casque = () => <Ink d="M-110 10 q0 -110 110 -110 q110 0 110 110 z M-130 10 h260 v18 h-260 z M0 -100 v-10" width={8} fill="#E8D9A8" />;
/** Cocotte sur la tête (couvercle) : `steam` 0–1 vapeur bloquée. */
export const Couvercle = ({ steam = 0 }: { steam?: number }) => (
  <g>
    <Ink d="M-120 -96 q120 -60 240 0 z M-20 -128 h40 v-20 h-40 z" width={8} fill="#BFB8AC" />
    {steam > 0 && [-60, 0, 60].map((x, i) => <Ink key={x} d={`M${x} -140 q-14 -20 0 -40 q14 -20 0 -40`} width={6} color={GREY} opacity={steam * (0.5 + 0.2 * i)} />)}
  </g>
);
export const Radar = ({ a = 0 }: { a?: number }) => (
  <g>
    {[80, 160, 240].map((r) => <Ink key={r} d={circle(0, 0, r)} width={5} color={GREY} />)}
    <path d={`M0 0 L${Math.sin(a) * 240} ${-Math.cos(a) * 240} A240 240 0 0 0 ${Math.sin(a - 0.6) * 240} ${-Math.cos(a - 0.6) * 240} z`} fill={ACCENT} opacity={0.18} />
    <Ink d={`M0 0 L${Math.sin(a) * 240} ${-Math.cos(a) * 240}`} width={7} color={ACCENT} />
  </g>
);
/** Pile de dossiers (n feuilles). */
export const Pile = ({ n, label, color = INK }: { n: number; label?: string; color?: string }) => (
  <g>
    {new Array(n).fill(0).map((_, i) => <rect key={i} x={-90 + (i % 2) * 6} y={-i * 22 - 20} width={180} height={20} rx={4} fill={PAPER} stroke={color} strokeWidth={5} />)}
    {label && <Tx x={0} y={70} text={label} size={52} />}
  </g>
);
export const Agenda = ({ text }: { text: string }) => (
  <g>
    <Ink d="M-220 -150 h440 v300 h-440 z M-220 -90 h440 M-130 -170 v40 M130 -170 v40" width={8} fill={PAPER} />
    <Tx x={0} y={20} text={text} size={50} halo={false} />
  </g>
);
export const Tasse = () => <Ink d="M-40 -40 h80 v70 q0 30 -30 30 h-20 q-30 0 -30 -30 z M40 -20 q30 0 30 20 q0 20 -30 20" width={7} fill={PAPER} />;
export const Velo = ({ t = 0 }: { t?: number }) => (
  <g>
    <Ink d={`${circle(-120, 60, 70)} ${circle(120, 60, 70)} M-120 60 L-20 60 L60 -40 L-60 -40 L-20 60 M60 -40 L120 60 M-60 -40 l-10 -30 h40 M60 -40 l10 -40 h30`} width={7} />
    <g transform={`rotate(${t * 300} -120 60)`}><Ink d="M-120 0 v120 M-180 60 h120" width={4} /></g>
    <g transform={`rotate(${t * 300} 120 60)`}><Ink d="M120 0 v120 M60 60 h120" width={4} /></g>
  </g>
);
export const Telephone = () => <Ink d="M-60 -110 h120 q16 0 16 16 v188 q0 16 -16 16 h-120 q-16 0 -16 -16 v-188 q0 -16 16 -16 z M-30 96 h60" width={8} fill={PAPER} />;
export const Boite = () => <Ink d="M-90 -50 h180 v100 h-180 z M-90 -20 h180 M-20 -50 v-20 h40 v20" width={7} fill={PAPER} />;
export const Pilule = () => <Ink d="M-70 -24 h140 a24 24 0 0 1 0 48 h-140 a24 24 0 0 1 0 -48 z M0 -24 v48" width={7} fill={PAPER} />;
export { circle, ACCENT, INK, PAPER, GREY, LIGHT, HAND, Ink };
