// Personnages, décors et objets de la vidéo longue « la dépression post-partum » (Clara, Noé, Malik, Sarah, Anne).
// Même univers Carnet que Plume et Tom. Dessins centrés sur (0, 0) sauf indication.
import React from "react";
import { interpolate } from "remotion";
import { ACCENT, circle, GREY, HAND, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { Head, type Brows, type Eyes, type Mouth } from "../film2/cast";
import { Tx } from "../long/engine";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const GRIS = "#55535c";
export const ROSE = "#F4C4CF";
export const NUIT = "#2b2f45";
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), K = Math.max(0, Math.min(1, k));
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * K)).join(",")})`;
};
export { mix };

// ---------- Visages ----------
export type WhoP = "clara" | "malik" | "sarah" | "anne" | "mere" | "oncle" | "voisine" | "collegue";
export type FaceP = { eyes?: Eyes; brows?: Brows; mouth?: Mouth | "fake" | "cry"; look?: [number, number]; blush?: number; sweat?: number; tear?: number; messy?: number };

const Hair = ({ who, messy = 0 }: { who: WhoP; messy?: number }) => {
  if (who === "clara") return (
    <>
      <Ink d={`M${30 + messy * 8} -120 a40 40 0 1 0 0.1 0`} width={7} fill={INK} />
      <Ink d="M8 -176 L58 -72" width={8} color="#C98A3D" />
      <Ink d="M-98 -16 q0 -100 98 -100 q98 0 98 100 q-34 -56 -98 -58 q-50 2 -76 26 q-10 10 -22 32 z" width={7} fill={INK} />
      {messy > 0 && <Ink d="M-92 -20 q-30 46 -10 96 M94 -24 q26 40 8 86 M-70 -60 q-30 -10 -50 14" width={5} opacity={Math.min(1, messy)} />}
    </>
  );
  if (who === "malik") return (
    <>
      {[-78, -52, -26, 0, 26, 52, 78].map((x, i) => <circle key={x} cx={x} cy={-86 + Math.abs(x) * 0.36 - (i % 2) * 8} r={24} fill={INK} />)}
      <Ink d="M-74 30 q74 104 148 0" width={6} />
      {[[-54, 66], [-30, 82], [-6, 90], [18, 88], [42, 78], [60, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.6} fill={INK} />)}
    </>
  );
  if (who === "sarah") return (
    <>
      <Ink d="M-102 120 q-34 -220 102 -224 q136 4 102 224 h-26 q-4 -112 -18 -164 q-60 16 -116 0 q-14 52 -18 164 z" width={7} fill="#7a4b2a" />
      <Ink d="M-80 -60 q40 -30 80 -10 q40 -24 80 6" width={6} />
    </>
  );
  if (who === "anne") return (
    <>
      <Ink d="M-112 54 q-26 -176 112 -176 q138 0 112 176 h-30 q2 -76 -36 -112 q-46 22 -118 0 q-36 34 -36 112 z" width={7} fill="#9b98a0" />
      <Ink d={`${circle(-36, -10, 28)} ${circle(36, -10, 28)} M-8 -10 h16 M-64 -14 l-34 -8 M64 -14 l34 -8`} width={6} />
    </>
  );
  if (who === "mere") return (
    <>
      {[-84, -56, -28, 0, 28, 56, 84].map((x) => <circle key={x} cx={x} cy={-84 + Math.abs(x) * 0.3} r={26} fill="#c9c6cc" stroke={INK} strokeWidth={5} />)}
      <Ink d={`${circle(-36, -10, 26)} ${circle(36, -10, 26)} M-10 -10 h20`} width={5} />
    </>
  );
  if (who === "oncle") return (
    <>
      <Ink d="M-96 -30 q-6 -20 2 -36 M96 -30 q6 -20 -2 -36" width={9} />
      <Ink d="M-44 26 q22 -16 44 0 q22 -16 44 0" width={10} />
    </>
  );
  if (who === "voisine") return <>{[-90, -60, -30, 0, 30, 60, 90, -100, 100].map((x, i) => <circle key={i} cx={x} cy={i > 6 ? 0 : -86 + Math.abs(x) * 0.34} r={30} fill="#a77548" stroke={INK} strokeWidth={5} />)}</>;
  if (who === "collegue") return <Ink d="M-96 -30 q0 -96 96 -96 q96 0 96 96 q-20 -44 -96 -46 q-76 2 -96 46 z" width={7} fill="#E8D9A8" />;
  return null;
};

/** Tête (rayon 100). mouth « fake » = sourire dessiné par-dessus une bouche plate ; « cry » = bouche ouverte qui pleure. */
export const FaceP = ({ who = "clara", tear = 0, mouth = "flat", messy = 0, ...f }: FaceP & { who?: WhoP }) => {
  const t = useT();
  return (
    <g>
      {who === "clara" || who === "sarah" || who === "anne" ? <g><Hair who={who} messy={messy} /></g> : null}
      <Head {...f} mouth={mouth === "fake" ? "flat" : mouth === "cry" ? "wavy" : mouth} />
      {who !== "clara" && who !== "sarah" && who !== "anne" && <Hair who={who} />}
      {mouth === "fake" && <Ink d="M-40 30 q40 34 80 0" width={6} color={ACCENT} opacity={0.75} />}
      {tear > 0 && [-40, 40].map((x, i) => {
        const c = (t * 0.7 + i * 0.5) % 1;
        return <Ink key={x} d={`M${x} ${10 + c * 70 * tear} q-12 20 0 28 q12 -8 0 -28 z`} width={5} fill="#d8e6f2" opacity={Math.min(1, tear * 3) * (1 - c * 0.6)} />;
      })}
    </g>
  );
};

// ---------- Le bébé ----------
/** Noé emmailloté (≈ 150 × 110), tête à gauche. mood : dort, calme, sourit, pleure. */
export const Bebe = ({ mood = "dort", s = 1 }: { mood?: "dort" | "calme" | "sourit" | "pleure"; s?: number }) => {
  const t = useT();
  const cry = mood === "pleure";
  const sh = cry ? Math.sin(t * 40) * 1.5 : 0;
  return (
    <g transform={`scale(${s}) translate(${sh} 0)`}>
      <Ink d="M-30 -40 q110 -30 130 20 q10 50 -60 66 q-70 10 -90 -20 z" width={7} fill="#EADFCB" />
      <Ink d="M-6 -28 q30 30 20 70 M30 -38 q20 40 6 80" width={5} />
      <Ink d={circle(-50, -6, 46)} width={7} fill={PAPER} />
      {mood === "dort" ? <Ink d="M-74 -10 q8 8 16 0 M-42 -10 q8 8 16 0" width={5} /> : cry ? <Ink d="M-76 -16 l14 6 M-38 -16 l-14 6" width={5} /> : <><circle cx={-66} cy={-10} r={5.5} fill={INK} /><circle cx={-34} cy={-10} r={5.5} fill={INK} /></>}
      {mood === "sourit" && <Ink d="M-64 10 q14 14 28 0" width={5} />}
      {mood === "calme" && <Ink d="M-56 14 h12" width={5} />}
      {mood === "dort" && <Ink d="M-54 14 h8" width={4} />}
      {cry && <Ink d="M-62 6 a12 14 0 1 0 24 0 a12 14 0 1 0 -24 0" width={5} fill={INK} />}
      {cry && [0, 1, 2].map((i) => <Ink key={i} d={`M${-110 - i * 18} ${-54 + i * 4} l-26 -18 M${-114 - i * 18} ${-6} l-34 0 M${-108 - i * 18} ${40 - i * 4} l-26 18`} width={6} color={ACCENT} opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 9 + i))} />)}
    </g>
  );
};
export const Couffin = ({ children }: { children?: React.ReactNode }) => (
  <g>
    {children && <g transform="translate(0 -60)">{children}</g>}
    <Ink d="M-170 -40 q0 120 170 120 q170 0 170 -120 z M-170 -40 h340 M-120 80 l-30 70 M120 80 l30 70" width={8} fill="#F1E6D2" />
    <Ink d="M-150 0 h300 M-140 30 h280" width={4} color={GREY} />
  </g>
);

// ---------- Personnage ----------
export type ArmsP = "down" | "cradle" | "face" | "phone" | "give" | "type" | "hip" | "up" | "reach" | "knees" | "hand" | "pen";
/** Personnage entier : tête en (0,0), pieds à y = 480 debout ; assis : bassin à 330. floor : assis par terre, genoux repliés.
 *  baby : Noé dans les bras (cradle). */
export const Pers = ({ who = "clara", x = 0, y = 0, s = 0.75, flip = false, sit = false, floor = false, walk = 0, arms = "down", slump = 0, baby, children, ...f }: FaceP & {
  who?: WhoP; x?: number; y?: number; s?: number; flip?: boolean; sit?: boolean; floor?: boolean; walk?: number; arms?: ArmsP; slump?: number; baby?: React.ComponentProps<typeof Bebe>["mood"]; children?: React.ReactNode;
}) => {
  const t = useT();
  const rock = arms === "cradle" ? Math.sin(t * 2.4) * 4 : 0;
  const A = {
    down: "M0 180 L66 250 L74 300 M0 180 L-66 250 L-74 300",
    cradle: "M0 180 L46 262 L140 236 M0 180 L-20 262 L120 276",
    face: "M0 180 L80 160 L46 40 M0 180 L-80 160 L-46 40",
    phone: "M0 180 L54 268 L70 200 M0 180 L-40 260 L60 214",
    give: "M0 180 L90 200 L170 186 M0 180 L-66 250 L-74 300",
    type: "M0 180 L60 270 L100 216 M0 180 L20 280 L88 230",
    hip: "M0 180 L80 220 L30 300 M0 180 L-66 250 L-74 300",
    up: "M0 180 L96 90 M0 180 L-96 90",
    reach: "M0 180 L150 170 M0 180 L-66 250 L-74 300",
    knees: "M0 180 L80 230 L140 260 M0 180 L60 240 L130 280",
    hand: "M0 180 L110 230 L170 250 M0 180 L-66 250 L-74 300",
    pen: "M0 180 L70 260 L140 250 M0 180 L-66 250 L-74 300",
  }[arms];
  const l = Math.sin(walk) * 46;
  const legs = floor ? "M0 330 L130 250 L150 360 M0 330 L120 280 L170 360" : sit ? "M0 330 L125 340 L125 470 M0 330 L100 352 L100 470" : `M0 330 L${26 + l} 480 M0 330 L${-26 - l} 480`;
  const dress = who === "clara" || who === "sarah" || who === "anne" || who === "mere" || who === "voisine";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {dress && !floor && !sit && <Ink d="M-6 150 L-70 330 h140 L6 150" width={7} fill={who === "anne" ? "#dfeaf0" : who === "clara" ? "#efe3cf" : "#e6dccb"} />}
      <Ink d={`M${slump * 20} 100 Q${-slump * 26} 220 0 330 ${legs} ${A}`} width={9} />
      {baby && arms === "cradle" && <g transform={`translate(${90} ${224}) rotate(${-8 + rock}) scale(${0.62})`}><Bebe mood={baby} /></g>}
      {children}
      <g transform={`translate(${slump * 20} ${slump * 22}) rotate(${slump * 9}) scale(${flip ? -1 : 1} 1)`}><FaceP who={who} {...f} /></g>
    </g>
  );
};

// ---------- Le petit nuage (fil rouge) ----------
/** gris 0 = rose (joie), 1 = gris, 2 = gris foncé qui pleut. sun 0–1 = nuage blanc avec soleil derrière. */
export const PetitNuage = ({ gris = 0, sun = 0, s = 1 }: { gris?: number; sun?: number; s?: number }) => {
  const t = useT();
  const col = sun > 0 ? mix(gris < 1 ? mix(ROSE, "#b9b6bd", gris) : mix("#b9b6bd", GRIS, gris - 1), "#FFFFFF", sun) : gris < 1 ? mix(ROSE, "#b9b6bd", gris) : mix("#b9b6bd", GRIS, gris - 1);
  const rain = sun > 0 ? 0 : Math.max(0, gris - 1.2) / 0.8;
  const bob = Math.sin(t * 1.3) * 5;
  return (
    <g transform={`translate(0 ${bob}) scale(${s})`}>
      {sun > 0 && <g transform="translate(70 -40)" opacity={sun}><Ink d={`${circle(0, 0, 56)} M0 -76 v-26 M76 0 h26 M54 -54 l18 -18 M-54 -54 l-18 -18 M54 54 l18 18`} width={7} color="#E0A21B" fill={LIGHT} /></g>}
      <Ink d="M-120 30 q-50 0 -46 -46 q4 -44 54 -42 q14 -56 82 -50 q56 -40 108 12 q60 -6 70 52 q44 20 20 60 z" fill={col} width={8} />
      {rain > 0 && [-80, -40, 0, 40, 80].map((x, i) => { const c = (t * 1.1 + i * 0.23) % 1; return <line key={x} x1={x} y1={50 + c * 130} x2={x - 9} y2={84 + c * 130} stroke="#5b7fa8" strokeWidth={6} strokeLinecap="round" opacity={(1 - c) * Math.min(1, rain)} />; })}
    </g>
  );
};

// ---------- Téléphone et SMS ----------
export type Sms = { txt: string; me?: boolean; o?: number };
/** Grand téléphone vertical (≈ 520 × 900). msgs : bulles (\n = retour à la ligne). draft : texte en cours ; dots : « … » de l'autre. */
export const SmsPhone = ({ name = "Sarah", msgs = [], draft, dots = false, lit = 1, time = "03:13", notif }: { name?: string; msgs?: Sms[]; draft?: string; dots?: boolean; lit?: number; time?: string; notif?: string }) => {
  const t = useT();
  let y = -250;
  return (
    <g>
      <rect x={-260} y={-450} width={520} height={900} rx={56} fill={lit > 0.5 ? "#FFFDF7" : "#2f2e36"} stroke={INK} strokeWidth={12} />
      <rect x={-60} y={-432} width={120} height={22} rx={11} fill={INK} />
      <g opacity={lit}>
        <Tx x={-214} y={-370} text={time} size={40} anchor="start" halo={false} />
        <Tx x={0} y={-300} text={name} size={66} halo={false} />
        <Ink d="M-226 -276 H226" width={4} color={GREY} />
        {notif && <g transform="translate(0 -180)"><rect x={-230} y={-60} width={460} height={130} rx={26} fill="#EADFCB" stroke={INK} strokeWidth={5} /><text y={-14} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={36} fill={GRIS}>{name}</text><text y={42} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={44} fill={INK}>{notif}</text></g>}
        {msgs.map((m, i) => {
          const L = m.txt.split("\n");
          const w = Math.min(430, 70 + Math.max(...L.map((l) => l.length)) * 22);
          const h = 30 + L.length * 52;
          const x = m.me ? 226 - w : -226;
          const y0 = y;
          y += h + 22;
          return (
            <g key={i} opacity={m.o ?? 1}>
              <rect x={x} y={y0} width={w} height={h} rx={26} fill={m.me ? "#cfe0f2" : "#ECE6DA"} stroke={INK} strokeWidth={5} />
              {L.map((l, k) => <text key={k} x={x + w / 2} y={y0 + 56 + k * 52} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={46} fill={INK}>{l}</text>)}
            </g>
          );
        })}
        {dots && <g transform={`translate(-150 ${y + 40})`}><rect x={-76} y={-40} width={152} height={80} rx={30} fill="#ECE6DA" stroke={INK} strokeWidth={5} />{[-36, 0, 36].map((x, i) => <circle key={x} cx={x} cy={-4 * Math.max(0, Math.sin(t * 8 - i * 0.9))} r={10} fill={GRIS} />)}</g>}
        <rect x={-226} y={330} width={452} height={84} rx={34} fill={PAPER} stroke={INK} strokeWidth={5} />
        <Tx x={-200} y={386} text={draft ?? ""} size={draft && draft.length > 22 ? 34 : 44} anchor="start" halo={false} />
        {draft !== undefined && Math.floor(t * 2) % 2 === 0 && <rect x={-196 + (draft.length * (draft.length > 22 ? 14.5 : 19))} y={346} width={5} height={50} fill={ACCENT} />}
      </g>
    </g>
  );
};
/** Texte tapé puis effacé : renvoie le brouillon visible à l'instant t. */
export const typing = (t: number, text: string, at: number, cps = 14, eraseAt?: number, ecps = 26) => {
  if (t < at) return "";
  const n = Math.min(text.length, Math.floor((t - at) * cps));
  if (eraseAt === undefined || t < eraseAt) return text.slice(0, n);
  return text.slice(0, Math.max(0, n - Math.floor((t - eraseAt) * ecps)));
};

// ---------- Objets ----------
/** Réveil numérique (largeur 340). */
export const Reveil = ({ time, red = false }: { time: string; red?: boolean }) => (
  <g>
    <rect x={-190} y={-100} width={380} height={200} rx={30} fill="#26252d" stroke={INK} strokeWidth={10} />
    <text y={48} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={700} fontSize={140} fill={red ? ACCENT : "#ff8a6a"} letterSpacing={-6}>{time}</text>
    <Ink d="M-120 100 l-16 26 M120 100 l16 26" width={9} />
  </g>
);
/** Machine à laver (repère : bas à y = 0, 340 × 400), hublot en (0, -190). */
export const Machine = ({ spin = 0 }: { spin?: number }) => (
  <g>
    <Ink d="M-170 -400 h340 v400 h-340 z M-170 -330 h340 M-130 -366 h80 M100 -366 a14 14 0 1 0 0.1 0" width={9} fill="#F3EEE4" />
    <Ink d={`${circle(0, -170, 120)} ${circle(0, -170, 90)}`} width={9} fill="#dfe8ee" />
    <g transform={`rotate(${spin * 360} 0 -170)`}><Ink d="M-50 -190 q50 -40 100 0 M-40 -140 q40 30 80 0" width={5} color={GREY} /></g>
  </g>
);
/** Salle de bains : carrelage, sol à y = 820, machine à x. */
export const SalleDeBain = ({ machineX = 820, children }: { machineX?: number; children?: React.ReactNode }) => (
  <g>
    {new Array(9).fill(0).map((_, i) => <Ink key={`h${i}`} d={`M100 ${100 + i * 80} H1820`} width={3} color="#cfc6b6" />)}
    {new Array(22).fill(0).map((_, i) => <Ink key={`v${i}`} d={`M${100 + i * 80} 100 V820`} width={3} color="#cfc6b6" />)}
    <Ink d="M100 820 H1820" width={8} />
    <Ink d="M1320 820 V620 h440 V820 M1340 620 q0 -40 40 -40" width={9} fill={PAPER} />
    <g transform={`translate(${machineX} 820)`}><Machine /></g>
    {children}
  </g>
);
/** Carnet des tétées (420 × 520). lines : entrées à gauche ; margin : mots dans la marge (n affichés), press 0–1 = trait plus épais. */
export const Carnet = ({ lines = [], margin = [], n = 99, press = 0, p = 1 }: { lines?: string[]; margin?: string[]; n?: number; press?: number; p?: number }) => (
  <g>
    <rect x={-210} y={-260} width={420} height={520} rx={10} fill="#FFFDF7" stroke={INK} strokeWidth={7} />
    {new Array(9).fill(0).map((_, i) => <line key={i} x1={-200} x2={200} y1={-190 + i * 52} y2={-190 + i * 52} stroke="#D8CFBF" strokeWidth={3} />)}
    <line x1={60} x2={60} y1={-250} y2={250} stroke="#E9A99A" strokeWidth={4} />
    {lines.map((l, i) => <text key={i} x={-190} y={-200 + i * 52} fontFamily={HAND} fontWeight={700} fontSize={38} fill={INK} opacity={p}>{l}</text>)}
    {margin.slice(0, n).map((m, i) => <text key={i} x={74} y={-196 + i * 52} fontFamily={HAND} fontWeight={700} fontSize={i === n - 1 ? 34 + press * 6 : 34} fill={i >= 2 ? ACCENT : GRIS} stroke={i >= 2 ? ACCENT : GRIS} strokeWidth={press * (i + 1) * 0.6}>{m}</text>)}
  </g>
);
export const CARNET_L = ["1h10 · G · 15 min", "3h05 · D · 20 min", "5h00 · G · 10 min", "7h20 · D · 25 min", "9h40 · G · 15 min", "12h10 · D · 20 min", "14h30 · G · 15 min", "17h00 · D · 25 min"];
export const CARNET_M = ["fatiguée", "fatiguée", "je n'y", "arrive pas", "les autres", "y arrivent"];
/** Calendrier (cols × rows cases de c px, centré). colorOf(i) -> couleur de la case i (ou null). */
export const Calendrier = ({ n = 42, cols = 7, c = 96, colorOf, mark }: { n?: number; cols?: number; c?: number; colorOf?: (i: number) => string | null; mark?: number }) => {
  const rows = Math.ceil(n / cols);
  const x0 = (-cols * c) / 2, y0 = (-rows * c) / 2;
  return (
    <g>
      <rect x={x0 - 20} y={y0 - 80} width={cols * c + 40} height={rows * c + 100} rx={18} fill={PAPER} stroke={INK} strokeWidth={8} />
      <Ink d={`M${x0 - 20} ${y0 - 14} h${cols * c + 40} M${x0 + c} ${y0 - 100} v40 M${x0 + cols * c - c} ${y0 - 100} v40`} width={7} />
      {new Array(n).fill(0).map((_, i) => {
        const x = x0 + (i % cols) * c, y = y0 + Math.floor(i / cols) * c;
        const col = colorOf?.(i);
        return <g key={i}><rect x={x + 6} y={y + 6} width={c - 12} height={c - 12} rx={10} fill={col ?? "none"} stroke={GREY} strokeWidth={3} />{mark === i && <rect x={x} y={y} width={c} height={c} rx={12} fill="none" stroke={ACCENT} strokeWidth={8} />}</g>;
      })}
    </g>
  );
};
export const BLEU_CLAIR = "#bcd6ee";
export const GRIS_CASE = "#9a97a1";
/** Table à langer (repère : dessus à y = 0, largeur 520). */
export const TableLanger = () => <Ink d="M-260 0 h520 v40 h-520 z M-230 40 V320 M230 40 V320 M-230 200 h460 M-250 -10 q0 -40 40 -40 h420 q40 0 40 40" width={9} fill="#EFE6D6" />;
/** Biberon. */
export const Biberon = () => <Ink d="M-40 -60 h80 v150 q0 20 -20 20 h-40 q-20 0 -20 -20 z M-40 -60 l10 -24 h60 l10 24 M-16 -84 q0 -40 16 -40 q16 0 16 40 M-40 0 h20 M-40 40 h20" width={7} fill="#FFFDF7" />;
/** Gâteau d'anniversaire avec une bougie. */
export const Gateau = ({ flame = 1 }: { flame?: number }) => {
  const t = useT();
  return (
    <g>
      <Ink d="M-180 0 h360 v120 h-360 z M-180 40 q30 30 60 0 q30 30 60 0 q30 30 60 0 q30 30 60 0 q30 30 60 0 q30 30 60 0" width={8} fill="#F4D8C9" />
      <Ink d="M-210 120 h420" width={9} />
      <Ink d="M-12 0 v-90 h24 v90" width={6} fill={ROSE} />
      {flame > 0 && <Ink d={`M0 ${-96} q${-18 + Math.sin(t * 10) * 3} -30 0 -62 q${18 + Math.sin(t * 9) * 3} 32 0 62 z`} width={5} color="#E0A21B" fill={LIGHT} />}
    </g>
  );
};
/** Télévision (repère : centre de l'écran). */
export const Tele = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <rect x={-230} y={-150} width={460} height={300} rx={20} fill="#FFFDF7" stroke={INK} strokeWidth={9} />
    {children}
    <Ink d="M-60 150 l-30 50 M60 150 l30 50 M-110 200 h220" width={8} />
  </g>
);
/** Lit de maternité (repère : sol à y = 0, largeur 760). */
export const LitHopital = () => <Ink d="M-380 0 V-300 M-380 -170 H380 V0 M380 -170 V-260 M-380 -230 h120 M-340 0 a20 20 0 1 0 0.1 0 M340 0 a20 20 0 1 0 0.1 0 M-360 -170 q-10 -60 60 -60 h120 q60 0 50 60" width={9} fill={PAPER} />;
/** Balance pour bébé. */
export const Balance = ({ kg }: { kg?: string }) => (
  <g>
    <Ink d="M-200 -30 q0 -40 40 -40 h320 q40 0 40 40 z M-150 -30 V40 h300 V-30 M-80 0 h160 v30 h-160 z" width={8} fill="#F3EEE4" />
    {kg && <text y={24} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={700} fontSize={30} fill={INK}>{kg}</text>}
  </g>
);
/** Stylo. */
export const Stylo = () => <Ink d="M-90 10 L80 -10 l20 4 l-20 10 L-90 20 z" width={6} fill="#3d6fb6" />;
/** Fleurs dans un vase. */
export const Fleurs = () => (
  <g>
    <Ink d="M-50 0 h100 l-14 110 h-72 z" width={7} fill="#dfe8ee" />
    <Ink d="M0 0 V-90 M-30 0 L-60 -70 M30 0 L60 -80" width={6} color="#5c8a4a" />
    {[[0, -110], [-66, -90], [66, -100]].map(([x, y], i) => <Ink key={i} d={circle(x, y, 26)} width={6} fill={i === 1 ? LIGHT : ROSE} />)}
  </g>
);
/** Ballon. */
export const Ballon = ({ color = "#bcd6ee" }: { color?: string }) => <Ink d="M0 -120 a60 74 0 1 0 0.1 0 M0 28 l-8 12 h16 z M0 40 q-20 60 10 140" width={6} fill={color} />;
/** Pastille de signe (rectangle arrondi + texte), largeur auto. */
export const Pastille = ({ text, color = INK, size = 54 }: { text: string; color?: string; size?: number }) => {
  const w = text.length * size * 0.45 + 70;
  return <g><rect x={-w / 2} y={-size * 0.82} width={w} height={size * 1.4} rx={size * 0.7} fill={PAPER} stroke={color} strokeWidth={7} /><text y={size * 0.28} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color}>{text}</text></g>;
};
/** Phrase « Tu dois être tellement heureuse ! » écrite en script rose ; k = numéro (1 à 6) = taille et poids. */
export const PhraseH = ({ k = 1, text = "Tu dois être tellement heureuse !", p = 1, color }: { k?: number; text?: string; p?: number; color?: string }) => {
  const size = 58 + k * 16;
  const n = Math.ceil(text.length * p);
  return (
    <text textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={color ?? mix("#d9839a", ACCENT, (k - 1) / 5)} stroke={PAPER} strokeWidth={size * 0.22} paintOrder="stroke" strokeLinejoin="round" transform={`rotate(${k % 2 ? -3 : 2})`}>
      {text.slice(0, n)}
    </text>
  );
};
/** Silhouette de mère avec poussette (≈ 160 × 260), lit = allumée en rouge. */
export const MereSil = ({ lit = 0 }: { lit?: number }) => {
  const c = lit > 0.5 ? ACCENT : INK;
  return (
    <g>
      <Ink d={`${circle(0, -200, 34)} M0 -166 V-40 M0 -40 l-30 90 M0 -40 l30 90 M0 -130 L60 -90`} width={8} color={c} />
      <Ink d="M60 -90 h10 M70 -90 v40 h90 q0 -60 -60 -60 M70 -50 a12 12 0 1 0 0.1 0 M150 -50 a12 12 0 1 0 0.1 0" width={7} color={c} fill={lit > 0.5 ? "#f6d0c6" : "none"} />
    </g>
  );
};
/** Salle des machines du cerveau : vanne des hormones (ferme 0–1), atelier du sommeil, enclume. */
export const Vanne = ({ close = 0 }: { close?: number }) => (
  <g>
    <Ink d="M-260 0 h520 M-260 -40 h520 M-260 0 v-40 M260 0 v-40" width={9} />
    <Ink d="M-40 -40 v-60 M-80 -100 h80" width={9} />
    <g transform={`rotate(${close * 270} -40 -130)`}><Ink d="M-40 -130 m-60 0 a60 60 0 1 0 120 0 a60 60 0 1 0 -120 0 M-100 -130 h120 M-40 -190 v120" width={8} /></g>
  </g>
);
export const Jauge = ({ v = 1 }: { v?: number }) => (
  <g>
    <rect x={-40} y={-200} width={80} height={200} rx={20} fill={PAPER} stroke={INK} strokeWidth={7} />
    <rect x={-28} y={-12 - 176 * v} width={56} height={176 * v} rx={12} fill={ROSE} />
  </g>
);
export const Enclume = () => <Ink d="M-160 -60 h320 q-40 40 -100 50 v70 h60 v40 h-260 v-40 h60 v-70 q-80 -20 -80 -50 z" width={9} fill="#7d7a84" />;
export { circle, ACCENT, INK, PAPER, GREY, LIGHT, HAND, Ink, clamp, interpolate };
