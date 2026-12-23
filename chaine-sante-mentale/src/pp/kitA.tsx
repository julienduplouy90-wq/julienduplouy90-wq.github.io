// Décors et objets des actes 1 et 2 de la vidéo « dépression post-partum » (maternité, salon, chambre, salle des machines…).
// Repère écran 1920 × 1080, sol à y = 820 sauf indication. Même style Carnet que kit.tsx.
import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, circle, GREY, HAND, INK, Ink, LIGHT, PAPER, useT } from "../film2/kit2";
import { Tx } from "../long/engine";
import { Bebe, BLEU_CLAIR, Couffin, FaceP, GRIS, LitHopital, mix, Pers, PetitNuage, ROSE, type FaceP as FaceT } from "./kit";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const SOL = 820;
export const BLEU = "#5b8fc4";

// ---------- Compteur des jours (fil rouge, en haut à droite, hors caméra) ----------
/** keys : [seconde absolue, texte ou null (caché), rouge clignotant ?]. Pop à chaque changement. */
export const Compteur = ({ keys }: { keys: [number, string | null, boolean?][] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  let i = -1;
  keys.forEach((k, n) => { if (t >= k[0]) i = n; });
  if (i < 0 || !keys[i][1]) return null;
  const [t0, label, red] = keys[i];
  const prevSame = i > 0 && keys[i - 1][1] === label;
  const p = prevSame ? 1 : spring({ frame: f - Math.round(t0 * fps), fps, config: { damping: 11, stiffness: 190 } });
  const blink = red ? 0.5 + 0.5 * Math.sin((t - t0) * 9) : 0;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(1700 118) rotate(-3) scale(${p})`}>
          <rect x={-118} y={-62} width={236} height={98} rx={22} fill={PAPER} stroke={red ? ACCENT : INK} strokeWidth={6} opacity={0.96} />
          <text y={18} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={74} fill={red ? mix(INK, ACCENT, 0.4 + 0.6 * blink) : INK}>{label}</text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Maternité ----------
/** Chambre de maternité : fenêtre, lit (x = 1060), table de chevet. Enfants dessinés par-dessus. */
export const Maternite = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <rect x={240} y={200} width={330} height={300} fill="#EAF2F6" stroke={INK} strokeWidth={8} />
    <Ink d="M405 200 v300 M240 350 h330 M215 510 h380" width={6} />
    <Ink d="M230 190 q30 160 -10 330 M580 190 q-30 160 10 330" width={6} color={GRIS} />
    <Ink d={`M120 ${SOL} H1800`} width={8} />
    <g transform={`translate(1060 ${SOL})`}><LitHopital /></g>
    <Ink d={`M1510 ${SOL} V640 h200 V${SOL} M1510 700 h200`} width={8} fill={PAPER} />
    {children}
  </g>
);
/** Clara assise dans le lit de la maternité, jambes sous la couverture. */
export const ClaraLit = ({ x = 830, s = 0.78, ...p }: Partial<React.ComponentProps<typeof Pers>> & { x?: number; s?: number }) => {
  const hip = 650 - 6;
  const y = hip - 330 * s;
  return (
    <g>
      <Pers who="clara" x={x} y={y} s={s} floor {...p} />
      <Ink d={`M${x - 30} 652 q20 -50 90 -60 q80 -40 150 -10 q110 0 200 8 q90 4 120 62 z`} width={8} fill="#dfeaf0" />
      <Ink d={`M${x + 120} 610 q60 10 120 0 M${x + 300} 620 q40 6 80 0`} width={4} color={GREY} />
    </g>
  );
};

// ---------- Appartement ----------
/** Salon : porte à gauche (x 230–430), fenêtre à droite, canapé au centre (assise à y = 690). */
export const Salon = ({ door = 0, night = false, sofa = true, children }: { door?: number; night?: boolean; sofa?: boolean; children?: React.ReactNode }) => (
  <g>
    <Ink d={`M120 ${SOL} H1800`} width={8} />
    <Porte x={330} open={door} />
    <rect x={1330} y={210} width={320} height={290} fill={night ? "#3a3f5c" : "#EAF2F6"} stroke={INK} strokeWidth={8} />
    <Ink d="M1490 210 v290 M1330 355 h320 M1305 510 h370" width={6} />
    {night && <Ink d={circle(1580, 270, 26)} width={5} fill={LIGHT} />}
    <Ink d="M1320 200 q36 170 -6 320 M1660 200 q-36 170 6 320" width={6} color={GRIS} />
    {sofa && <Canape x={820} />}
    {children}
  </g>
);
/** Canapé (centre x, sol 820, assise à 690). */
export const Canape = ({ x = 820 }: { x?: number }) => (
  <g transform={`translate(${x} 0)`}>
    <Ink d={`M-300 690 V560 q0 -30 30 -30 h540 q30 0 30 30 V690 z`} width={8} fill="#d9c9b0" />
    <Ink d={`M-340 ${SOL - 40} V650 q0 -40 40 -40 h0 V690 h600 V610 q40 0 40 40 V${SOL - 40} z M-320 ${SOL - 40} v40 M320 ${SOL - 40} v40`} width={8} fill="#cdb998" />
    <Ink d="M0 690 V610" width={5} color={GREY} />
  </g>
);
/** Porte (centre x, sol 820) ; open 0–1 = battant qui s'ouvre. */
export const Porte = ({ x = 330, open = 0, bell = true }: { x?: number; open?: number; bell?: boolean }) => {
  const w = 200 * (1 - 0.82 * open);
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x={-112} y={370} width={224} height={SOL - 370} fill={open > 0.02 ? "#3b3a44" : PAPER} stroke={INK} strokeWidth={8} />
      <Ink d={`M-100 382 h${w} V${SOL} h${-w} z`} width={7} fill="#e3d2b4" />
      <Ink d={`M${-100 + w - 26} 600 h-16`} width={9} />
      {bell && <g><rect x={136} y={560} width={34} height={50} rx={8} fill={PAPER} stroke={INK} strokeWidth={5} /><circle cx={153} cy={585} r={8} fill={INK} /></g>}
    </g>
  );
};
/** Sonnette en gros plan (centrée). press 0–1. */
export const Sonnette = ({ press = 0, ring = 0 }: { press?: number; ring?: number }) => (
  <g>
    <rect x={-150} y={-210} width={300} height={420} rx={40} fill={PAPER} stroke={INK} strokeWidth={10} />
    <Ink d={circle(0, 20, 90 - press * 8)} width={10} fill={press > 0.5 ? "#f0d9a4" : "#efe6d4"} />
    <Ink d="M-60 -150 h120" width={6} color={GREY} />
    {ring > 0 && [1, 2].map((k) => <Ink key={k} d={`M${-200 - k * 40} ${-80 - k * 30} q-40 100 0 200 M${200 + k * 40} ${-80 - k * 30} q40 100 0 200`} width={7} opacity={ring * (1 - k * 0.3)} />)}
  </g>
);

// ---------- Nuit ----------
/** Chambre : lit double vu de face (x 520–1400, matelas à 640), Clara couchée tête sur l'oreiller. */
export const ClaraCouchee = ({ eyes = "wide", look = [0, -6], brows = "worried", mouth = "flat", messy = 1 }: FaceT) => (
  <g>
    <Ink d={`M520 ${SOL} V460 q0 -40 40 -40 h0 V640 M520 640 H1400 V${SOL} M540 ${SOL} v-20 M1380 ${SOL} v-20`} width={9} fill={PAPER} />
    <Ink d="M560 640 q-10 -80 60 -86 h120 q60 6 50 86 z" width={7} fill="#F7F1E6" />
    <g transform="translate(670 560) scale(0.72)"><FaceP who="clara" eyes={eyes} look={look} brows={brows} mouth={mouth} messy={messy} /></g>
    <Ink d="M760 650 q20 -70 120 -70 h420 q60 0 80 70 v40 H760 z" width={8} fill="#d7e1ea" />
    <Ink d="M820 600 q200 20 460 0" width={4} color={GREY} />
  </g>
);
/** Babyphone (≈ 90 × 140) ; on 0–1 = voyant allumé et ondes. */
export const Babyphone = ({ on = 0 }: { on?: number }) => (
  <g>
    <Ink d="M-40 -50 h80 q10 0 10 10 v100 q0 10 -10 10 h-80 q-10 0 -10 -10 v-100 q0 -10 10 -10 z M20 -50 V-100" width={7} fill="#F3EEE4" />
    {[0, 1, 2].map((i) => <line key={i} x1={-26} x2={26} y1={10 + i * 14} y2={10 + i * 14} stroke={GREY} strokeWidth={4} strokeLinecap="round" />)}
    <circle cx={0} cy={-24} r={10} fill={on > 0.3 ? "#7ccf6a" : "#bdb6aa"} stroke={INK} strokeWidth={4} />
    {on > 0 && [1, 2].map((k) => <Ink key={k} d={`M${60 + k * 22} ${-40 - k * 14} q${18 + k * 6} ${40 + k * 14} 0 ${80 + k * 28}`} width={6} opacity={on * (1 - (k - 1) * 0.35)} />)}
  </g>
);

// ---------- Objets ----------
/** Courbe des hormones dans un repère (largeur 900). p = tracé 0–1. */
export const CourbeHormones = ({ p = 1 }: { p?: number }) => (
  <g>
    <Ink d="M-450 -220 V200 H460" width={8} />
    <Ink d="M-450 -150 C-200 -190 -80 -200 -40 -170 C0 -140 0 150 60 170 C160 190 300 175 440 160" p={p} width={11} color={ACCENT} />
    <Ink d="M-40 210 v24" width={6} />
    <text x={-40} y={290} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={46} fill={GRIS}>naissance</text>
    <text x={-420} y={-240} fontFamily={HAND} fontWeight={700} fontSize={46} fill={GRIS}>hormones</text>
  </g>
);
/** Une photo postée (carte 460 × 600) avec un compteur de cœurs. */
export const PostPhoto = ({ hearts = 0, rise = 0 }: { hearts?: number; rise?: number }) => (
  <g>
    <rect x={-230} y={-300} width={460} height={600} rx={30} fill="#FFFDF7" stroke={INK} strokeWidth={9} />
    <rect x={-200} y={-250} width={400} height={400} rx={16} fill="#F7E3E8" stroke={INK} strokeWidth={5} />
    <g transform="translate(-10 -110) scale(0.62)"><FaceP who="clara" mouth="smile" eyes="closed" brows="relaxed" /></g>
    <g transform="translate(60 40) scale(0.9)"><Bebe mood="dort" /></g>
    <Ink d="M-190 225 c0 -26 36 -26 36 0 c0 -26 36 -26 36 0 c0 30 -36 46 -36 52 c0 -6 -36 -22 -36 -52 z" width={5} fill={hearts > 0 ? ROSE : "none"} />
    <text x={-100} y={262} fontFamily={HAND} fontWeight={700} fontSize={56} fill={INK}>{hearts}</text>
    {rise > 0 && [0, 1, 2, 3, 4].map((i) => {
      const c = (rise * 1.4 + i * 0.21) % 1;
      return <g key={i} transform={`translate(${120 + (i % 3) * 40 + Math.sin(c * 6 + i) * 14} ${220 - c * 420}) scale(${0.7 + (i % 2) * 0.3})`} opacity={1 - c}><Ink d="M-18 0 c0 -26 36 -26 36 0 c0 -26 36 -26 36 0 c0 30 -36 46 -36 52 c0 -6 -36 -22 -36 -52 z" width={5} fill={ROSE} /></g>;
    })}
  </g>
);
/** Boîte « peurs » (largeur 420) : lid 0 = ouverte, 1 = fermée. Repère : bas de la boîte. */
export const BoitePeurs = ({ lid = 0, label = "peurs" }: { lid?: number; label?: string }) => (
  <g>
    <Ink d="M-210 0 V-220 H210 V0 z" width={9} fill="#e8dcc6" />
    <rect x={-110} y={-150} width={220} height={80} rx={10} fill={PAPER} stroke={INK} strokeWidth={5} />
    <text y={-94} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={58} fill={INK}>{label}</text>
    <g transform={`rotate(${-(1 - lid) * 110} -210 -220)`}><Ink d="M-224 -220 V-262 H224 V-220 z" width={9} fill="#dccfb6" /></g>
  </g>
);
/** Pensées qui tournent autour d'un point comme des mouches. ws : [texte, apparition]. */
export const Mouches = ({ ws, rx = 470, ry = 230, speed = 0.55, settle, box = [0, 0], size = 62 }: { ws: [string, number][]; rx?: number; ry?: number; speed?: number; settle?: number; box?: [number, number]; size?: number }) => {
  const t = useT();
  return (
    <g>
      {ws.map(([w, a], i) => {
        if (t < a) return null;
        const ang = t * speed + (i * Math.PI * 2) / ws.length + Math.sin(t * 3 + i) * 0.12;
        let x = Math.cos(ang) * rx, y = Math.sin(ang) * ry + Math.sin(t * 7 + i * 2) * 8;
        let sc = interpolate(t, [a, a + 0.3], [0.3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
        if (settle !== undefined) {
          const k = interpolate(t, [settle + i * 0.25, settle + i * 0.25 + 0.7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
          x = x + (box[0] - x) * k;
          y = y + (box[1] - 40 * i - y) * k;
          sc *= 1 - 0.55 * k;
        }
        return <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2 + i) * 6}) scale(${sc})`}><Tx x={0} y={0} text={w} size={size} color={i === ws.length - 1 ? ACCENT : INK} /></g>;
      })}
    </g>
  );
};
/** Tasse de café ; steam 0–1 ; froide = pellicule et mouche-pensée absente. */
export const Tasse = ({ steam = 0, cold = false }: { steam?: number; cold?: boolean }) => {
  const t = useT();
  return (
    <g>
      <Ink d="M-80 -60 h160 v90 q0 60 -60 60 h-40 q-60 0 -60 -60 z M80 -40 q50 0 50 36 q0 36 -56 36" width={8} fill="#FFFDF7" />
      <Ink d="M-74 -50 h148" width={6} color={cold ? GREY : "#7a4b2a"} />
      {cold && <Ink d="M-60 -48 q30 -8 60 0 q30 8 50 -2" width={4} color={GREY} />}
      {steam > 0 && [-30, 10].map((x, i) => <Ink key={x} d={`M${x} -80 q${-14 + Math.sin(t * 3 + i) * 6} -30 0 -60 q14 -30 0 -60`} width={5} color={GREY} opacity={steam} />)}
      <Ink d="M-130 90 h260" width={7} />
    </g>
  );
};
/** Ligne du temps de la naissance : grossesse (x −560) → naissance (0) → mois (560). */
export const Frise = ({ p = 1 }: { p?: number }) => (
  <g>
    <Ink d="M-700 0 H700 M680 -20 l26 20 l-26 20" p={p} width={9} />
    <Ink d="M0 -30 v60" width={8} />
    <text x={0} y={90} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={54} fill={INK}>naissance</text>
    <text x={-520} y={90} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={50} fill={GRIS}>grossesse</text>
    <text x={330} y={90} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={50} fill={GRIS}>semaines</text>
    <text x={600} y={90} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={50} fill={GRIS}>mois</text>
  </g>
);
/** Atelier du sommeil (établi + ouvrier qui somnole). Repère : sol de l'établi à 0. */
export const Atelier = ({ sleep = 0, fall = 0 }: { sleep?: number; fall?: number }) => {
  const t = useT();
  return (
    <g>
      <Ink d="M-260 -160 h420 v24 h-420 z M-240 -136 V0 M140 -136 V0" width={8} fill="#d9c9b0" />
      {/* outils : clé et marteau qui tombent */}
      <g transform={`translate(${-150 + fall * 20} ${-190 + fall * 180}) rotate(${fall * 80})`}><Ink d="M-40 0 h80 M30 -16 v32" width={9} /></g>
      <g transform={`translate(${60 - fall * 10} ${-190 + fall * 170}) rotate(${-fall * 70})`}><Ink d="M-30 0 h60 M30 0 a16 16 0 1 0 0.1 0" width={8} /></g>
      <g transform="translate(-40 -186) scale(0.5)"><Ink d="M-34 -20 c0 -30 34 -30 34 0 c0 -30 34 -30 34 0 c0 40 -34 56 -34 62 c0 -6 -34 -22 -34 -62 z" width={8} fill={ROSE} /></g>
      <Pers who="oncle" x={300} y={-480 * 0.6} s={0.6} arms="down" eyes={sleep > 0.5 ? "closed" : "open"} brows={sleep > 0.5 ? "relaxed" : "none"} slump={sleep * 0.8} />
      {sleep > 0.5 && [0, 1, 2].map((i) => { const c = (t * 0.6 + i / 3) % 1; return <text key={i} x={380 + c * 80} y={-330 - c * 120} fontFamily={HAND} fontWeight={700} fontSize={40 + c * 20} fill={GRIS} opacity={1 - c}>z</text>; })}
    </g>
  );
};
/** Salle des machines du cerveau : tuyaux, vanne, jauges, atelier, enclume suspendue. */
export const Machines = ({ close = 0, jauge = 1, sleep = 0, fall = 0, enclume = 0, sw = 0, labels = 0 }: { close?: number; jauge?: number; sleep?: number; fall?: number; enclume?: number; sw?: number; labels?: number }) => (
  <g>
    <Ink d="M960 110 a560 400 0 1 0 0.1 0" width={10} fill="#F7F1E6" />
    {/* 1 : vanne et jauges, à gauche */}
    <g transform="translate(640 470) scale(0.85)">
      <VanneA close={close} />
      {[-150, 0, 150].map((x) => <g key={x} transform={`translate(${x + 30} 230) scale(0.75)`}><JaugeA v={jauge} /></g>)}
    </g>
    {/* 2 : atelier, à droite */}
    <g transform="translate(1250 690) scale(0.85)"><Atelier sleep={sleep} fall={fall} /></g>
    {/* 3 : enclume au-dessus de l'atelier */}
    {enclume > 0 && (
      <g transform={`translate(1210 ${170 + enclume * 140}) rotate(${Math.sin(sw) * 4} 0 -200)`} opacity={Math.min(1, enclume * 3)}>
        <Ink d="M0 -260 V-40" width={4} />
        <g transform="scale(0.62)"><Ink d="M-160 -60 h320 q-40 40 -100 50 v70 h60 v40 h-260 v-40 h60 v-70 q-80 -20 -80 -50 z" width={11} fill="#7d7a84" /></g>
        <text y={110} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={44} fill={ACCENT} stroke={PAPER} strokeWidth={9} paintOrder="stroke">tellement heureuse</text>
      </g>
    )}
    {labels > 0 && <g opacity={labels}>
      <Tx x={760} y={800} text="1 · hormones" size={52} />
      <Tx x={1150} y={800} text="2 · sommeil" size={52} />
    </g>}
  </g>
);
const VanneA = ({ close = 0 }: { close?: number }) => (
  <g>
    <Ink d="M-300 -24 h600 M-300 24 h600 M-300 -24 v48 M300 -24 v48" width={9} fill={PAPER} />
    <rect x={-290} y={-14} width={580 * (1 - close * 0.85)} height={28} fill={ROSE} />
    <Ink d="M0 -24 v-50" width={9} />
    <g transform={`translate(0 -110) rotate(${close * 270})`}><Ink d={`${circle(0, 0, 50)} M-50 0 h100 M0 -50 v100`} width={8} fill={PAPER} /></g>
  </g>
);
const JaugeA = ({ v = 1 }: { v?: number }) => (
  <g>
    <rect x={-40} y={-200} width={80} height={200} rx={20} fill={PAPER} stroke={INK} strokeWidth={7} />
    <rect x={-28} y={-12 - 176 * v} width={56} height={Math.max(2, 176 * v)} rx={12} fill={ROSE} />
  </g>
);
/** Cases cochées (liste verticale). items : [texte, instant de la coche]. */
export const Coches = ({ items }: { items: [string, number][] }) => {
  const t = useT();
  return (
    <g>
      {items.map(([txt, a], i) => {
        const k = interpolate(t, [a, a + 0.25], [0, 1], clamp);
        return (
          <g key={txt} transform={`translate(0 ${i * 120})`} opacity={interpolate(t, [a - 0.5, a - 0.2], [0, 1], clamp)}>
            <rect x={-40} y={-40} width={80} height={80} rx={12} fill={PAPER} stroke={INK} strokeWidth={7} />
            <Ink d="M-24 0 l18 20 l34 -44" p={k} width={10} />
            <text x={70} y={22} fontFamily={HAND} fontWeight={700} fontSize={64} fill={INK}>{txt}</text>
          </g>
        );
      })}
    </g>
  );
};
/** Bureau avec écran (repère : sol 820, bureau centré en x). */
export const Bureau = ({ x = 1100 }: { x?: number }) => (
  <g transform={`translate(${x} 0)`}>
    <Ink d={`M-300 600 h600 v26 h-600 z M-270 626 V${SOL} M270 626 V${SOL}`} width={8} fill="#d9c9b0" />
    <Ink d="M-150 360 h300 v200 h-300 z M-20 560 v40 h40 v-40" width={8} fill="#dfe8ee" />
    {[0, 1, 2, 3].map((i) => <Ink key={i} d={`M-110 ${400 + i * 36} h${150 + (i % 2) * 60}`} width={5} color={GREY} />)}
    <Ink d="M-240 590 h120" width={6} />
  </g>
);
/** Silhouette de mère (couleur au choix). */
export const MereC = ({ color = INK, fill = "none" }: { color?: string; fill?: string }) => (
  <g>
    <Ink d={`${circle(0, -200, 34)} M0 -166 V-40 M0 -40 l-30 90 M0 -40 l30 90 M0 -130 L60 -90`} width={8} color={color} />
    <Ink d="M60 -90 h10 M70 -90 v40 h90 q0 -60 -60 -60 M70 -50 a12 12 0 1 0 0.1 0 M150 -50 a12 12 0 1 0 0.1 0" width={7} color={color} fill={fill} />
  </g>
);
/** Téléphone posé, sobre (smartphone vu de face, 260 × 460). */
export const TelSobre = ({ glow = 0 }: { glow?: number }) => (
  <g>
    {glow > 0 && <circle r={330} fill={LIGHT} opacity={0.18 * glow} />}
    <rect x={-130} y={-230} width={260} height={460} rx={40} fill="#FFFDF7" stroke={INK} strokeWidth={10} />
    <rect x={-40} y={-214} width={80} height={14} rx={7} fill={INK} />
    <g transform="translate(0 0) rotate(-20)"><Ink d="M-56 -30 q-10 -24 10 -34 l22 -10 l20 40 l-18 12 q10 30 40 52 l16 -14 l34 30 l-10 20 q-14 18 -40 6 q-70 -36 -74 -102 z" width={8} fill={PAPER} /></g>
  </g>
);
/** Vague d'encre qui monte depuis la gauche (repère écran) : p 0–1 avance, h = hauteur atteinte (y du haut). */
export const Vague = ({ p = 0, top = 560 }: { p?: number; top?: number }) => {
  const t = useT();
  if (p <= 0) return null;
  const xr = -200 + p * 2400;
  const w = (x: number) => top + Math.sin(x / 90 + t * 3) * 16;
  let d = `M-200 1200 L-200 ${w(-200)}`;
  for (let x = -200; x <= xr; x += 40) d += ` L${x} ${w(x) + Math.max(0, (x - xr + 400)) * 0.9}`;
  d += ` L${xr} 1200 Z`;
  return <path d={d} fill={INK} opacity={0.88} />;
};
/** Effet « rembobinage » : bandes horizontales et décalage. */
export const Rembobine = ({ k = 1 }: { k?: number }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={k}>
      {[0, 1, 2, 3, 4].map((i) => { const y = ((f * 37 + i * 230) % 1200) - 60; return <rect key={i} x={-200} y={y} width={2400} height={10 + (i % 3) * 8} fill="#ffffff" opacity={0.55} />; })}
      <g transform="translate(1640 180)"><Ink d="M0 -40 l-50 40 l50 40 z M60 -40 l-50 40 l50 40 z" width={6} fill={INK} /></g>
    </g>
  );
};
/** Fond de papier uni (masque les lignes du cahier). */
export const Uni = ({ color = PAPER }: { color?: string }) => <rect x={-3000} y={-3000} width={8000} height={8000} fill={color} />;
/** Petit nuage avec une tache grise sur le bord (début de l'acte 1). */
export const NuageTache = ({ tache = 0, gris = 0, s = 1 }: { tache?: number; gris?: number; s?: number }) => {
  const t = useT();
  return (
    <g>
      <PetitNuage gris={gris} s={s} />
      {tache > 0 && <g transform={`translate(0 ${Math.sin(t * 1.3) * 5}) scale(${s})`}><Ink d="M90 -10 q30 -20 54 6 q22 30 -6 52 q-40 10 -56 -14 q-14 -24 8 -44 z" width={0} fill={GRIS} opacity={0.55 * tache} /></g>}
    </g>
  );
};
export { Bebe, Couffin, BLEU_CLAIR, GREY, ROSE };
