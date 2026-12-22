// Acte 2 · « La règle des deux semaines » : le calendrier, le premier sourire (son étouffé, couleur qui part),
// les signes, les trois chocs dans la salle des machines, les chiffres, le 3114, « Oui. Ça va. ».
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Cam, Flash } from "../film2/kit2";
import { G } from "../film2/cast";
import VO from "../data/pp-acte2.vo.json";
import { CARD, Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Shot, Tx, Typed, useShot } from "../long/engine";
import { Carte3114 } from "../long/props";
import { ACCENT, Bebe, BLEU_CLAIR, Calendrier, Carnet, CARNET_L, CARNET_M, Couffin, FaceP, GREY, GRIS, GRIS_CASE, Ink, INK, Pastille, PAPER, Pers, PetitNuage, PhraseH, TableLanger, Tele } from "./kit";
import { BLEU, Bureau, ClaraCouchee, Coches, Compteur, Frise, Machines, MereC, Porte, Rembobine, Salon, SOL, Sonnette, Tasse, TelSobre, Uni, Vague } from "./kitA";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NUIT = "#1d2238";
const Cm = ({ a, b, z = [1, 1.05], cx = CX, cy = 540, shake = 0, children }: { a: number; b: number; z?: [number, number]; cx?: number | [number, number]; cy?: number | [number, number]; shake?: number; children: React.ReactNode }) => {
  const { t } = useShot();
  const k = interpolate(t, [a, b], [0, 1], clamp);
  const v = (q: number | [number, number]) => (typeof q === "number" ? q : q[0] + (q[1] - q[0]) * ease(k, 0, 1));
  return <Cam z={z[0] + (z[1] - z[0]) * k} cx={v(cx)} cy={v(cy)} shake={shake}>{children}</Cam>;
};
const beat = (t: number, cuts: number[]) => cuts.reduce((n, c, i) => (t >= c ? i : n), 0);
const Ecran = ({ children }: { children: React.ReactNode }) => <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
/** La couleur quitte l'image : g 0–1. */
const SansCouleur = ({ g, children }: { g: number; children: React.ReactNode }) => (
  <AbsoluteFill style={{ filter: `grayscale(${g}) contrast(${1 - 0.12 * g})` }}>
    <Ecran><rect width={1920} height={1080} fill="#e6e4e1" opacity={0.85 * g} /></Ecran>
    {children}
  </AbsoluteFill>
);

// ---------- Calendrier (index = jour J) ----------
const CAL = { x: CX, y: 520 };
const Cal = ({ blue = 0, grey = 0, mark, bracket = 0, dim = 1 }: { blue?: number; grey?: number; mark?: number; bracket?: number; dim?: number }) => (
  <g opacity={dim}>
    <G x={CAL.x} y={CAL.y}>
      <Calendrier n={42} c={96} mark={mark} colorOf={(i) => (i <= grey && i >= 3 ? GRIS_CASE : i >= 3 && i <= 10 && i <= blue ? BLEU_CLAIR : null)} />
      {bracket > 0 && <><Ink d="M-366 -282 h-18 v180 h18" p={bracket} width={8} color={BLEU} /><g opacity={bracket}><Tx x={-560} y={-206} text="moins de" size={60} color={BLEU} /><Tx x={-560} y={-136} text="2 semaines" size={60} color={BLEU} /></g></>}
    </G>
  </g>
);

