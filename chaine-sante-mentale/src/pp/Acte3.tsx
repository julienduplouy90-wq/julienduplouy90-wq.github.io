// Acte 3 · « Et vous, ça va ? » : le repas, la porte fermée, le carnet tendu, l'entretien postnatal, la question d'Anne, les soins, le 2e sourire.
import React from "react";
import { interpolate, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Flash } from "../film2/kit2";
import { G, Zz, BED, PILLOW, BLANKET } from "../film2/cast";
import VO from "../data/pp-acte3.vo.json";
import { CARD, Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Doigt } from "../long/props";
import { Perso, wt } from "../hommes/kit";
import { ACCENT, Balance, Bebe, Biberon, Carnet, CARNET_L, CARNET_M, GRIS, Ink, INK, PAPER, Pastille, Pers, PhraseH, ROSE, SalleDeBain, Stylo } from "./kit";
import { NuitSdb } from "./Accroche";
import {
  Boucle, Bureau, Case, Couloir, Fenetre, IcoMedecin, IcoPmi, IcoPsy, Main, NuageB, Panneau, Planning, Punaise, Questionnaire, Salle, Sat, Semaines, Siege, TableDessus, VERT,
} from "./kitB";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const T = (si: number, w?: string, nth = 0) => wt(VO, si, w, nth);
/** Temps de la voix (global) à partir du temps local d'un plan qui commence à la phrase si. */
const gl = (t: number, si: number) => t + VO.sentences[si].start - 0.06;
/** Étiquette du compteur de jours (repère écran, en haut à droite). */
const Jour = ({ text, at = 0.2 }: { text: string; at?: number }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <Pop at={at} x={1690} y={150} r={4}>
      <rect x={-105} y={-58} width={210} height={84} rx={22} fill={PAPER} stroke={GRIS} strokeWidth={5} />
      <Tx x={0} y={6} text={text} size={60} color={GRIS} halo={false} />
    </Pop>
  </svg>
);

