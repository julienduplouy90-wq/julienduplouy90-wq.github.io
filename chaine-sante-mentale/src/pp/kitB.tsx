// Décors et objets des actes 3, 4 et de la fin (post-partum). Dessins centrés sur (0, 0) sauf indication.
import React from "react";
import { interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ACCENT, circle, GREY, HAND, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { Tx } from "../long/engine";
import { Bebe, FaceP, GRIS, mix, ROSE, type WhoP } from "./kit";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const VERT = "#5c8a4a";
export const CHAUD = "#FBE9BE";

// ---------- Son d'ambiance borné (début, durée, fondus) ----------
/** Bruitage d'ambiance : commence à `at` (s), dure `len` s au plus, fondu d'entrée `fi` et de sortie `fo`. */
export const Amb = ({ at, f, v = 0.2, len, fi = 0.4, fo = 0.4 }: { at: number; f: string; v?: number; len: number; fi?: number; fo?: number }) => {
  const { fps } = useVideoConfig();
  const n = Math.max(1, Math.round(len * fps));
  return (
    <Sequence from={Math.round(Math.max(0, at) * fps)} durationInFrames={n} layout="none" name={`amb ${f}`}>
      <Audio src={staticFile(`sfx/${f}.wav`)} volume={(fr) => v * interpolate(fr, [0, fi * fps + 1, n - fo * fps - 1, n], [0, 1, 1, 0], clamp)} />
    </Sequence>
  );
};
/** Ambiance bouclée de `a` à `b` (s) avec un fichier de `piece` s. */
export const Boucle = ({ a, b, f, v = 0.2, piece = 6 }: { a: number; b: number; f: string; v?: number; piece?: number }) => {
  const out: React.ReactNode[] = [];
  for (let s = a, k = 0; s < b - 0.2; s += piece - 0.5, k++) out.push(<Amb key={k} at={s} f={f} v={v} len={Math.min(piece, b - s)} fi={k === 0 ? 0.5 : 0.5} fo={0.5} />);
  return <>{out}</>;
};

// ---------- Couleur ----------
/** Désature son contenu (k = 1 couleur normale, 0 = gris). id unique par plan. */
export const Sat = ({ id, k, children }: { id: string; k: number; children: React.ReactNode }) => (
  <g>
    <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feColorMatrix type="saturate" values={String(Math.max(0, Math.min(1, k)))} /></filter></defs>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);

// ---------- Le nuage qui s'éclaircit ----------
/** clair 0 = gris foncé (pluie possible), 1 = blanc. sun 0–1 = soleil derrière. rain 0–1. */
export const NuageB = ({ clair = 0, sun = 0, rain = 0, s = 1, heavy = false }: { clair?: number; sun?: number; rain?: number; s?: number; heavy?: boolean }) => {
  const t = useT();
  const col = mix(GRIS, "#FFFFFF", clair);
  const bob = Math.sin(t * 1.3) * 5;
  const drops = heavy ? [-110, -80, -50, -20, 10, 40, 70, 100] : [-80, -40, 0, 40, 80];
  return (
    <g transform={`translate(0 ${bob}) scale(${s})`}>
      {sun > 0 && <g transform={`translate(80 ${-30 - sun * 24})`} opacity={Math.min(1, sun * 1.4)}><Ink d={`${circle(0, 0, 56)} M0 -76 v-26 M76 0 h26 M54 -54 l18 -18 M-54 -54 l-18 -18 M54 54 l18 18 M-76 0 h-26`} width={7} color="#E0A21B" fill={LIGHT} /></g>}
      <Ink d="M-120 30 q-50 0 -46 -46 q4 -44 54 -42 q14 -56 82 -50 q56 -40 108 12 q60 -6 70 52 q44 20 20 60 z" fill={col} width={8} />
      {rain > 0 && drops.map((x, i) => { const c = (t * (heavy ? 1.7 : 1.1) + i * 0.23) % 1; return <line key={x} x1={x} y1={50 + c * 150} x2={x - 9} y2={84 + c * 150} stroke="#5b7fa8" strokeWidth={heavy ? 8 : 6} strokeLinecap="round" opacity={(1 - c) * Math.min(1, rain)} />; })}
    </g>
  );
};

// ---------- Le repas vu de dessus ----------
export const PLACES: [number, number, WhoP][] = [
  [600, 270, "oncle"], [800, 270, "mere"], [1000, 270, "voisine"], [1200, 270, "malik"], [1380, 290, "oncle"],
  [600, 790, "voisine"], [800, 800, "oncle"], [1000, 800, "mere"], [1200, 800, "voisine"], [1380, 780, "oncle"],
];
export const CLARA_T: [number, number] = [380, 530];
export const BOUT: [number, number] = [1590, 530];
/** Table vue de dessus (x 470–1480, y 360–700) ; Noé est en (nx, ny). heads : visages des convives (look vers Noé). */
export const TableDessus = ({ nx = 800, ny = 330, clara = {}, bout = {} }: { nx?: number; ny?: number; clara?: Partial<React.ComponentProps<typeof FaceP>>; bout?: Partial<React.ComponentProps<typeof FaceP>> }) => {
  const look = (x: number, y: number): [number, number] => { const dx = nx - x, dy = ny - y, d = Math.hypot(dx, dy) || 1; return [(dx / d) * 9, (dy / d) * 9]; };
  return (
    <g>
      <Ink d="M470 400 q0 -40 40 -40 h930 q40 0 40 40 v260 q0 40 -40 40 h-930 q-40 0 -40 -40 z" width={9} fill="#F1E6D2" />
      {[560, 760, 960, 1160, 1360].map((x) => <g key={x}><Ink d={`${circle(x + 40, 420, 34)} ${circle(x + 40, 640, 34)}`} width={5} fill={PAPER} /><Ink d={`M${x - 6} 404 v34 M${x - 6} 624 v34`} width={4} color={GREY} /></g>)}
      <Ink d="M820 530 q60 -40 120 0 q-60 40 -120 0 z M1040 500 h80 v60 h-80 z" width={6} fill={PAPER} />
      {PLACES.map(([x, y, w], i) => <g key={i} transform={`translate(${x} ${y}) scale(0.5)`}><FaceP who={w} mouth={i % 3 === 0 ? "o" : "smile"} brows="relaxed" look={look(x, y)} /></g>)}
      <g transform={`translate(${CLARA_T[0]} ${CLARA_T[1]}) scale(0.56)`}><FaceP who="clara" mouth="fake" brows="worried" messy={0.6} look={look(...CLARA_T)} {...clara} /></g>
      <g transform={`translate(${BOUT[0]} ${BOUT[1]}) scale(0.5)`}><FaceP who="collegue" mouth="smile" brows="relaxed" look={[-9, 0]} {...bout} /></g>
      <g transform={`translate(${nx} ${ny})`}><Bebe mood="calme" s={0.62} /></g>
    </g>
  );
};

// ---------- Couloir, porte de la salle de bains ----------
/** Couloir (sol à y = 820), porte fermée en x ; light = filet de lumière dessous. */
export const Couloir = ({ x = 960, open = 0, light = 1, children }: { x?: number; open?: number; light?: number; children?: React.ReactNode }) => {
  const t = useT();
  const fl = light * (0.85 + 0.15 * Math.sin(t * 3.1));
  return (
    <g>
      <Ink d="M100 820 H1820 M100 250 H1820" width={7} />
      <Ink d="M300 250 v-60 M1620 250 v-60 M380 560 h80 v120 h-80 z" width={5} color={GREY} />
      <g transform={`translate(${x} 820)`}>
        {light > 0 && <ellipse cx={0} cy={8} rx={260} ry={26} fill={CHAUD} opacity={fl} />}
        {light > 0 && <rect x={-140} y={-6} width={280} height={8} fill="#F6D27A" opacity={fl} />}
        <Ink d="M-160 -8 V-540 H160 V-8" width={10} />
        <rect x={-140 + open * 240} y={-530} width={280 * (1 - open * 0.85)} height={524} fill={PAPER} stroke={INK} strokeWidth={8} />
        <circle cx={100 - open * 20} cy={-270} r={13} fill={INK} />
        <Ink d="M-90 -470 h180 v120 h-180 z" width={5} color={GREY} />
      </g>
      {children}
    </g>
  );
};

// ---------- Les mains ----------
/** Main (dos de la main, doigts vers +x), ≈ 220 × 120. */
export const Main = ({ fill = PAPER }: { fill?: string }) => (
  <Ink d="M-110 -40 q60 -20 110 -14 l70 -6 q20 0 20 14 q0 12 -20 14 l-50 4 l64 4 q20 2 20 16 q0 14 -20 14 l-64 -2 l56 8 q18 4 14 18 q-4 12 -22 10 l-60 -8 l40 10 q14 6 8 18 q-6 10 -22 6 l-70 -14 q-50 -6 -84 -24 z" width={7} fill={fill} />
);

// ---------- Calendrier des semaines ----------
/** 9 semaines (lignes) × 7 jours, cases de c px, centré. frame 0–1 : cadre vert des semaines 4 à 8. */
export const Semaines = ({ c = 56, frame = 0, rows = 9, glow = 0 }: { c?: number; frame?: number; rows?: number; glow?: number }) => {
  const w = 7 * c, h = rows * c, x0 = -w / 2, y0 = -h / 2;
  const fy0 = y0 + 3 * c - 6, fh = 5 * c + 12;
  return (
    <g>
      <rect x={x0 - 24} y={y0 - 76} width={w + 48} height={h + 100} rx={18} fill={PAPER} stroke={INK} strokeWidth={8} />
      <Ink d={`M${x0 - 24} ${y0 - 14} h${w + 48} M${x0 + c} ${y0 - 96} v40 M${x0 + w - c} ${y0 - 96} v40`} width={7} />
      {new Array(rows * 7).fill(0).map((_, i) => {
        const r = Math.floor(i / 7), on = r >= 3 && r <= 7;
        return <rect key={i} x={x0 + (i % 7) * c + 5} y={y0 + r * c + 5} width={c - 10} height={c - 10} rx={8} fill={on && glow > 0 ? mix("#FFFDF7", "#cfe3c4", glow) : "none"} stroke={GREY} strokeWidth={3} />;
      })}
      {[1, 4, 8].map((r) => <text key={r} x={x0 - 44} y={y0 + (r - 1) * c + c * 0.68} textAnchor="end" fontFamily={HAND} fontWeight={700} fontSize={c * 0.62} fill={r === 1 ? GRIS : VERT}>{r}</text>)}
      {frame > 0 && <Ink d={`M${x0 - 10} ${fy0} h${w + 20} v${fh} h${-(w + 20)} z`} p={frame} color={VERT} width={11} />}
    </g>
  );
};

// ---------- L'affiche cachée ----------
/** Panneau de liège avec l'affiche « entretien postnatal » sous des prospectus ; push 0–1 = les prospectus glissent. */
export const Panneau = ({ push = 0 }: { push?: number }) => {
  const fly: [number, number, number][] = [[-120, -40, -12], [90, -90, 9], [-30, 60, 5], [140, 70, -7], [-170, 110, 14], [40, -10, -3]];
  return (
    <g>
      <rect x={-470} y={-300} width={940} height={600} rx={20} fill="#d9b98c" stroke={INK} strokeWidth={9} />
      <g>
        <rect x={-190} y={-230} width={380} height={460} rx={10} fill="#FFFDF7" stroke={INK} strokeWidth={7} />
        <text y={-140} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={58} fill={INK}>Entretien</text>
        <text y={-80} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={58} fill={VERT}>postnatal</text>
        <g transform="translate(-10 70) scale(0.62)"><FaceP who="clara" mouth="smile" brows="relaxed" /></g>
        <g transform="translate(70 120)"><Bebe mood="dort" s={0.5} /></g>
        <circle cx={0} cy={-212} r={9} fill={INK} />
      </g>
      {fly.map(([x, y, r], i) => {
        const dx = (i % 2 ? 1 : -1) * push * (420 + i * 50), dy = push * push * 110;
        return (
          <g key={i} transform={`translate(${x + dx} ${y + dy}) rotate(${r + push * (i % 2 ? 40 : -40)})`}>
            <rect x={-110} y={-140} width={220} height={280} rx={6} fill={i % 3 === 0 ? "#f3ece0" : i % 3 === 1 ? "#e9eef2" : "#f6efd2"} stroke={INK} strokeWidth={5} />
            <Ink d="M-80 -100 h160 M-80 -60 h120 M-80 -20 h150 M-80 20 h90 M-80 60 h140" width={4} color={GREY} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- Salle d'attente / bureau (repère écran, sol à y = 800) ----------
export const Salle = ({ children, poster = true }: { children?: React.ReactNode; poster?: boolean }) => (
  <g>
    <Ink d="M100 800 H1820 M100 300 H1820" width={6} color={GREY} />
    <Ink d="M100 800 H1820" width={8} />
    {poster && <g><rect x={1000} y={160} width={200} height={260} rx={8} fill="#FFFDF7" stroke={INK} strokeWidth={6} /><text x={1100} y={240} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={56} fill={VERT}>PMI</text><Ink d="M1040 290 h120 M1040 330 h90 M1040 370 h110" width={4} color={GREY} /></g>}
    <Ink d="M220 540 h220 v160 h-220 z M330 540 v160 M220 620 h220" width={6} color={GREY} />
    {children}
  </g>
);
/** Chaise vue de côté ; (x, y) = assise, h = hauteur jusqu'au sol. */
export const Siege = ({ x, y, h = 140, flip = false }: { x: number; y: number; h?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}><Ink d={`M-70 0 h140 M-60 0 V${h} M60 0 V${h} M-70 0 V-170`} width={8} /></g>
);
/** Bureau vu de côté : dessus à y, de x0 à x1, pieds jusqu'à 800. */
export const Bureau = ({ x0 = 760, x1 = 1160, y = 650 }: { x0?: number; x1?: number; y?: number }) => (
  <Ink d={`M${x0} ${y} h${x1 - x0} v18 h${-(x1 - x0)} z M${x0 + 30} ${y + 18} V800 M${x1 - 30} ${y + 18} V800`} width={8} fill="#EFE6D6" />
);
/** Petite phrase « tellement heureuse » punaisée (pour la tomber comme une feuille). */
export const Punaise = ({ k = 1, fall = 0, sway = 0, text = "tellement heureuse !" }: { k?: number; fall?: number; sway?: number; text?: string }) => {
  const size = 34 + k * 7;
  return (
    <g transform={`translate(${Math.sin(fall * 5 + sway) * 50 * fall} ${fall * 640}) rotate(${Math.sin(fall * 6 + sway) * 28 * Math.min(1, fall * 3)})`} opacity={interpolate(fall, [0, 0.75, 1], [1, 0.9, 0], clamp)}>
      <text textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} fill={mix("#d9839a", ACCENT, (k - 1) / 6)} stroke={PAPER} strokeWidth={size * 0.2} paintOrder="stroke">{text}</text>
      {fall === 0 && <circle cx={0} cy={-size * 0.9} r={7} fill={INK} />}
    </g>
  );
};

// ---------- Questionnaire ----------
export const Questionnaire = ({ n = 3, ticks = 0 }: { n?: number; ticks?: number }) => {
  const rows: [string, string][] = [["sommeil", "M-22 -12 a24 24 0 1 0 30 30 a20 20 0 1 1 -30 -30 z"], ["plaisir", "M0 16 C-34 -6 -24 -34 0 -18 C24 -34 34 -6 0 16 z"], ["peurs", "M-20 18 v-24 q0 -22 20 -22 q20 0 20 22 v24 l-10 -8 l-10 8 l-10 -8 z"]];
  return (
    <g>
      <rect x={-280} y={-330} width={560} height={660} rx={14} fill="#FFFDF7" stroke={INK} strokeWidth={8} />
      <Ink d="M-220 -250 h300 M-220 -210 h220" width={6} color={GREY} />
      {rows.slice(0, n).map(([w, d], i) => (
        <g key={w} transform={`translate(0 ${-110 + i * 150})`}>
          <g transform="translate(-200 0)"><Ink d={d} width={6} /></g>
          <text x={-150} y={18} fontFamily={HAND} fontWeight={700} fontSize={60} fill={INK}>{w}</text>
          <rect x={150} y={-30} width={60} height={60} rx={10} fill="none" stroke={INK} strokeWidth={6} />
          {ticks > i && <Ink d="M160 0 l18 20 l34 -44" width={9} p={Math.min(1, (ticks - i) * 2)} />}
        </g>
      ))}
    </g>
  );
};

// ---------- Icônes ----------
export const IcoPsy = () => <g><Ink d={`${circle(0, -20, 46)} M-70 70 q0 -50 70 -50 q70 0 70 50`} width={7} fill={PAPER} /><g transform="translate(70 -70)"><Ink d="M-26 -14 q0 -20 26 -20 q26 0 26 20 q0 20 -26 20 l-14 12 v-14 q-12 -6 -12 -18 z" width={5} fill={PAPER} /></g></g>;
export const IcoMedecin = () => <Ink d="M-40 -70 v50 q0 40 40 40 q40 0 40 -40 v-50 M0 20 v30 q0 40 50 40 q40 0 40 -40 v-20 M90 30 a16 16 0 1 0 0.1 0 M-52 -70 h24 M28 -70 h24" width={8} />;
export const IcoPmi = () => <g><Ink d="M-80 70 V-10 L0 -80 L80 -10 V70 z M-24 70 v-50 h48 v50" width={8} fill={PAPER} /><Ink d="M0 -6 C-18 -18 -12 -34 0 -24 C12 -34 18 -18 0 -6 z" width={5} color={ACCENT} fill={ACCENT} /></g>;
export const IcoSf = () => <g transform="scale(0.62)"><FaceP who="anne" mouth="smile" brows="relaxed" /></g>;
/** Case avec icône et mot (≈ 300 × 220), on 0–1 = allumée. */
export const Case = ({ label, on = 1, children }: { label: string; on?: number; children: React.ReactNode }) => (
  <g>
    <rect x={-160} y={-120} width={320} height={240} rx={26} fill={on > 0.5 ? "#FFFDF7" : PAPER} stroke={on > 0.5 ? VERT : GREY} strokeWidth={on > 0.5 ? 10 : 6} />
    <g transform="translate(0 -26)" opacity={0.35 + 0.65 * on}>{children}</g>
    <text y={96} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={50} fill={on > 0.5 ? INK : GRIS}>{label}</text>
  </g>
);

// ---------- Planning de la semaine ----------
const JOURS = ["L", "M", "M", "J", "V", "S", "D"];
/** Planning 7 jours × 2 lignes (après-midi, nuit), c = largeur d'une case. mamie / nuits : 0–1. */
export const Planning = ({ mamie = 0, nuits = 0, c = 170 }: { mamie?: number; nuits?: number; c?: number }) => {
  const w = 7 * c, x0 = -w / 2;
  const cell = (i: number, r: number, label: string, p: number, col: string) => p > 0 && (
    <g key={`${i}-${r}`} transform={`translate(${x0 + i * c + c / 2} ${r * 140 + 70}) scale(${interpolate(p, [0, 0.6, 1], [0.4, 1.1, 1], clamp)})`} opacity={Math.min(1, p * 3)}>
      <rect x={-c / 2 + 10} y={-56} width={c - 20} height={112} rx={16} fill={col} stroke={INK} strokeWidth={5} />
      <text y={16} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={44} fill={INK}>{label}</text>
    </g>
  );
  return (
    <g>
      <rect x={x0 - 140} y={-110} width={w + 170} height={420} rx={20} fill={PAPER} stroke={INK} strokeWidth={8} />
      {JOURS.map((j, i) => <text key={i} x={x0 + i * c + c / 2} y={-40} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={56} fill={i >= 5 ? VERT : INK}>{j}</text>)}
      <Ink d={`M${x0 - 140} -10 h${w + 170} M${x0 - 140} 140 h${w + 170} ${JOURS.map((_, i) => `M${x0 + i * c} -110 v420`).join(" ")}`} width={4} color={GREY} />
      <g transform={`translate(${x0 - 70} 70)`}><Ink d={`${circle(0, 0, 24)} M0 -40 v-12 M0 40 v12 M-40 0 h-12 M40 0 h12`} width={6} color="#E0A21B" /></g>
      <g transform={`translate(${x0 - 70} 210)`}><Ink d="M-6 -30 a30 30 0 1 0 30 40 a24 24 0 1 1 -30 -40 z" width={6} /></g>
      {[1, 3].map((i, k) => cell(i, 0, "mamie", Math.min(1, Math.max(0, mamie * 2 - k)), "#f6d9e0"))}
      {[5, 6].map((i, k) => cell(i, 1, "Malik", Math.min(1, Math.max(0, nuits * 2 - k)), "#cfe0f2"))}
    </g>
  );
};

// ---------- Fenêtre (jour gris / jour clair) ----------
export const Fenetre = ({ clair = 0 }: { clair?: number }) => {
  const t = useT();
  return (
    <g>
      <rect x={-260} y={-220} width={520} height={440} fill={clair > 0.5 ? "#e4eff8" : "#c9c8cf"} stroke={INK} strokeWidth={10} />
      {clair > 0.5 ? <g transform="translate(110 -100)"><Ink d={`${circle(0, 0, 46)} M0 -64 v-22 M64 0 h22 M-64 0 h-22 M46 46 l14 14 M-46 -46 l-14 -14 M46 -46 l14 -14`} width={7} color="#E0A21B" fill={LIGHT} /></g>
        : [-180, -110, -40, 30, 100, 170].map((x, i) => { const c = (t * 1.2 + i * 0.31) % 1; return <line key={x} x1={x} y1={-200 + c * 380} x2={x - 10} y2={-170 + c * 380} stroke="#5b7fa8" strokeWidth={6} strokeLinecap="round" opacity={0.8} />; })}
      <Ink d="M0 -220 V220 M-260 0 H260" width={8} />
      <Ink d="M-300 220 h600" width={10} />
    </g>
  );
};

// ---------- Acte 4 ----------
/** Noé à un an (assis), tête en (0, 0), rayon 70. cream 0–1 = crème sur le nez. */
export const Bambin = ({ cream = 0, mood = "rit" as "rit" | "calme", arms = 0 }: { cream?: number; mood?: "rit" | "calme"; arms?: number }) => {
  const t = useT();
  const wave = Math.sin(t * 7) * 18 * arms;
  return (
    <g>
      <Ink d={`M0 70 Q-4 130 0 190 M0 110 L${-70} ${70 - wave} M0 110 L70 ${70 + wave}`} width={9} />
      <Ink d={circle(0, 0, 70)} width={8} fill={PAPER} />
      <Ink d="M-6 -70 q10 -26 30 -20" width={6} />
      {mood === "rit" ? <Ink d="M-34 -14 q10 -12 20 0 M14 -14 q10 -12 20 0" width={6} /> : <><circle cx={-24} cy={-10} r={8} fill={INK} /><circle cx={24} cy={-10} r={8} fill={INK} /></>}
      {mood === "rit" ? <Ink d="M-26 22 q26 30 52 0 z" width={6} fill={INK} /> : <Ink d="M-16 28 q16 12 32 0" width={6} />}
      {cream > 0 && <g opacity={Math.min(1, cream * 2)} transform={`scale(${0.5 + cream * 0.5})`}><Ink d="M-22 6 q-6 -26 22 -26 q28 0 22 26 q-22 12 -44 0 z" width={5} fill="#FFFFFF" /></g>}
    </g>
  );
};
/** Chaise haute (repère : assise à y = 0), tablette devant. */
export const ChaiseHaute = () => <Ink d="M-80 0 h160 M-80 0 V-150 M80 0 V-60 M-90 -50 h220 v24 h-220 z M-60 0 L-110 300 M60 0 L110 300 M-90 180 h180" width={8} fill="none" />;
/** Photo (polaroïd) de Sarah avec son bébé ; cloud : -1 = aucun, 0 = gris, 1 = blanc. */
export const PhotoSarah = ({ cloud = -1 }: { cloud?: number }) => (
  <g>
    <rect x={-170} y={-190} width={340} height={380} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
    <rect x={-140} y={-160} width={280} height={260} fill="#f3e6dc" />
    <g transform="translate(-30 -40) scale(0.62)"><FaceP who="sarah" mouth="smile" brows="relaxed" eyes="closed" /></g>
    <g transform="translate(50 50)"><Bebe mood="dort" s={0.62} /></g>
    {cloud >= 0 && <g transform="translate(0 -250)"><NuageB clair={cloud} s={0.55} sun={Math.max(0, cloud - 0.6) * 1.6} /></g>}
  </g>
);
/** Cadre vide pour un élément de l'écran de fin YouTube (w × h), avec sa légende dessous. */
export const CadreFin = ({ w = 480, h = 270, label }: { w?: number; h?: number; label: string }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="22 14" />
    <Tx x={0} y={h / 2 + 64} text={label} size={50} color={GRIS} />
  </g>
);
export { ROSE, GRIS };