// 1. Raccord : le carnet devient le calendrier.
const B1 = () => {
  const { t, dur } = useShot();
  const k = ease(t, 0.35, 1.0);
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.04]}>
        {k < 1 && <G x={CX} y={540} s={1 + 0.35 * k} o={1 - k}><Carnet lines={CARNET_L} margin={CARNET_M} /></G>}
        {k > 0 && <G x={CX} y={520 - 520 * 0} s={0.75 + 0.25 * k} o={k}><G x={-CX} y={-520}><Cal /></G></G>}
      </Cm>
      <S at={0.3} f="whoosh" v={0.3} />
      <S at={0.9} f="page" v={0.3} />
    </>
  );
};
// 2. Le baby blues : jours 3 à 10 en bleu, puis l'accolade « moins de deux semaines ».
const B2 = () => {
  const { t, at, dur } = useShot();
  const ar = at(0, "arrive"), ds = at(0, "deux");
  const blue = interpolate(t, [ar, ar + 1.6], [2, 10], clamp);
  return (
    <>
      <Cm a={0} b={dur} z={[1.02, 1.08]} cy={500}>
        <Cal blue={blue} bracket={ease(t, ds, ds + 0.5)} />
        <Pop at={at(0, "baby")} x={1530} y={330} r={-4}><Pastille text="baby blues" color={BLEU} size={56} /></Pop>
      </Cm>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <S key={i} at={ar + i * 0.2} f="tick" v={0.18} />)}
      <S at={ds} f="swish" v={0.25} />
    </>
  );
};
// 3. La dépression post-partum s'installe : les cases deviennent grises et continuent, case après case.
const B3 = () => {
  const { t, at, dur } = useShot();
  const dp = at(0, "depression"), si = at(0, "s'installe");
  const grey = interpolate(t, [si, dur], [2, 26], clamp);
  return (
    <>
      <Cm a={0} b={dur} z={[1.05, 1.14]} cy={[500, 560]}>
        <Cal blue={10} grey={grey} />
        <Pop at={dp} x={1580} y={430} r={3}><Pastille text="dépression" color={GRIS} size={52} /></Pop>
        <Pop at={dp + 0.4} x={1580} y={540} r={-2}><Pastille text="post-partum" color={GRIS} size={52} /></Pop>
        <Pop at={at(0, "s'aggrave")} x={340} y={520} r={-4}><Tx x={0} y={0} text="ça dure," size={64} color={GRIS} /></Pop>
        <Pop at={at(0, "s'aggrave") + 0.1} x={340} y={600} r={-4}><Tx x={0} y={0} text="ça s'aggrave" size={64} color={GRIS} /></Pop>
      </Cm>
      {new Array(12).fill(0).map((_, i) => <S key={i} at={si + i * ((dur - si) / 12)} f="tick" v={0.16} />)}
      <S at={dp} f="drone" v={0.15} />
    </>
  );
};
// 4. Parfois des semaines ou des mois après, parfois pendant la grossesse : la frise et ses petits nuages gris.
const B4 = () => {
  const { t, at, dur } = useShot();
  const se = at(0, "semaines"), mo = at(0, "mois"), gr = at(0, "grossesse");
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.06]} cy={480}>
        <G x={CX} y={580} s={1.12}><Frise p={ease(t, 0, 0.5)} /></G>
        <Pop at={0.2} x={CX + 40} y={470} s={0.85}><Bebe mood="dort" /></Pop>
        <Pop at={se} x={CX + 370} y={400} s={0.7}><PetitNuage gris={1.1} /></Pop>
        <Pop at={mo} x={CX + 670} y={400} s={0.7}><PetitNuage gris={1.1} /></Pop>
        <Pop at={gr} x={CX - 580} y={400} s={0.7}><PetitNuage gris={1.1} /></Pop>
      </Cm>
      {[se, mo, gr].map((a, k) => <S key={k} at={a} f="puff" v={0.3} />)}
    </>
  );
};
// 5. « Deux semaines » tamponné en rouge (coup grave).
const B5 = () => {
  const { t, at, dur } = useShot();
  const a = at(0, "deux") + 0.1;
  return (
    <>
      <Cm a={0} b={dur} z={[1.12, 1.18]} cy={500} shake={interpolate(t, [a, a + 0.25], [10, 0], clamp)}>
        <Cal blue={10} grey={26} dim={0.3} />
        <Pop at={a} x={CX} y={500} r={-8} damping={8}>
          <rect x={-420} y={-120} width={840} height={200} rx={26} fill={PAPER} stroke={ACCENT} strokeWidth={14} opacity={0.95} />
          <Tx x={0} y={40} text="2 semaines" size={150} color={ACCENT} halo={false} />
        </Pop>
        <Pop at={at(0, "retenir")} x={CX} y={720}><Tx x={0} y={0} text="le chiffre à retenir" size={64} /></Pop>
      </Cm>
      <Ecran><Flash t={t} at={a} strength={0.35} /></Ecran>
      <S at={a} f="stamp" v={0.55} />
      <S at={a} f="subboom" v={0.4} />
    </>
  );
};
// 6. Et Clara en est à cinq : la case J+34 entourée, Clara regarde le calendrier.
const B6 = () => {
  const { t, at, dur } = useShot();
  const c = at(0, "cinq");
  return (
    <>
      <Cm a={0} b={dur} z={[1.0, 1.08]} cx={1060} cy={520}>
        <G x={330} y={0}><Cal blue={10} grey={34} mark={t > c ? 34 : undefined} /></G>
        <Pers who="clara" x={430} y={SOL - 480 * 0.78} s={0.78} arms="down" mouth="flat" brows="worried" look={[12, 0]} messy={1} />
        <G x={430} y={140} s={0.6}><PetitNuage gris={1.2} /></G>
        <Pop at={c} x={720} y={330} r={-3}><Tx x={0} y={0} text="5 semaines" size={80} color={ACCENT} /></Pop>
      </Cm>
      <S at={c} f="ding" v={0.35} />
    </>
  );
};
// 7. Ce jour-là : lumière douce, Noé sur la table à langer.
const B7 = () => {
  const { t, dur } = useShot();
  return (
    <>
      <Cm a={0} b={dur} z={[1.4, 1.55]} cx={930} cy={560}>
        <Ink d={`M120 ${SOL} H1800`} width={8} />
        <rect x={1330} y={310} width={300} height={230} fill="#FFF4D6" stroke={INK} strokeWidth={8} />
        <Ink d="M1480 310 v230 M1330 425 h300" width={6} />
                <G x={1100} y={SOL - 320}><TableLanger /></G>
        <G x={1120} y={SOL - 360} s={0.9}><Bebe mood="calme" /></G>
        <Pers who="clara" x={700} y={SOL - 480 * 0.8} s={0.8} arms="reach" mouth="flat" brows="none" look={[12, 8]} messy={1} />
      </Cm>
      <S at={0.1} f="chime" v={0.15} />
    </>
  );
};
// 8. Très gros plan : le premier vrai sourire de Noé (note de boîte à musique).
const B8 = () => {
  const { t, at, dur } = useShot();
  const so = at(0, "sourire");
  return (
    <>
      <Cm a={0} b={dur} z={[3.6, 4.1]} cx={1065} cy={SOL - 368}>
        <G x={1100} y={SOL - 320}><TableLanger /></G>
        <G x={1120} y={SOL - 360} s={0.9}><Bebe mood={t > so ? "sourit" : "calme"} /></G>
      </Cm>
      <S at={so} f="boite" v={0.45} />
      <S at={so + 0.05} f="sparkle" v={0.15} />
    </>
  );
};
// 9. « Et Clara… ne ressent rien. » Le son s'étouffe, la couleur part. Plan fixe, long.
const B9 = () => {
  const { t, dur } = useShot();
  const g = ease(t, 0, 0.6);
  return (
    <SansCouleur g={g}>
      <Cm a={0} b={dur} z={[2.0, 2.06]} cx={720} cy={420}>
        <Ink d={`M120 ${SOL} H1800`} width={8} />
        <G x={1100} y={SOL - 320}><TableLanger /></G>
        <G x={1120} y={SOL - 360} s={0.9}><Bebe mood="sourit" /></G>
        <Pers who="clara" x={700} y={SOL - 480 * 0.8} s={0.8} arms="reach" mouth="flat" brows="none" eyes="open" look={[14, 6]} messy={1} />
      </Cm>
    </SansCouleur>
  );
};
// 10. Ni joie, ni émotion, un grand vide (découpe blanche), puis une vague d'encre de culpabilité.
const B10 = () => {
  const { t, at, dur } = useShot();
  const jo = at(0, "joie"), em = at(0, "emotion"), vi = at(0, "vide"), va = at(0, "vague");
  return (
    <SansCouleur g={1}>
      <Cm a={0} b={dur} z={[1.3, 1.42]} cx={CX} cy={480}>
        <Pers who="clara" x={CX} y={300} s={0.95} arms="down" mouth="flat" brows="none" messy={1} />
        {t > vi - 0.1 && <ellipse cx={CX} cy={300 + 200 * 0.95} rx={70 * ease(t, vi - 0.1, vi + 0.4)} ry={90 * ease(t, vi - 0.1, vi + 0.4)} fill="#FFFFFF" stroke={INK} strokeWidth={5} strokeDasharray="14 10" />}
        <Pop at={jo} x={560} y={260} r={-6}><Tx x={0} y={0} text="joie ?" size={70} color={GRIS} /></Pop>
        <Pop at={em} x={1360} y={300} r={5}><Tx x={0} y={0} text="émotion ?" size={70} color={GRIS} /></Pop>
      </Cm>
      <Ecran><Vague p={ease(t, va - 0.2, va + 1.6)} top={interpolate(t, [va, dur], [700, 500], clamp)} /></Ecran>
      <S at={vi} f="deflate" v={0.3} />
      <S at={va - 0.2} f="whoosh" v={0.35} />
    </SansCouleur>
  );
};
// 11. Pensée de Clara : « Qu'est-ce qui ne va pas chez moi ? », tremblée. Le son et la couleur reviennent d'un coup.
const B11 = () => {
  const { t, dur } = useShot();
  const f = useCurrentFrame();
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.08]} cy={500} shake={3}>
        <G x={CX} y={470} r={Math.sin(f * 1.7) * 0.8}>
          <Typed x={0} y={0} text="Qu'est-ce qui ne va pas" at={0.05} cps={30} size={110} />
          <Typed x={0} y={140} text="chez moi ?" at={0.8} cps={20} size={130} color={ACCENT} />
        </G>
      </Cm>
      <S at={0.05} f="scribble" v={0.35} />
    </>
  );
};