// ---------- Le repas vu de dessus ----------
const Q: [string, number, number, number][] = [["Il fait ses nuits ?", 600, 140, 1], ["Il pèse combien ?", 1020, 630, 2], ["Il a tes yeux !", 1380, 450, 3]];
/** Bulles des questions, toutes reliées à Noé (nx, ny). show(k) = instant d'apparition (local) ou null. */
const Questions = ({ nx, ny, show, red = false, fadeFirst }: { nx: number; ny: number; show: (k: number) => number; red?: boolean; fadeFirst?: number }) => {
  const { t } = useShot();
  return (
    <>
      {Q.map(([q, x, y, k], i) => (
        <Pop key={q} at={show(k)} until={i === 0 ? fadeFirst : undefined}>
          <Ink d={`M${x} ${y + (y < 400 ? 50 : -50)} L${nx + (x - nx) * 0.25} ${ny + (y - ny) * 0.25}`} width={5} color={red ? ACCENT : GRIS} p={ease(t, show(k) + 0.1, show(k) + 0.5)} />
          <G x={x} y={y} s={0.82}><Bulle text={q} size={58} tail={0} /></G>
        </Pop>
      ))}
    </>
  );
};
const A1 = () => {
  const { t, at, dur } = useShot();
  const nx = ease(t, 0.3, dur, 640, 1220), ny = 330 + Math.sin(t * 3) * 8;
  return (
    <>
      <Sc z={[1, 1.06]} cy={560}>
        <TableDessus nx={nx} ny={ny} />
        <Questions nx={nx} ny={ny} show={(k) => at(k)} fadeFirst={at(3) + 0.2} />
      </Sc>
      <Jour text="J+40" />
      {[1, 2, 3].map((k) => <S key={k} at={at(k)} f="pop2" v={0.35} />)}
    </>
  );
};
const A2 = () => {
  const { t, at } = useShot();
  const p = at(0, "puis");
  if (t < p - 0.1) return (
    <>
      <Sc z={[1.32, 1.42]} cx={900} cy={470}>
        <TableDessus nx={1000} ny={330} />
        <Questions nx={1000} ny={330} show={(k) => 0.15 + k * 0.18} />
        <Fade at={1.4}><G x={380} y={420} s={0.5}><Bulle text="…" size={70} tail={0} color={GRIS} /></G></Fade>
      </Sc>
      {[1, 2, 3].map((k) => <S key={k} at={0.15 + k * 0.18} f="pop" v={0.18} />)}
    </>
  );
  return (
    <>
      <Sc z={[1.9, 2.05]} cx={ease(t, p - 0.1, p + 0.35, 1000, 1480)} cy={530}>
        <TableDessus nx={1000} ny={330} bout={{ mouth: t > p + 1 ? "o" : "smile", look: [-9, 0] }} />
      </Sc>
      <S at={p - 0.1} f="swish" v={0.35} />
    </>
  );
};
const A3 = () => {
  const { t, at } = useShot();
  const s = at(0, "tu");
  return (
    <>
      <Sc z={[1.08, 1.0]} cy={520} shake={t > s && t < s + 0.6 ? 9 : 0}>
        <TableDessus nx={1220} ny={330} clara={{ mouth: t > s + 0.3 ? "flat" : "fake", eyes: t > s + 0.3 ? "closed" : "open" }} bout={{ mouth: "o" }} />
        <Pop at={s} x={1060} y={440} damping={9}><PhraseH k={5} text="Tu dois être" /></Pop>
        <Pop at={s + 0.35} x={1060} y={620} damping={9}><PhraseH k={5} text="tellement heureuse !" /></Pop>
      </Sc>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Flash t={t} at={s} strength={0.3} /></svg>
      <S at={s} f="stamp" v={0.45} />
      <S at={s + 0.35} f="subboom" v={0.4} />
    </>
  );
};
// Clara se lève, va à la salle de bains, ferme la porte ; plan fixe, la lumière dessous.
const FamilleCote = ({ up = 0 }: { up?: number }) => (
  <g>
    <Ink d="M100 800 H1820" width={7} />
    {[[600, "oncle"], [800, "mere"], [1000, "voisine"], [1200, "malik"]].map(([x, w], i) => <Pers key={i} who={w as "oncle"} x={x as number} y={565} s={0.5} sit mouth="smile" brows="relaxed" look={[-6, 0]} />)}
    <Ink d="M480 615 h860 v22 h-860 z M520 637 V800 M1300 637 V800" width={9} fill="#F1E6D2" />
    {up > 0 ? <Pers who="clara" x={1450} y={512} s={0.6} mouth="flat" brows="worried" messy={0.7} arms="down" look={[10, 0]} /> : <Pers who="clara" x={1440} y={565} s={0.5} sit mouth="fake" brows="worried" messy={0.7} flip />}
  </g>
);
const A4 = () => {
  const { t, at } = useShot();
  const lv = at(0, "leve"), va = at(0, "va"), fe = at(0, "ferme"), door = fe + 0.35;
  if (t < va - 0.1) return (
    <>
      <Sc z={[1.15, 1.22]} cx={1150} cy={560}><FamilleCote up={t > lv + 0.15 ? 1 : 0} /></Sc>
      <S at={lv + 0.15} f="creak" v={0.35} />
    </>
  );
  if (t < fe) return (
    <>
      <Sc z={[1.05, 1.1]}>
        <Couloir x={1300} open={0.85} light={0}>
          <Pers who="clara" x={ease(t, va, fe, 420, 1180)} y={532} s={0.6} walk={t * 6} mouth="flat" brows="worried" messy={0.7} />
        </Couloir>
      </Sc>
    </>
  );
  const shut = ease(t, fe, door, 0.85, 0);
  return (
    <>
      <Sc z={[1.28, 1.34]} cx={1300} cy={600}>
        <Couloir x={1300} open={shut} light={t > door ? 1 : 0.4} />
      </Sc>
      <S at={door} f="porte" v={0.55} />
    </>
  );
};
// Malik la trouve, de jour, au même endroit que l'accroche.
const SdbJour = ({ malik = "floor", mx = 1290, clara = {}, mk = {}, children }: { malik?: "floor" | "walk" | "none"; mx?: number; clara?: Partial<React.ComponentProps<typeof Pers>>; mk?: Partial<React.ComponentProps<typeof Pers>>; children?: React.ReactNode }) => (
  <SalleDeBain machineX={760}>
    <Pers who="clara" x={1000} y={556} s={0.8} floor arms="knees" brows="worried" mouth="flat" messy={1} slump={0.4} look={[0, 8]} {...clara} />
    {malik === "floor" && <Pers who="malik" x={mx} y={556} s={0.8} floor flip arms="hand" brows="worried" mouth="flat" look={[-8, 4]} {...mk} />}
    {malik === "walk" && <Pers who="malik" x={mx} y={436} s={0.8} flip brows="worried" mouth="o" {...mk} />}
    {children}
  </SalleDeBain>
);
const A5 = () => {
  const { t, at } = useShot();
  const mc = at(0, "machine"), co = at(0, "comme"), pr = at(0, "premiere");
  if (t < co - 0.1) {
    const down = t > mc;
    return (
      <>
        <Sc z={[1.08, 1.16]} cx={1080} cy={540}>
          <SdbJour malik={down ? "floor" : "walk"} mx={down ? 1290 : ease(t, 0.2, mc, 1720, 1420)} mk={down ? { arms: "down" } : { walk: t * 6 }} />
        </Sc>
        <S at={0.25} f="porte" v={0.25} />
        <S at={mc} f="tissu" v={0.4} />
      </>
    );
  }
  if (t < pr - 0.1) return (
    <>
      <Sat id="flashA5" k={0.35}><NuitSdb z={[1.3, 1.24]} cy={640} cx={1000} /></Sat>
      <S at={co - 0.1} f="whoosh" v={0.25} />
      <S at={co} f="babyphone" v={0.3} />
    </>
  );
  return <Sc z={[1.5, 1.58]} cx={1140} cy={640}><SdbJour /></Sc>;
};
const A6 = () => {
  const { t, at } = useShot();
  const al = at(0, "alors");
  if (t < al - 0.1) return (
    <Sc z={[2.4, 2.55]} cx={1260} cy={560}>
      <SdbJour mk={{ mouth: Math.floor(t * 2.2) % 2 ? "o" : "flat", look: [-10, 2] }} />
      <Pop at={0.8} x={1420} y={400} s={0.42}><Bulle text="…" size={90} tail={-1} /></Pop>
    </Sc>
  );
  return <Sc z={[2.3, 2.45]} cx={1040} cy={560}><SdbJour clara={{ look: [10, 0] }} /></Sc>;
};
const A7 = () => {
  const { t, at } = useShot();
  const fa = at(0, "faire"), land = at(0, "avec");
  if (t < fa - 0.1) return <Sc z={[1.7, 1.78]} cx={1140} cy={600}><SdbJour mk={{ mouth: Math.floor(t * 5) % 2 ? "o" : "flat", brows: "relaxed" }} clara={{ look: [10, 0] }} /></Sc>;
  const y = ease(t, fa, land, -180, 0);
  return (
    <>
      <Sc z={[1.05, 1.1]}>
        <Ink d="M100 640 L650 625" width={9} />
        <G x={820} y={620} s={1.6}><Main fill="#efe3cf" /></G>
        <Ink d={`M1820 ${560 + y} L1300 ${585 + y}`} width={9} />
        <G x={1120} y={590 + y} s={1.6}><g transform="scale(-1 1)"><Main /></g></G>
      </Sc>
      <S at={land} f="tissu" v={0.55} />
    </>
  );
};
const A8 = () => {
  const { t, dur } = useShot();
  const g = ease(t, 0.25, dur - 0.3);
  return (
    <>
      <Sc z={[1.7, 1.8]} cx={1150} cy={620}>
        <SdbJour clara={{ arms: g < 0.6 ? "give" : "knees", look: [10, 0] }} mk={{ arms: "hand", look: [-6, 6] }} />
        <G x={1110 + g * 70} y={690 - Math.sin(g * Math.PI) * 30} s={0.22} r={-10 + g * 20}><Carnet lines={CARNET_L} margin={CARNET_M} /></G>
      </Sc>
      <S at={0.25} f="swish" v={0.3} />
      <S at={dur - 0.3} f="tissu" v={0.35} />
    </>
  );
};
const A9 = () => {
  const { t, at } = useShot();
  const co = at(0, "comprend"), fa = at(0, "fatigue"), le = at(0, "lendemain");
  if (t < co - 0.1) return (
    <>
      <Sc z={[1.5, 1.56]} cx={1060} cy={ease(t, 0, co, 540, 580)}>
        <G x={960} y={500}><Carnet lines={CARNET_L} margin={CARNET_M} press={0.6} /></G>
      </Sc>
      <S at={0} f="page" v={0.35} />
    </>
  );
  if (t < le - 0.1) return (
    <>
      <Sc z={[1.75, 1.85]} cx={CX} cy={470}>
        <Pers who="malik" x={CX} y={380} s={0.75} arms="give" mouth={t > fa ? "o" : "flat"} brows={t > fa ? "worried" : "none"} look={[0, 10]}>
          <g transform="translate(150 150) scale(0.42) rotate(-10)"><Carnet lines={CARNET_L} margin={CARNET_M} /></g>
        </Pers>
      </Sc>
      <S at={fa} f="subboom" v={0.3} />
    </>
  );
  return (
    <>
      <Sc z={[1.12, 1.18]} cy={520}>
        <Ink d="M100 800 H1820" width={7} />
        <Pers who="malik" x={820} y={330} s={0.8} arms="phone" mouth={Math.floor(t * 4) % 2 ? "o" : "flat"} brows="worried"><rect x={40} y={150} width={50} height={86} rx={10} fill={PAPER} stroke={INK} strokeWidth={7} /></Pers>
        <Pers who="clara" x={1140} y={330} s={0.8} arms="cradle" baby="dort" mouth="flat" brows="worried" messy={1} flip look={[-8, 0]} />
        <Pop at={le + 0.5} x={760} y={170} s={0.9}><Bulle text="Bonjour, c'est pour un rendez-vous…" size={52} tail={1} /></Pop>
      </Sc>
      {[0, 0.12, 0.24].map((k) => <S key={k} at={le + k} f="touche" v={0.3} />)}
      <S at={le + 0.5} f="pop" v={0.25} />
    </>
  );
};
// L'entretien postnatal précoce : semaines 4 à 8.
const A10 = () => {
  const { t, at } = useShot();
  const me = at(0, "mere"), en = at(0, "entretien"), q4 = at(0, "quatrieme"), h8 = at(0, "huitieme"), ju = at(0, "justement");
  const cal = (
    <>
      <G x={1040} y={470}><Semaines frame={ease(t, q4, h8 + 0.4)} glow={ease(t, h8, h8 + 0.6)} /></G>
      <Pop at={en} x={520} y={420} r={-4}><Tx x={0} y={0} text="entretien" size={76} color={VERT} /><Tx x={0} y={80} text="postnatal" size={76} color={VERT} /></Pop>
    </>
  );
  if (t < me - 0.1) return (
    <>
      <Sc z={[1, 1.06]}>
        <Pop at={0.15} x={CX} y={440} r={-3}><Tx x={0} y={0} text="depuis 2022" size={150} /></Pop>
        <Fade at={0.6}><Tx x={CX} y={560} text="en France" size={70} color={GRIS} /></Fade>
      </Sc>
      <S at={0.15} f="pop2" v={0.35} />
    </>
  );
  if (t < q4 - 0.1) return <><Sc z={[1, 1.05]}><Pop at={me}>{cal}</Pop></Sc><S at={me} f="page" v={0.3} /><S at={en} f="scribble" v={0.3} /></>;
  if (t < ju - 0.1) return <><Sc z={[1.38, 1.5]} cx={900} cy={530}>{cal}</Sc><S at={q4} f="scribble" v={0.35} /><S at={h8 + 0.4} f="ding" v={0.35} /></>;
  const lx = ease(t, ju, ju + 1.2, 1500, 1040);
  return (
    <>
      <Sc z={[1.1, 1.14]} cx={1000} cy={480}>
        {cal}
        <G x={lx} y={560}><Ink d="M0 0 a70 70 0 1 0 0.1 0 M50 120 l70 80" width={11} fill="rgba(255,255,255,0.25)" /></G>
      </Sc>
      <S at={ju} f="swish" v={0.3} />
      <S at={ju + 1.2} f="sparkle" v={0.3} />
    </>
  );
};
const A11 = () => {
  const { t, at } = useShot();
  const ch = at(0, "charge"), be = at(0, "beaucoup"), ex = at(0, "existe");
  if (t < be - 0.1) return (
    <>
      <Sc z={[1.05, 1.1]}>
        <G x={1040} y={470} o={0.25}><Semaines frame={1} glow={1} /></G>
        <Pop at={ch - 0.2} x={CX} y={480} r={-5} damping={9}>
          <rect x={-340} y={-90} width={680} height={150} rx={30} fill={PAPER} stroke={VERT} strokeWidth={10} />
          <Ink d="M-290 -20 l30 34 l50 -64" width={12} color={VERT} />
          <Tx x={40} y={22} text="pris en charge" size={90} color={VERT} halo={false} />
        </Pop>
      </Sc>
      <S at={ch - 0.2} f="stamp" v={0.4} />
    </>
  );
  const push = ease(t, ex - 0.4, ex + 0.5);
  return (
    <>
      <Sc z={[1.15, 1.08]} cy={470}>
        <G x={CX} y={470}><Panneau push={push} /></G>
        <G x={ease(t, be, ex - 0.4, 1640, 1240) + push * 80} y={ease(t, be, ex - 0.4, 900, 560)} r={-70}><Doigt /></G>
      </Sc>
      <S at={ex - 0.4} f="swish" v={0.4} />
      <S at={ex + 0.3} f="sparkle" v={0.25} />
    </>
  );
};
// La salle d'attente : réponses préparées, caméo Tom et Lou.
const Attente = ({ clara = {} }: { clara?: Partial<React.ComponentProps<typeof Pers>> }) => {
  const { t } = useShot();
  return (
    <Salle>
      {[620, 820, 1360, 1560].map((x) => <Siege key={x} x={x} y={713} h={87} />)}
      <Pers who="clara" x={620} y={509} s={0.62} sit arms="cradle" baby="dort" mouth="fake" brows="worried" messy={0.8} {...clara} />
      <Perso who="tom" x={1360} y={502} s={0.6} sit mouth="smile" brows="relaxed" look={[8, 6]} />
      <Perso who="lou" x={1560} y={600} s={0.42} sit arms="front" mouth="smile" look={[0, 14]}>
        <g transform={`translate(120 270) rotate(${Math.sin(t * 8) * 4})`}><rect x={-60} y={-40} width={120} height={80} fill="#FFFFFF" stroke={INK} strokeWidth={6} /><Ink d="M-30 10 q20 -30 40 0" width={6} color="#3d6fb6" /></g>
      </Perso>
    </Salle>
  );
};
const A12 = () => {
  const { t, at } = useShot();
  const pr = at(0, "prepare"), pq = at(0, "presque"), ci = at(0, "cinq"), to = at(0, "tout");
  if (t < pr - 0.1) return <Sc z={[1, 1.05]}><Attente /></Sc>;
  if (t < pq - 0.1) return (
    <>
      <Sc z={[2.4, 2.5]} cx={1540} cy={640}><Attente /></Sc>
      <S at={pr} f="scribble" v={0.2} />
    </>
  );
  return (
    <>
      <Sc z={[1.45, 1.52]} cx={760} cy={470}>
        <Attente clara={{ look: [6, -8] }} />
        <Pop at={pq} x={440} y={250} s={0.8}><Bulle text="presque ses nuits" size={56} tail={1} /></Pop>
        <Pop at={ci} x={830} y={200} s={0.8}><Bulle text="5,2 kg" size={60} tail={-1} /></Pop>
        <Pop at={to} x={420} y={385} s={0.8}><Bulle text="tout va bien" size={60} tail={-1} /></Pop>
      </Sc>
      {[pq, ci, to].map((a) => <S key={a} at={a} f="pop" v={0.3} />)}
    </>
  );
};
// Le bureau d'Anne : les phrases « tellement heureuse » punaisées partout.
const PH: [number, number, number][] = [[360, 200, 3], [960, 160, 2], [1540, 210, 3], [660, 390, 1], [1260, 380, 2]];
const Bureau3 = ({ fallAt = T(17, "comment"), g, clara = {}, anne = {}, noe = "balance", children }: { fallAt?: number; g: number; clara?: Partial<React.ComponentProps<typeof Pers>>; anne?: Partial<React.ComponentProps<typeof Pers>>; noe?: "balance" | "bras"; children?: React.ReactNode }) => (
  <g>
    <Salle poster={false}>
      {PH.map(([x, y, k], i) => {
        const f0 = fallAt + [0, 0.5, 0.25, 0.75, 1.0][i];
        return <G key={i} x={x} y={y}><Punaise k={k} fall={interpolate(g, [f0, f0 + 1.7], [0, 1], clamp)} sway={i} /></G>;
      })}
      <Siege x={640} y={714} h={86} />
      <Siege x={1300} y={714} h={86} flip />
      <Bureau />
      <Pers who="clara" x={640} y={509} s={0.62} sit mouth="flat" brows="worried" messy={0.8} look={[8, 0]} arms={noe === "bras" ? "cradle" : "down"} baby={noe === "bras" ? "dort" : undefined} {...clara} />
      <Pers who="anne" x={1300} y={509} s={0.62} sit flip mouth="flat" brows="relaxed" look={[-8, 0]} arms="pen" {...anne} />
      {noe === "balance" && <><G x={960} y={630} s={0.5}><Balance kg="5,2 kg" /></G><G x={955} y={585}><Bebe mood="calme" s={0.5} /></G></>}
      {children}
    </Salle>
  </g>
);
const A13 = () => {
  const { t, at } = useShot();
  const pe = at(0, "pese"), po = at(0, "pose"), st = at(0, "stylo"), re = at(0, "regarde");
  const g = gl(t, 15);
  if (t < po - 0.1) return (
    <>
      <Sc z={[1.02, 1.08]} cy={500}><Bureau3 g={g} anne={{ arms: "give" }} /></Sc>
      <S at={pe} f="ding1" v={0.3} />
    </>
  );
  if (t < re - 0.1) {
    const land = st + 0.15;
    return (
      <>
        <Sc z={[3.0, 3.15]} cx={1110} cy={610}>
          <Bureau3 g={g}><G x={1110} y={ease(t, po, land, 560, 640)} r={ease(t, po, land, -25, -4)} s={0.6}><Stylo /></G></Bureau3>
        </Sc>
        <S at={land} f="toc" v={0.7} />
      </>
    );
  }
  return <Sc z={[2.5, 2.62]} cx={1270} cy={490}><Bureau3 g={g} anne={{ arms: "down", look: [-12, 0] }}><G x={1110} y={640} r={-4} s={0.6}><Stylo /></G></Bureau3></Sc>;
};
const A14 = () => {
  const { t, at } = useShot();
  const pe = at(0, "personne"), g = gl(t, 16);
  if (t < pe - 0.1) return <Sc z={[1.18, 1.24]} cy={420}><Bureau3 g={g} anne={{ arms: "down", look: [-12, 0] }} /></Sc>;
  return <Sc z={[2.9, 3.1]} cx={1300} cy={500}><Bureau3 g={g} anne={{ arms: "down", look: [-12, 0] }} /></Sc>;
};
const A15 = () => {
  const { t, at } = useShot();
  const co = at(0, "comment"), g = gl(t, 17), fall = T(17, "comment");
  return (
    <>
      <Sc z={[1.0, 1.05]} cy={480}>
        <Bureau3 g={g} fallAt={fall} anne={{ arms: "down", mouth: t > 0.2 && t < 2.4 && Math.floor(t * 5) % 2 ? "o" : "smile", look: [-12, 0] }} clara={{ eyes: t > co ? "wide" : "open", look: [10, -2] }} />
      </Sc>
      {[0, 0.5, 1.0].map((k) => <S key={k} at={co + k} f="whisper" v={0.12} />)}
    </>
  );
};
const A16 = () => {
  const { t, at, dur } = useShot();
  const el = at(0, "elle"), g = gl(t, 18);
  const r = ease(t, 0, dur, 900, 330);
  return (
    <Sc z={[1.3, t > el ? 2.3 : 1.9]} cx={ease(t, 0, dur, 900, 660)} cy={500}>
      <Bureau3 g={g} fallAt={T(17, "comment")} anne={{ arms: "down", mouth: "smile", look: [-12, 0] }} clara={{ eyes: "wide", look: [10, -2] }} />
      <Dim o={0.55} x={645} y={500} r={r} color="#3b3a44" />
    </Sc>
  );
};
// Clara pleure ; la dernière averse, puis le nuage s'éclaircit sur les bords.
const A17 = () => {
  const { t, at } = useShot();
  const tr = at(0, "troisieme"), lo = at(0, "lourd");
  const clara = <Pers who="clara" x={860} y={420} s={0.8} sit arms="face" mouth="cry" eyes="closed" brows="worried" tear={1} messy={1} slump={0.4} />;
  const main = <g><Ink d="M1840 520 L1110 560" width={8} /><G x={1000} y={565} s={0.7}><g transform="scale(-1 1)"><Main fill="#dfeaf0" /></g></G></g>;
  if (t < tr - 0.1) return (
    <>
      <Sc z={[2.0, 2.12]} cx={900} cy={520}>{clara}{main}</Sc>
      <S at={0.3} f="tissu" v={0.35} />
    </>
  );
  const clear = ease(t, lo - 0.3, lo + 0.9);
  return (
    <>
      <Sc z={[1.15, 1.22]} cx={900} cy={430}>
        {clara}{main}
        <G x={900} y={170}><NuageB clair={0.1 + clear * 0.45} rain={1 - clear} heavy s={1.25} sun={clear * 0.35} /></G>
      </Sc>
      <S at={lo + 0.2} f="remonte" v={0.3} />
    </>
  );
};
const A18 = () => {
  const { t, at } = useShot();
  const so = at(0, "sommeil"), pl = at(0, "plaisir"), pe = at(0, "peurs"), ju = at(0, "juger"), g = gl(t, 20);
  if (t < so - 0.1) return (
    <Sc z={[1.25, 1.32]} cy={540}>
      <Bureau3 g={g} noe="bras" anne={{ arms: "give", mouth: "smile" }} clara={{ brows: "worried", tear: 0.3 }}>
        <G x={1000} y={642} s={0.3} r={-4}><Questionnaire n={0} /></G>
      </Bureau3>
    </Sc>
  );
  if (t < ju - 0.1) {
    const n = (t > so ? 1 : 0) + (t > pl ? 1 : 0) + (t > pe ? 1 : 0);
    const tick = Math.max(0, ...[so, pl, pe].map((a, i) => (t > a + 0.45 ? i + Math.min(1, (t - a - 0.45) * 3) : 0)));
    return (
      <>
        <Sc z={[1.0, 1.06]} cy={470}><G x={CX} y={470}><Questionnaire n={n} ticks={tick} /></G></Sc>
        {[so, pl, pe].map((a) => <S key={a} at={a} f="pop" v={0.25} />)}
        {[so, pl, pe].map((a) => <S key={`d${a}`} at={a + 0.45} f="scribble" v={0.2} />)}
      </>
    );
  }
  return (
    <Sc z={[1.7, 1.78]} cx={980} cy={520}>
      <Bureau3 g={g} noe="bras" anne={{ arms: "down", mouth: "smile", brows: "relaxed" }} clara={{ brows: "relaxed", mouth: "flat", look: [10, 0] }} />
    </Sc>
  );
};
const A19 = () => {
  const { t, at } = useShot();
  const no = at(0, "nom"), so = at(0, "soigne"), g = gl(t, 21);
  return (
    <>
      <Sc z={[1.45, 1.52]} cx={1060} cy={450}>
        <Bureau3 g={g} noe="bras" anne={{ arms: "down", mouth: Math.floor(t * 5) % 2 && t < 3.6 ? "o" : "smile", brows: "relaxed" }} clara={{ brows: "relaxed", look: [10, -4] }} />
        <Pop at={no} x={900} y={180} s={0.8}><Pastille text="dépression post-partum" color={INK} size={50} /></Pop>
        <Pop at={so - 0.25} x={1160} y={330} s={0.85}><Bulle text="ça se soigne" size={64} tail={1} /></Pop>
        <Ink d="M1000 372 q160 -14 320 4" p={ease(t, so + 0.2, so + 0.6)} color={ACCENT} width={9} />
      </Sc>
      <S at={no} f="pop2" v={0.3} />
      <S at={so + 0.2} f="scribble" v={0.35} />
    </>
  );
};
// Les fils vers la PMI, la psychologue, le médecin.
const A20 = () => {
  const { t, at } = useShot();
  const ps = at(0, "psychologue"), me = at(0, "medecin"), al = at(0, "allaitement");
  const fil = (x: number, y: number, a: number) => <Ink d={`M960 560 Q${(960 + x) / 2} ${y - 120} ${x} ${y}`} width={6} color={VERT} p={ease(t, a, a + 0.45)} />;
  const scene = (
    <>
      <Ink d="M800 640 H1120" width={7} />
      {fil(540, 470, 0.1)}{fil(1360, 300, ps)}{fil(1360, 620, me)}
      <G x={380} y={470}><Case label="PMI"><IcoPmi /></Case></G>
      <G x={1520} y={300}><Case label="psychologue" on={ease(t, ps + 0.3, ps + 0.5)}><IcoPsy /></Case></G>
      <Fade at={me - 0.3}><G x={1520} y={620}><Case label="médecin" on={ease(t, me + 0.3, me + 0.5)}><IcoMedecin /></Case></G></Fade>
      <Pers who="clara" x={960} y={330} s={0.62} arms="cradle" baby="dort" mouth="flat" brows="relaxed" messy={0.6} />
      <Pop at={al} x={1220} y={760} s={0.55}><Biberon /><Ink d="M60 -40 l26 30 l50 -70" width={14} color={VERT} /></Pop>
    </>
  );
  const cam = t < ps - 0.1 ? { z: [1, 1.04] as [number, number], cx: CX, cy: 520 } : t < me - 0.1 ? { z: [1.35, 1.42] as [number, number], cx: 1300, cy: 360 } : t < al - 0.1 ? { z: [1.35, 1.42] as [number, number], cx: 1300, cy: 640 } : { z: [1.04, 1.0] as [number, number], cx: CX, cy: 520 };
  return (
    <>
      <Sc {...cam}>{scene}</Sc>
      <S at={ps + 0.3} f="ding1" v={0.35} />
      <S at={me + 0.3} f="ding2" v={0.35} />
      <S at={al} f="pop" v={0.3} />
    </>
  );
};
// La nouvelle organisation : le planning de la semaine.
const A21 = () => {
  const { t, at } = useShot();
  const pr = at(0, "prend"), nu = at(0, "nuits"), me = at(0, "mere"), vi = at(0, "vient"), se = at(0, "semaine");
  const plan = <G x={1020} y={340}><Planning nuits={ease(t, nu, nu + 1.2)} mamie={ease(t, vi, vi + 1.2)} /></G>;
  if (t < se - 0.55) {
    const cam = t < pr - 0.1 ? { z: [1, 1.05] as [number, number], cx: CX, cy: 480 } : t < me - 0.1 ? { z: [1.35, 1.42] as [number, number], cx: 1300, cy: 520 } : { z: [1.35, 1.42] as [number, number], cx: 820, cy: 430 };
    return (
      <>
        <Sc {...cam}>
          <Pop at={0.1}>{plan}</Pop>
        </Sc>
        <S at={0.1} f="page" v={0.3} />
        <S at={nu + 0.2} f="pop2" v={0.3} /><S at={nu + 0.7} f="pop2" v={0.3} />
        <S at={vi + 0.2} f="pop2" v={0.3} /><S at={vi + 0.7} f="pop2" v={0.3} />
      </>
    );
  }
  return (
    <>
      <Sc z={[1.25, 1.3]} cx={800} cy={700}>
        <Ink d={`${BED} ${PILLOW}`} width={8} />
        <G x={540} y={690} s={0.5} r={-80}><Pers who="clara" s={1} eyes="closed" mouth="smile" brows="relaxed" messy={0.4} /></G>
        <Ink d={BLANKET} width={8} fill={PAPER} />
        <Zz t={t} x={620} y={560} size={70} />
      </Sc>
      <S at={se - 0.5} f="yawn" v={0.2} />
    </>
  );
};
// « Des jours avec, des jours sans » : 4 plans très courts, puis le nuage qui s'éclaircit par paliers.
const A22 = () => {
  const { t, at } = useShot();
  const j0 = at(0, "jours"), av = at(0, "avec"), j1 = at(0, "jours", 1), sa = at(0, "sans"), nu = at(0, "nuage"), p0 = at(0, "petit"), p1 = at(0, "petit", 1), ec = at(0, "eclaircit");
  if (t < j0 - 0.1) return (
    <Sc z={[1, 1.05]} cy={470}>
      <Ink d="M100 800 H1820" width={7} />
      <Pers who="clara" x={CX} y={330} s={0.8} arms="cradle" baby="dort" mouth="flat" brows="relaxed" messy={0.5} />
      <G x={CX} y={170}><NuageB clair={0.15} /></G>
    </Sc>
  );
  if (t < nu - 0.1) {
    const k = t < av - 0.05 ? 0 : t < j1 - 0.05 ? 1 : t < sa - 0.05 ? 2 : 3;
    const clair = k % 2;
    return (
      <>
        <Sc z={k % 2 ? [1.25, 1.3] : [1.05, 1.1]} cx={k === 2 ? 900 : CX} cy={460}>
          <G x={CX} y={420}><Fenetre clair={clair} /></G>
          <Pers who="clara" x={k % 2 ? 720 : 1220} y={480} s={0.55} flip={k % 2 === 0} mouth={clair ? "smile" : "flat"} brows={clair ? "relaxed" : "worried"} arms="cradle" baby={clair ? "calme" : "dort"} messy={clair ? 0.3 : 0.9} />
        </Sc>
        {[j0, av, j1, sa].map((a, i) => <S key={i} at={a - 0.05} f="whip" v={0.22} />)}
      </>
    );
  }
  const c = t < p0 ? 0.15 : t < p1 ? 0.4 : t < ec ? 0.62 : 0.85;
  return (
    <>
      <Sc z={[1.4, 1.48]} cy={420}>
        <G x={CX} y={400} s={1.6}><NuageB clair={c} rain={t < p0 ? 0.5 : 0} sun={t > ec ? ease(t, ec, ec + 0.6) * 0.4 : 0} /></G>
      </Sc>
      <S at={p0} f="ding1" v={0.3} /><S at={p1} f="ding2" v={0.3} /><S at={ec} f="ding3" v={0.3} />
    </>
  );
};
// Le 2e sourire de Noé, en miroir du premier : la couleur revient.
const A23 = () => {
  const { t, at } = useShot();
  const so = at(0, "sourit"), cl = at(0, "clara"), qu = at(0, "quelque");
  if (t < cl - 0.1) return (
    <>
      <Sat id="satA23a" k={0.15}>
        <Sc z={[1.0, 1.06]} cx={CX} cy={500}>
          <G x={1060} y={520} s={3.6}><Bebe mood={t > so ? "sourit" : "calme"} /></G>
          <Fade at={so}><circle cx={790} cy={548} r={30} fill={ROSE} opacity={0.85} /><circle cx={970} cy={548} r={30} fill={ROSE} opacity={0.85} /></Fade>
        </Sc>
      </Sat>
      <Jour text="J+70" />
      <S at={so} f="boite" v={0.45} />
    </>
  );
  const k = ease(t, qu - 0.2, qu + 0.6, 0.12, 1);
  return (
    <>
      <Sat id="satA23b" k={k}>
        <Sc z={[1.9, 2.0]} cx={980} cy={450}>
          <Pers who="clara" x={900} y={330} s={0.8} arms="cradle" baby="sourit" mouth="flat" brows="relaxed" eyes={t > qu ? "wide" : "open"} blush={ease(t, qu, qu + 0.5) * 0.8} look={[8, 8]} messy={0.5} />
          <G x={1250} y={260} s={0.6} o={k}><NuageB clair={0.9} sun={0.6} /></G>
        </Sc>
      </Sat>
      <S at={qu} f="sparkle" v={0.35} />
      <S at={qu + 0.2} f="boite" v={0.35} />
    </>
  );
};
const A24 = () => {
  const { t, at } = useShot();
  const so = at(0, "sourit"), vr = at(0, "vrai");
  if (t < vr - 0.1) {
    const real = t > so + 0.15;
    return (
      <>
        <Sc z={[3.6, 3.75]} cx={900} cy={372}>
          <Pers who="clara" x={900} y={330} s={0.8} arms="cradle" baby="sourit" mouth={real ? "smile" : "flat"} brows="relaxed" look={[8, 8]} messy={0.5} />
          {/* l'ancien sourire rouge « dessiné par-dessus » s'efface et tombe */}
          <g opacity={real ? interpolate(t, [so + 0.15, so + 0.8], [1, 0], clamp) : 1} transform={`translate(0 ${real ? (t - so - 0.15) * 40 : 0})`}>
            <Ink d="M868 354 q32 27 64 0" width={6} color={ACCENT} opacity={0.75} />
          </g>
        </Sc>
        <S at={so + 0.15} f="chime" v={0.3} />
      </>
    );
  }
  return (
    <>
      <Sc z={[1.5, 1.4]} cx={CX} cy={430}>
        <Ink d="M100 800 H1820" width={7} />
        <Pers who="clara" x={900} y={330} s={0.8} arms="cradle" baby="sourit" mouth="smile" brows="relaxed" look={[8, 8]} messy={0.4} blush={0.6} />
        <G x={1250} y={190} s={0.7}><NuageB clair={0.9} sun={0.6} /></G>
      </Sc>
      <S at={vr} f="boite" v={0.3} />
    </>
  );
};