// ---------- Colonne des signes (à gauche) ----------
const SIGNES = ["plus de plaisir", "pas de sommeil", "peur permanente", "culpabilité", "repli"];
const COL = (i: number): [number, number] => [330, 200 + i * 118];
const Colonne = ({ n, at = -9, move = -1 }: { n: number; at?: number; move?: number }) => {
  const { t } = useShot();
  return (
    <Ecran>
      {SIGNES.slice(0, n).map((s, i) => {
        const [x0, y0] = COL(i);
        const k = move < 0 ? 0 : ease(t, move + i * 0.08, move + 0.6 + i * 0.08);
        const x1 = i === 4 ? 960 : i % 2 === 0 ? 700 : 1220, y1 = 420 + Math.floor(i / 2) * 110;
        const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
        const last = i === n - 1 && at > -9;
        return last ? <Pop key={s} at={at} x={x} y={y} r={-2}><Pastille text={s} size={54} /></Pop> : <G key={s} x={x} y={y} r={-2}><Pastille text={s} size={54} /></G>;
      })}
    </Ecran>
  );
};
// 12. Signe n°1 : ne plus ressentir de plaisir. Ce qu'elle aime (café, musique, dessin) se décolore.
const B12 = () => {
  const { t, at, dur } = useShot();
  const re = at(0, "ressentir"), ai = at(0, "aime");
  const g = ease(t, at(0, "plaisir"), ai + 0.3);
  const col = (c: string) => (g > 0.5 ? GREY : c);
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.05]} cx={800} cy={540}>
        <Pers who="clara" x={1040} y={360} s={0.85} arms="down" mouth="flat" brows="worried" messy={1} />
        <G x={1450} y={560} o={1 - 0.5 * g}><Tasse steam={1 - g} /></G>
        <G x={1500} y={260} o={1 - 0.5 * g}><Ink d="M-30 60 a26 20 0 1 0 0.1 0 M-4 60 V-40 l60 -20 v70 M56 50 a26 20 0 1 0 0.1 0" width={8} color={col("#3d6fb6")} /></G>
        <G x={640} y={300} r={-30} o={1 - 0.5 * g}><Ink d="M-90 10 L80 -10 l20 4 l-20 10 L-90 20 z" width={7} fill={col("#E0A21B")} /></G>
      </Cm>
      <Colonne n={t > re ? 1 : 0} at={re} />
      <S at={re} f="stamp" v={0.45} />
    </>
  );
};
// 13. Rembobinage : on les a déjà vus chez Clara. Trois éclairs de l'acte 1.
const B13 = () => {
  const { t, at, dur } = useShot();
  const on = at(0, "on");
  const cuts = [on, on + 0.55, on + 1.1, on + 1.65];
  const i = t < on ? -1 : beat(t, cuts);
  const sc = [
    <G key="a" x={0} y={0}><G x={CX + 150} y={540} s={1.1}><Carnet lines={CARNET_L} margin={CARNET_M} /></G></G>,
    <G key="b" x={0} y={0}><G x={260} y={0}><ClaraCouchee eyes="wide" /></G><Dim o={0.6} x={930} y={560} r={360} color={NUIT} /></G>,
    <G key="c" x={0} y={0}><Pers who="clara" x={1100} y={SOL - 480 * 0.78} s={0.78} arms="reach" slump={0.7} eyes="wide" brows="worried" look={[10, 12]} messy={1} /><G x={1310} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G><Dim o={0.6} x={1200} y={560} r={400} color={NUIT} /></G>,
    <G key="d" x={0} y={0}><G x={1150} y={450} s={1.2}><PetitNuage gris={0.3} /></G></G>,
  ];
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.04]}>
        {i < 0 ? <Pers who="clara" x={1100} y={360} s={0.85} arms="down" mouth="flat" brows="worried" messy={1} /> : <g transform={`translate(${Math.sin(t * 60) * 6} 0)`}>{sc[i]}</g>}
        {i >= 0 && <Rembobine />}
      </Cm>
      <Colonne n={1} />
      <S at={on - 0.05} f="glitch" v={0.25} />
      {cuts.map((a, k) => <S key={k} at={a} f="swish" v={0.25} />)}
    </>
  );
};
// 14. Épuisée mais sans sommeil : rappel du plafond. Pastille 2.
const B14 = () => {
  const { t, at, dur } = useShot();
  const d = at(0, "dormir");
  return (
    <>
      <Cm a={0} b={dur} z={[1.0, 1.06]} cx={700} cy={540}>
        <ClaraCouchee eyes="wide" />
        <G x={1560} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G>
        <Dim o={0.65} x={900} y={580} r={520} color={NUIT} />
      </Cm>
      <Colonne n={t > d ? 2 : 1} at={d} />
      <S at={d} f="stamp" v={0.4} />
      <S at={0} f="nuit" v={0.25} />
    </>
  );
};
// 15. Anxiété qui ne lâche pas : vérifier, revérifier. Pastille 3.
const B15 = () => {
  const { t, at, dur } = useShot();
  const v = at(0, "verifier"), r = at(0, "reverifier");
  return (
    <>
      <Cm a={0} b={dur} z={[1.1, 1.16]} cx={900} cy={540}>
        <Pers who="clara" x={1100} y={SOL - 480 * 0.78} s={0.78} arms="reach" slump={t > v && t < r ? 0.8 : 0.5} eyes="wide" brows="worried" look={[10, 12]} messy={1} />
        <G x={1310} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G>
        <Dim o={0.65} x={1200} y={560} r={420} color={NUIT} />
        {t > v && <Tx x={1420} y={430} text={t > r ? "10" : "1"} size={130} color={t > r ? ACCENT : PAPER} halo={false} />}
      </Cm>
      <Colonne n={t > at(0, "lache") ? 3 : 2} at={at(0, "lache")} />
      <S at={at(0, "lache")} f="stamp" v={0.4} />
      <S at={v} f="babyphone" v={0.25} /><S at={r} f="babyphone" v={0.25} />
    </>
  );
};
// 16. Culpabilité énorme : la marge du carnet. Pastille 4.
const B16 = () => {
  const { t, at, dur } = useShot();
  const c = at(0, "culpabilite");
  return (
    <>
      <Cm a={0} b={dur} z={[1.6, 1.72]} cx={1060} cy={470}>
        <G x={1050} y={540} s={1.2}><Carnet lines={CARNET_L} margin={["fatiguée", "fatiguée", "je n'y", "arrive pas", "mauvaise", "mère"]} n={t > at(0, "mauvaise") ? 6 : 4} press={1} /></G>
      </Cm>
      <Colonne n={t > c ? 4 : 3} at={c} />
      <S at={c} f="stamp" v={0.4} />
      <S at={at(0, "mauvaise")} f="scribble" v={0.3} />
    </>
  );
};
// 17. Larme, porte fermée, café froid : pleurer, s'isoler, ne plus avoir envie. Pastille 5.
const B17 = () => {
  const { t, at, dur } = useShot();
  const is = at(0, "s'isoler"), ne = at(0, "ne", 1);
  const i = beat(t, [0, is - 0.05, ne - 0.05]);
  const scene = [
    <Cm key="l" a={0} b={is} z={[2.6, 2.8]} cx={1150} cy={420}><G x={1150} y={420}><FaceP who="clara" mouth="wavy" brows="worried" tear={1} messy={1} /></G></Cm>,
    <Cm key="p" a={is} b={ne} z={[1.4, 1.5]} cx={1180} cy={560}><Ink d={`M700 ${SOL} H1700`} width={8} /><Porte x={1180} open={0} bell={false} /></Cm>,
    <Cm key="c" a={ne} b={dur} z={[1.8, 1.95]} cx={1180} cy={520}><G x={1180} y={560}><Tasse cold /></G></Cm>,
  ][i];
  return (
    <>
      {scene}
      <Colonne n={t > is ? 5 : 4} at={is} />
      {i === 1 && <S at={is} f="porte" v={0.4} />}
      <S at={is} f="stamp" v={0.35} />
      <S at={ne} f="toc" v={0.2} />
    </>
  );
};
// 18. Pas des preuves qu'on aime mal son enfant : ce sont des symptômes. Les pastilles se regroupent en panneau.
const B18 = () => {
  const { t, at, dur } = useShot();
  const ce = at(0, "ce", 1), sy = at(0, "symptomes");
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.04]}>
        <Fade at={0} until={ce - 0.3}>
          <Pers who="clara" x={1200} y={330} s={0.85} arms="cradle" baby="dort" mouth="flat" brows="worried" messy={1} />
          <Pop at={at(0, "aime")} x={1420} y={260} s={0.8}><Ink d="M-40 -20 c0 -40 40 -40 40 0 c0 -40 40 -40 40 0 c0 50 -40 70 -40 78 c0 -8 -40 -28 -40 -78 z" width={8} fill={ACCENT} /></Pop>
        </Fade>
      </Cm>
      <Ecran>
        <Fade at={ce - 0.1}>
          <rect x={400} y={240} width={1120} height={500} rx={24} fill="#FFFDF7" stroke={INK} strokeWidth={9} />
          <Ink d="M960 240 V180 M900 180 h120" width={7} />
        </Fade>
        <Pop at={sy} x={CX} y={335} r={-1}><Tx x={0} y={0} text="symptômes" size={96} color={ACCENT} /></Pop>
      </Ecran>
      <Colonne n={5} move={ce} />
      <S at={ce} f="whoosh" v={0.3} />
      <S at={sy} f="ding" v={0.4} />
    </>
  );
};
// 19. Mais pourquoi maintenant ? Clara de face, la caméra avance vers sa tempe.
const B19 = () => {
  const { t, at, dur } = useShot();
  return (
    <>
      <Cm a={0} b={dur} z={[1.2, 1.9]} cx={[CX, 1010]} cy={[440, 380]}>
        <Pers who="clara" x={CX} y={400} s={0.9} arms="down" mouth="flat" brows="worried" messy={1} />
        <G x={CX} y={175} s={0.6}><PetitNuage gris={1.2} /></G>
        <Pop at={at(0, "pourquoi")} x={1180} y={330} r={8}><Tx x={0} y={0} text="?" size={140} color={ACCENT} /></Pop>
      </Cm>
      <S at={at(0, "pourquoi")} f="pop2" v={0.3} />
    </>
  );
};
// 20. Plongée dans la tête : la salle des machines, trois chocs.
const B20 = () => {
  const { t, at, dur } = useShot();
  const ce = at(0, "cerveau"), tr = at(0, "trois");
  if (t < ce - 0.1) return (
    <>
      <Cm a={0} b={ce} z={[1.9, 9]} cx={[1010, 1050]} cy={[380, 370]}>
        <Pers who="clara" x={CX} y={400} s={0.9} arms="down" mouth="flat" brows="worried" messy={1} />
      </Cm>
      <S at={0.1} f="plongee" v={0.3} />
    </>
  );
  return (
    <>
      <Cm a={ce} b={dur} z={[1.25, 0.92]} cy={500}>
        <Machines />
        {[0, 1, 2].map((k) => <Pop key={k} at={tr + k * 0.25} x={[640, 1250, 1150][k]} y={[230, 470, 230][k]}><circle r={46} fill={ACCENT} /><Tx x={0} y={22} text={String(k + 1)} size={70} color={PAPER} halo={false} /></Pop>)}
      </Cm>
      <S at={ce} f="whoosh" v={0.3} />
      {[0, 1, 2].map((k) => <S key={k} at={tr + k * 0.25} f={`ding${k + 1}`} v={0.3} />)}
    </>
  );
};
// 21. Un : la vanne des hormones se ferme d'un coup, les jauges retombent.
const B21 = () => {
  const { t, at, dur } = useShot();
  const ch = at(0, "chutent");
  const c = ease(t, ch - 0.2, ch + 0.4);
  return (
    <>
      <Cm a={0} b={dur} z={[1.9, 2.0]} cx={640} cy={520} shake={t > ch && t < ch + 0.4 ? 5 : 0}>
        <Machines close={c} jauge={1 - 0.85 * ease(t, ch, ch + 0.9)} />
      </Cm>
      <Ecran><Pop at={0.05} x={CX} y={150} r={-2}><Tx x={0} y={0} text="1 · les hormones" size={80} /></Pop></Ecran>
      <S at={ch - 0.2} f="creak" v={0.4} />
      <S at={ch + 0.1} f="drain" v={0.35} />
    </>
  );
};
// 22. Deux : le manque de sommeil. L'ouvrier de l'atelier qui répare l'humeur s'endort, les outils tombent.
const B22 = () => {
  const { t, at, dur } = useShot();
  const nu = at(0, "nuit", 1), at2 = at(0, "l'atelier");
  const fall = ease(t, nu, nu + 0.35);
  return (
    <>
      <Cm a={0} b={dur} z={t < at2 ? [1.8, 1.9] : [2.2, 2.3]} cx={t < at2 ? 1290 : 1250} cy={t < at2 ? 560 : 580}>
        <Machines close={1} jauge={0.15} sleep={ease(t, 0.3, 1)} fall={fall} />
      </Cm>
      <Ecran><Pop at={0.05} x={CX} y={150} r={-2}><Tx x={0} y={0} text="2 · le sommeil" size={80} /></Pop></Ecran>
      <S at={0.4} f="yawn" v={0.25} />
      <S at={nu + 0.3} f="brick" v={0.4} />
      <S at={nu + 0.35} f="thump" v={0.3} />
    </>
  );
};
// 23. Trois : la pression. Une enclume « tellement heureuse » au-dessus de l'atelier, tenue par une ficelle.
const B23 = () => {
  const { t, at, dur } = useShot();
  const pr = at(0, "pression"), he = at(0, "heureuse");
  return (
    <>
      <Cm a={0} b={dur} z={[1.2, 1.35]} cx={1150} cy={460} shake={t > he ? 4 : 0}>
        <Machines close={1} jauge={0.15} sleep={1} fall={1} enclume={ease(t, pr - 0.2, pr + 0.4)} sw={t * 2.2} />
      </Cm>
      <Ecran><Pop at={pr} x={560} y={150} r={-2}><Tx x={0} y={0} text="3 · la pression" size={80} /></Pop></Ecran>
      <S at={pr - 0.2} f="creak" v={0.35} />
      <S at={he} f="heartbeat" v={0.3} />
    </>
  );
};
// 24. Ce n'est la faute de personne : trois cases cochées… et le nuage gris reste quand même.
const B24 = () => {
  const { t, at, dur } = useShot();
  const de = at(0, "desire"), so = at(0, "solide"), bi = at(0, "bien");
  return (
    <>
      <Cm a={0} b={dur} z={[1.04, 1.1]} cy={520}>
        <Pers who="clara" x={500} y={360} s={0.82} arms="cradle" baby="dort" mouth="flat" brows="worried" messy={1} />
        <G x={500} y={150} s={0.7}><PetitNuage gris={1.25} /></G>
        <G x={900} y={360}><Coches items={[["bébé désiré", de], ["couple solide", so], ["tout va bien", bi]]} /></G>
        <Pop at={at(0, "personne")} x={1250} y={170} r={-2}><Tx x={0} y={0} text="la faute de personne" size={70} /></Pop>
      </Cm>
      <S at={de} f="ding1" v={0.35} /><S at={so} f="ding2" v={0.35} /><S at={bi} f="ding3" v={0.35} />
    </>
  );
};
// 25. Une mère sur six à deux mois ; plus d'une sur dix à un an. Grille de 30 mamans.
const B25 = () => {
  const { t, at, dur } = useShot();
  const six = at(0, "six"), an = at(0, "an");
  const lit6 = [3, 9, 14, 20, 27], lit10 = [9, 20, 27];
  const lit = (i: number) => (t > an + 0.4 ? lit10.includes(i) : t > six ? lit6.includes(i) : false);
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.04]} cy={520}>
        {new Array(30).fill(0).map((_, i) => (
          <Fade key={i} at={0.1 + i * 0.02}><G x={300 + (i % 10) * 146} y={390 + Math.floor(i / 10) * 165} s={0.56}><MereC color={lit(i) ? ACCENT : INK} fill={lit(i) ? "#f6d0c6" : "none"} /></G></Fade>
        ))}
        {t > six && t < an && <Pop at={six} x={CX} y={190} r={-2}><Tx x={0} y={0} text="2 mois : 1 mère sur 6" size={86} color={ACCENT} /></Pop>}
        {t > an && <Pop at={an} x={CX} y={190} r={-2}><Tx x={0} y={0} text="1 an : plus d'1 sur 10" size={86} color={ACCENT} /></Pop>}
        <Fade at={six}><Tx x={CX} y={800} text="Santé publique France, Enquête nationale périnatale 2021" size={36} color={GRIS} /></Fade>
      </Cm>
      <S at={six} f="ding" v={0.35} />
      <S at={an} f="ding" v={0.3} />
      <S at={an + 0.4} f="deflate" v={0.25} />
    </>
  );
};
// 26. Les pères aussi : Malik au bureau, les yeux cernés.
const B26 = () => {
  const { t, at, dur } = useShot();
  const di = at(0, "dix");
  return (
    <>
      <Cm a={0} b={dur} z={[1.15, 1.22]} cx={960} cy={500}>
        <Ink d={`M120 ${SOL} H1800`} width={8} />
        <Bureau x={1150} />
        <Ink d="M760 500 V820 M760 680 h170 V820" width={8} />
        <Pers who="malik" x={870} y={680 - 330 * 0.8} s={0.8} sit arms="type" mouth="flat" brows="worried" look={[12, 0]} />
        <Ink d={`M${870 - 46} ${680 - 264 + 14} q14 8 28 0 M${870 + 18} ${680 - 264 + 14} q14 8 28 0`} width={4} color={GRIS} />
        <Pop at={di} x={CX} y={190} r={-2}><Tx x={0} y={0} text="près d'1 père sur 10" size={86} color={ACCENT} /></Pop>
        <Fade at={di}><Tx x={CX} y={800} text="Santé publique France" size={36} color={GRIS} /></Fade>
      </Cm>
      {[0, 0.3, 0.55, 0.9, 1.2].map((a) => <S key={a} at={a} f="type" v={0.15} />)}
      <S at={di} f="ding" v={0.3} />
    </>
  );
};
// 27. Le 3114 : écran sobre, papier uni, un téléphone dessiné, posé, calme. Pas de personnage.
const B27 = () => {
  const { t, at, dur } = useShot();
  const si = at(0, "si"), nb = at(0, "trente-et-un"), gr = at(0, "c'est", 1);
  const k = ease(t, si, si + 0.8);
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.05]} cy={500}>
        <Uni />
        <G x={CX - 420 * k} y={470} s={1 - 0.15 * k}><TelSobre glow={0.6 + 0.4 * Math.sin(t * 1.2)} /></G>
        <Fade at={nb - 0.2} d={0.6}><G x={1180} y={430} s={0.78}><Carte3114 /></G></Fade>
        <Fade at={gr} d={0.6}><Tx x={1180} y={680} text="pas réservé aux urgences" size={62} /></Fade>
      </Cm>
      <S at={nb} f="chime" v={0.2} />
    </>
  );
};
// 28. Clara n'en est pas là. Mais elle ne dit plus rien. Le soir, Malik rentre.
const B28 = () => {
  const { t, at, dur } = useShot();
  const ma = at(0, "mais"), mk = at(0, "malik");
  return (
    <>
      <Cm a={0} b={dur} z={[1.12, 1.18]} cx={760} cy={540}>
        <Salon door={ease(t, mk - 0.3, mk + 0.2)} night>
          {t > mk && <Pers who="malik" x={330} y={SOL - 480 * 0.8} s={0.8} arms="down" mouth="smile" brows="worried" />}
          <Pers who="clara" x={820} y={690 - 330 * 0.78} s={0.78} sit arms="cradle" baby="dort" mouth="flat" brows="worried" messy={1} look={[0, 10]} />
          <Pop at={ma} x={1010} y={300} until={ma + 1.4}>
            <Ink d="M-80 -46 h160 q28 0 28 28 v44 q0 28 -28 28 h-110 l-40 30 l6 -30 q-16 0 -16 -28 v-44 q0 -28 28 -28 z" width={7} fill={PAPER} />
            <Tx x={0} y={20} text="…" size={70} halo={false} />
          </Pop>
        </Salon>
        <Dim o={0.35} x={820} y={500} r={600} color={NUIT} />
      </Cm>
      <S at={mk - 0.3} f="porte" v={0.4} />
    </>
  );
};
const TeleSalon = ({ phrase = 0 }: { phrase?: number }) => (
  <g>
    <Ink d="M1430 700 h300 v120 M1430 700 v120" width={8} fill="#d9c9b0" />
    <G x={1580} y={540} s={0.55}><Tele>{phrase > 0 && <G x={0} y={20} s={0.42}><PhraseH k={4} text="…tellement heureuse !" p={phrase} /></G>}</Tele></G>
  </g>
);
// 29. Malik : « Ça a été, aujourd'hui ? » La télé allumée derrière.
const B29 = () => {
  const { t, dur } = useShot();
  return (
    <>
      <Cm a={0} b={dur} z={[1.3, 1.36]} cx={960} cy={500}>
        <Salon night door={0}>
          <Pers who="malik" x={560} y={SOL - 480 * 0.8} s={0.8} arms="down" mouth="smile" brows="worried" look={[12, 0]} />
          <Pers who="clara" x={920} y={690 - 330 * 0.78} s={0.78} sit arms="cradle" baby="dort" mouth="flat" brows="worried" messy={1} look={[-10, 0]} />
          <TeleSalon phrase={ease(t, 0.2, 1.2)} />
        </Salon>
        <Dim o={0.3} x={900} y={500} r={700} color={NUIT} />
      </Cm>
      <S at={0.2} f="murmure" v={0.25} />
    </>
  );
};
// 30. « Oui. Ça va. » Gros plan : le sourire dessiné. La phrase n°4 sort de la télé.
const B30 = () => {
  const { t, at, dur } = useShot();
  return (
    <>
      <Cm a={0} b={dur} z={[1.9, 2.0]} cx={1060} cy={470}>
        <Salon night door={0}>
          <Pers who="clara" x={920} y={690 - 330 * 0.78} s={0.78} sit arms="cradle" baby="dort" mouth={t > at(0, "oui") ? "fake" : "flat"} brows="worried" messy={1} />
          <TeleSalon phrase={1} />
        </Salon>
        <Dim o={0.25} x={1000} y={450} r={600} color={NUIT} />
      </Cm>
      <Ecran><G x={CX} y={190}><PhraseH k={4} text="…tellement heureuse !" p={ease(t, 0.3, 1.4)} /></G></Ecran>
      <S at={0.3} f="murmure" v={0.25} />
    </>
  );
};
// 31. Et c'est là que la phrase de trop va arriver : le nuage commence à pleuvoir, la sonnette.
const B31 = () => {
  const { t, at, dur } = useShot();
  const ph = at(0, "phrase");
  if (t < ph - 0.05) return (
    <>
      <Cm a={0} b={ph} z={[1.8, 1.95]} cx={CX} cy={430}>
        <G x={CX} y={430} s={1.1}><PetitNuage gris={interpolate(t, [0, ph], [1.3, 2], clamp)} /></G>
      </Cm>
      <S at={0} f="drone" v={0.2} />
    </>
  );
  return (
    <>
      <Cm a={ph} b={dur} z={[1.1, 1.9]} cx={CX} cy={500}>
        <G x={CX} y={500}><Sonnette /></G>
      </Cm>
      <S at={Math.max(ph, dur - 1.6)} f="riser" v={0.4} />
    </>
  );
};

const shots: Shot[] = [
  { C: B1 }, { C: B2, i: "cut" }, { C: B3, i: "cut" }, { C: B4, i: "cut" }, { C: B5, i: "cut" }, { C: B6, i: "cut" },
  { C: B7, i: "page" }, { C: B8, i: "cut" }, { C: B9, i: "cut" }, { C: B10, i: "cut" }, { C: B11, i: "cut" }, { C: B12, i: "fade" },
  { C: B13, i: "cut" }, { C: B14, i: "cut" }, { C: B15, i: "cut" }, { C: B16, i: "cut" }, { C: B17, i: "cut" }, { C: B18, i: "cut" },
  { C: B19, i: "fade" }, { C: B20, i: "cut" }, { C: B21, i: "cut" }, { C: B22, i: "cut" }, { C: B23, i: "cut" }, { C: B24, i: "ink" },
  { C: B25, i: "page" }, { C: B26, i: "cut" }, { C: B27, i: "fade" }, { C: B28, i: "page" }, { C: B29, i: "cut" }, { C: B30, i: "cut" }, { C: B31, i: "cut" },
];

// ---------- Son : musique nette / étouffée, en secondes absolues ----------
const SS = VO.sentences;
const T = (si: number) => CARD + SS[si].start;
const MUET0 = T(8) - 0.1, MUET1 = T(10);
const C3114 = [T(26), SS[26].end + CARD + 0.5];
const TOTAL = CARD + VO.duration + 0.4;
const FPS = 30;
const muf = (s: number) => interpolate(s, [MUET0, MUET0 + 0.5, MUET1 - 0.12, MUET1], [0, 1, 1, 0], clamp);
const base = (s: number) => 0.09 * interpolate(s, [0, 0.6, TOTAL - 1.6, TOTAL - 0.1], [0, 1, 1, 0], clamp) * interpolate(s, [C3114[0] - 0.6, C3114[0], C3114[1], C3114[1] + 1], [1, 0.35, 0.35, 1], clamp);
const Son = () => (
  <>
    <Audio src={staticFile("musique-pp-acte2.mp3")} volume={(f) => base(f / FPS) * (1 - muf(f / FPS))} />
    <Audio src={staticFile("musique-pp-acte2-sourd.mp3")} volume={(f) => base(f / FPS) * muf(f / FPS)} />
    <Sequence from={Math.round(MUET0 * FPS)} layout="none"><Audio src={staticFile("sfx/plongee.wav")} volume={0.35} /></Sequence>
    <Sequence from={Math.round((MUET0 + 0.2) * FPS)} durationInFrames={Math.round((MUET1 - MUET0) * FPS)} layout="none"><Audio src={staticFile("sfx/acouphene.wav")} volume={(f) => 0.14 * Math.min(1, f / 45)} /></Sequence>
    <Sequence from={Math.round((MUET1 - 0.05) * FPS)} layout="none"><Audio src={staticFile("sfx/remonte.wav")} volume={0.4} /></Sequence>
  </>
);
const w = (si: number, x?: string) => {
  const s = SS[si];
  if (!x) return CARD + s.start;
  const n = (q: string) => q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");
  return CARD + (s.words.find((q) => n(q.word) === n(x)) ?? s).start;
};
const JOURS: [number, string | null, boolean?][] = [
  [w(5, "cinq"), "J+34"], [w(8), null], [w(11), "J+34"], [w(19, "cerveau"), null], [w(27), "J+34"],
];
export const PpActe2 = () => (
  <Chapter prefix="pp" slug="acte2" VO={VO} shots={shots} card={["Acte 2", "La règle des deux semaines"]}
    keywords={["deux", "semaines", "s'installe", "cinq", "sourire", "rien", "vide", "symptômes", "trois", "six", "dix", "gratuit"]}
    overlay={<><Son /><Compteur keys={JOURS} /></>} />
);
export const PPACTE2_S = chapterSeconds(VO, true);