const shots: Shot[] = [
  { C: A1, n: 4 }, { C: A2, i: "cut" }, { C: A3, i: "cut" }, { C: A4, i: "cut" }, { C: A5, i: "page" }, { C: A6, i: "cut" }, { C: A7, i: "cut" }, { C: A8, i: "cut" },
  { C: A9, i: "cut" }, { C: A10, i: "ink" }, { C: A11, i: "cut" }, { C: A12, i: "page" }, { C: A13, i: "fade" }, { C: A14, i: "cut" }, { C: A15, i: "cut" }, { C: A16, i: "cut" },
  { C: A17, i: "cut" }, { C: A18, i: "fade" }, { C: A19, i: "cut" }, { C: A20, i: "ink" }, { C: A21, i: "page" }, { C: A22, i: "fade" }, { C: A23, i: "fade" }, { C: A24, i: "cut" },
];
const TAIL = 0.4;
export const PPACTE3_S = chapterSeconds(VO, true, TAIL);
// Sons d'ambiance en temps absolu (carton + voix) ; la musique n'entre qu'à « Et vous, Clara… ».
const DOOR = CARD + T(6, "ferme") + 0.35;
const MUS = CARD + VO.sentences[17].start;
const MUS_LEN = PPACTE3_S - MUS;
const Ambiances = () => (
  <>
    <Boucle a={CARD - 0.2} b={DOOR} f="murmure" v={0.22} />
    <Boucle a={CARD + VO.sentences[7].start - 0.1} b={CARD + VO.sentences[12].start} f="nuit" v={0.06} piece={10} />
    <Boucle a={CARD + VO.sentences[14].start - 0.1} b={CARD + VO.sentences[15].start + 1} f="murmure" v={0.07} />
    <Boucle a={CARD + VO.sentences[15].start} b={CARD + VO.sentences[16].end} f="acouphene" v={0.05} piece={4} />
    <Sequence from={Math.round(MUS * 30)} name="Musique acte 3">
      <Audio src={staticFile("musique-pp-acte3.mp3")} volume={(f) => 0.09 * interpolate(f, [0, 60, MUS_LEN * 30 - 50, MUS_LEN * 30 - 2], [0, 1, 1, 0], clamp)} />
    </Sequence>
  </>
);
export const PpActe3 = () => (
  <Chapter prefix="pp" slug="acte3" VO={VO} shots={shots} card={["Acte 3", "Et vous, ça va ?"]} tail={TAIL}
    keywords={["heureuse", "porte", "semblant", "carnet", "fatigue", "entretien", "vous", "pleure", "soigne", "psychologue", "nuage", "sourit", "vrai"]}
    overlay={<Ambiances />} />
);
