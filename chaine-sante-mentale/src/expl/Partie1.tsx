// Partie 1 « La question » : ouverture sans carton, voix de Julien.
import React from "react";
import { interpolate } from "remotion";
import { ACCENT, circle, GREY, HAND, INK, Ink, PAPER } from "../film2/kit2";
import { G, Tangle } from "../film2/cast";
import { Heart, Lens } from "../short/viralkit";
import VO from "../data/expl-partie1.vo.json";
import { Chapter, chapterSeconds, CX, ease, Fade, Head1, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Cerveau, Croix, Pers, Porte } from "../long/props";
import { Bureau, Enveloppe, Etiquette, Evier, Fiole, Silhouette, Tampon } from "./dessins";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SOL = 800;

/** Bonhomme miniature pour les groupes ; pieds à y = 0. */
const Mini = ({ color = INK, triste = false }: { color?: string; triste?: boolean }) => (
  <g>
    <Ink d="M0 -112 V-44 M0 -44 L20 0 M0 -44 L-20 0 M0 -92 L28 -58 M0 -92 L-28 -58" width={7} color={color} />
    <Ink d={circle(0, -140, 29)} width={7} color={color} fill={PAPER} />
    <circle cx={-10} cy={-144} r={4} fill={color} /><circle cx={10} cy={-144} r={4} fill={color} />
    <Ink d={triste ? "M-10 -126 q10 -7 20 0" : "M-10 -130 q10 8 20 0"} width={4} color={color} />
  </g>
);
const Poids = ({ s = 1 }: { s?: number }) => <g transform={`scale(${s})`}><Ink d="M-26 -70 a30 30 0 1 1 52 0" width={14} /><Ink d="M-58 -68 h116 l30 118 h-176 z" width={9} fill={ACCENT} /><text y={20} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={70} fill={PAPER}>kg</text></g>;

// 0 : au bureau, puis devant l'évier. Tout est déjà dessiné à la première image.
const Question = () => {
  const { t, at } = useShot();
  const e = at(0, "et") - 0.15, a = at(0, "assiette") - 0.15;
  const x = ease(t, e, e + 0.6, CX, 480);
  const g = (t * 0.45) % 1;
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Ink d={`M-200 ${SOL} H2200`} width={7} />
        <G x={x} y={550}>
          <Pers x={0} y={-218} s={0.95} sit mouth="smile" brows="relaxed" arms="front" look={[6, 8]} />
          <Bureau />
          {[0, 1, 2].map((i) => <Pop key={i} at={i === 0 ? -1 : at(0, ["", "dépression", "travailler"][i])} x={210 + i * 16} y={-90 - i * 76} s={0.52} r={[-4, 6, -8][i]}><Enveloppe /></Pop>)}
        </G>
        {t >= e && <>
          <Ink d="M960 170 V860" p={ease(t, e, e + 0.45)} width={7} color={GREY} />
          <Fade at={e + 0.25}><G x={1560} y={590}><Evier goutte={g} w={580} /><Ink d="M-290 0 V210 M290 0 V210" width={10} /></G></Fade>
          <Fade at={e + 0.45}><Pers x={1130} y={360} s={0.91} slump={0.8} mouth="flat" brows="worried" look={[12, 12]} /></Fade>
          <Ink d="M1360 575 a146 76 0 1 0 292 0 a146 76 0 1 0 -292 0" p={ease(t, a, a + 0.5)} color={ACCENT} width={10} />
        </>}
      </Sc>
      <S at={at(0, "dépression")} f="touche" v={0.25} /><S at={at(0, "travailler")} f="touche" v={0.25} />
      <S at={e} f="swish" v={0.22} /><S at={a} f="verre" v={0.22} />
    </>
  );
};
// 1-2 : vu de l'extérieur, par la fenêtre
const Dehors = () => {
  const { at } = useShot();
  return (
    <>
      <Sc z={[1.1, 1]} cx={1100}>
        <Ink d={`M-200 ${SOL} H2200`} width={7} />
        <rect x={960} y={300} width={760} height={380} rx={8} fill="#FBF8F1" />
        <G x={1210} y={565} s={0.6}><Evier w={830} /></G>
        <Pers x={1575} y={420} s={0.52} flip slump={0.8} mouth="flat" brows="worried" look={[12, 12]} />
        <Ink d="M960 300 h760 v380 h-760 z M1410 300 v380 M930 684 h820" width={11} />
        <Pers who="soeur" x={430} y={420} s={0.79} mouth="flat" brows="worried" look={[14, 0]} />
        <Pop at={at(0, "sens") - 0.3} until={at(1) - 0.2} x={640} y={330}><Tx x={0} y={40} text="?" size={190} color={ACCENT} /></Pop>
        <Pop at={at(1)} x={600} y={215}><Bulle text="C'est facile, pourtant." size={62} tail={-1} /></Pop>
      </Sc>
      <S at={at(0, "sens") - 0.3} f="pop" /><S at={at(1)} f="pop2" />
    </>
  );
};
// 3 : on cherche une explication
const Volonte = () => {
  const { t, at } = useShot();
  const m = at(0, "manque") - 0.1;
  const lx = interpolate(t, [0, m * 0.5, m - 0.2], [420, 1480, 960], cl), k = Math.min(1, Math.max(0, (t - m) / 0.14));
  return (
    <>
      <Sc z={[1, 1.05]} shake={t > m + 0.12 && t < m + 0.35 ? 7 : 0}>
        {[[430, 330], [720, 640], [1210, 330], [1490, 640]].map(([x, y], i) => <Fade key={i} at={-1} until={m - 0.15}><Tx x={x} y={y} text="?" size={150} color={GREY} /></Fade>)}
        {t < m && <G x={lx} y={480 + Math.sin(t * 2.2) * 60} s={1.05}><Lens><Tx x={0} y={56} text="?" size={170} /></Lens></G>}
        {t >= m && <g transform={`translate(${CX} 500) rotate(-4) scale(${1.9 - 0.9 * k})`} opacity={k}><Tampon text="manque de volonté ?" size={170} w={1230} /></g>}
      </Sc>
      <S at={0.1} f="swish" v={0.25} /><S at={m + 0.08} f="stamp" v={0.5} />
    </>
  );
};
// 4 : les autres, puis lui-même
const Pensent = () => {
  const { t, at } = useShot();
  const e = at(0, "elle") - 0.2;
  return (
    <>
      <Sc z={[1, 1.08]} cy={480}>
        <Ink d={`M-200 ${SOL} H2200`} width={7} />
        <Fade at={-1} until={e}>
          <Pers who="papa" x={330} y={450} s={0.72} mouth="flat" look={[12, 0]} /><Pers who="soeur" x={1590} y={450} s={0.72} mouth="flat" look={[-12, 0]} />
          <Pop at={at(0, "autres")} x={520} y={270}><Bulle text="Secoue-toi un peu." size={56} /></Pop>
          <Pop at={at(0, "parfois") - 0.3} x={1410} y={270}><Bulle text="Il se laisse aller." size={56} tail={1} /></Pop>
        </Fade>
        <Pers x={CX} y={390} s={0.86} slump={0.9} mouth={t > e ? "wavy" : "flat"} brows="worried" look={[0, 12]} />
        {t > e + 0.3 && <><Ink d={circle(1078, 345, 12)} width={7} fill={PAPER} color={ACCENT} /><Ink d={circle(1112, 306, 17)} width={7} fill={PAPER} color={ACCENT} /></>}
        <Pop at={e + 0.3} x={1440} y={205} s={ease(t, e, e + 2.4, 0.85, 1.12)}><Bulle text="Je suis faible." w={540} size={92} tail={0} color={ACCENT} /></Pop>
      </Sc>
      <S at={at(0, "autres")} f="pop" /><S at={at(0, "parfois") - 0.3} f="pop" /><S at={e + 0.15} f="pop2" />
    </>
  );
};
// 5 : on a testé l'idée
const Teste = () => {
  const { t, at } = useShot();
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Ink d="M420 740 H1500" width={8} />
        <G x={CX} y={545} s={1.35}><Fiole n={ease(t, 0.2, 1.6, 0.15, 0.62)} t={t} /></G>
      </Sc>
      <Head1 text="une expérience" at={at(0, "testé") - 0.2} y={210} size={120} />
      <S at={0.1} f="toc" v={0.3} />
    </>
  );
};
// 6 : deux groupes, deux tâches
const Groupes = () => {
  const { t, at } = useShot();
  const g1 = at(0, "comparé") - 0.35, g2 = at(0, "personnes", 1) - 0.1, f = at(0, "faciles") - 0.15, p = at(0, "pénibles") - 0.15;
  const y = ease(t, f - 0.5, f, 660, 460);
  return (
    <>
      <Sc z={[1, 1.04]}>
        {[0, 1, 2, 3].map((i) => <Pop key={i} at={g1 + i * 0.12} x={330 + i * 125} y={y} s={1.35}><Mini triste color={ACCENT} /></Pop>)}
        {[0, 1, 2, 3].map((i) => <Pop key={i} at={g2 + i * 0.12} x={1215 + i * 125} y={y} s={1.35}><Mini /></Pop>)}
        <Fade at={g1 + 0.3}><Tx x={518} y={y + 80} text="en dépression" size={66} color={ACCENT} /></Fade>
        <Fade at={g2 + 0.3}><Tx x={1402} y={y + 80} text="sans dépression" size={66} /></Fade>
        <Ink d={`M960 ${y - 210} V${y + 70}`} p={ease(t, g2 - 0.2, g2 + 0.2)} width={6} color={GREY} />
        <Pop at={f} x={690} y={735}><Poids s={0.72} /><Tx x={-85} y={18} text="facile" size={74} anchor="end" /></Pop>
        <Pop at={p} x={1220} y={735}><Poids s={1.05} /><Tx x={140} y={18} text="pénible" size={74} anchor="start" /></Pop>
      </Sc>
      <S at={g1} f="pop" /><S at={g2} f="pop" /><S at={f} f="toc" v={0.3} /><S at={p} f="thump" v={0.4} />
    </>
  );
};
// 7-8 : autre chose qu'un manque de volonté ; l'enveloppe est la promesse
const Promesse = () => {
  const { t, at } = useShot();
  const m = at(0, "manque") - 0.1, j = at(1);
  const y = ease(t, j - 0.15, j + 0.35, 500, 330);
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Fade at={-1} until={j - 0.2}>
          <g transform={`translate(${CX} 640) rotate(-3)`}><Tx x={0} y={0} text="manque de volonté" size={140} color={t > m + 0.3 ? GREY : INK} /><g transform="translate(0 -40)"><Croix p={ease(t, m + 0.2, m + 0.65)} w={960} h={70} /></g></g>
        </Fade>
        <g transform={`translate(${CX} ${ease(t, j - 0.15, j + 0.35, 340, 510)}) scale(${ease(t, j - 0.15, j + 0.35, 1.1, 2.1)}) rotate(${Math.sin(t * 2.2) * 1.6})`}>
          <Pop at={at(0, "résultats") - 0.2}><Enveloppe /><circle cx={0} cy={16} r={20} fill={ACCENT} /></Pop>
        </g>
      </Sc>
      {t > j && <Head1 text="à ouvrir dans quelques minutes" at={j + 0.3} y={y - 150} size={92} />}
      <S at={at(0, "résultats") - 0.2} f="boite" v={0.35} /><S at={m + 0.2} f="scribble" v={0.3} /><S at={j - 0.1} f="swish" v={0.22} />
    </>
  );
};
// 9 : l'envie, le corps, les pensées
const Sommaire = () => {
  const { t, at } = useShot();
  const K = [at(0, "envie") - 0.15, at(0, "corps") - 0.15, at(0, "pensées") - 0.15];
  return (
    <>
      <Sc z={[1, 1.05]}>
        {t < K[0] + 0.2 && <Fade at={0.05} until={K[0] - 0.15}><Pers x={CX} y={350} s={0.9} mouth="flat" brows="none" look={[ease(t, 0.8, 1.5, -10, 10), 0]} /><Ink d="M500 782 H1420" width={7} /></Fade>}
        <Pop at={K[0]} x={440} y={470} s={1.35}><Heart /></Pop><Pop at={K[1]} x={960} y={455} s={1.25}><Silhouette /></Pop><Pop at={K[2]} x={1480} y={460} s={1.35}><Cerveau /></Pop>
        {["l'envie", "le corps", "les pensées"].map((w, i) => <Fade key={w} at={K[i] + 0.1}><Tx x={[440, 960, 1480][i]} y={770} text={w} size={100} /></Fade>)}
      </Sc>
      {K.map((k, i) => <S key={i} at={k} f={`ding${i + 1}`} v={0.25} />)}
    </>
  );
};
// 10-12 : le cercle, l'origine, la sortie
const Suite = () => {
  const { t, at } = useShot();
  const b = at(1) - 0.1, c = at(2) - 0.1;
  const arc = (a0: number, a1: number) => { const P = (d: number) => `${(Math.cos(d) * 150).toFixed(1)} ${(Math.sin(d) * 150).toFixed(1)}`; return `M${P(a0)} A150 150 0 0 1 ${P(a1)}`; };
  return (
    <>
      <Sc z={[1, 1.05]}>
        <G x={420} y={480} r={t * 26}>{[0, 1, 2].map((i) => { const a0 = i * 2.094 + 0.15, a1 = a0 + 1.65; const x = Math.cos(a1) * 150, y = Math.sin(a1) * 150, d = a1 + Math.PI / 2; const q = (o: number) => `${x - Math.cos(d + o) * 44} ${y - Math.sin(d + o) * 44}`; const p = ease(t, 0.1 + i * 0.3, 0.5 + i * 0.3); return <g key={i}><Ink d={arc(a0, a1)} p={p} width={12} color={ACCENT} />{p > 0.95 && <Ink d={`M${q(0.55)} L${x} ${y} L${q(-0.55)}`} width={12} color={ACCENT} />}</g>; })}</G>
        <Pop at={b} x={960} y={480} s={1.3}><Tangle /></Pop>
        <Pop at={c} x={1500} y={680} s={0.85}><Porte open={ease(t, c + 0.4, c + 1.4, 0, 0.8)} /></Pop>
        <Fade at={0.4}><Tx x={420} y={775} text="le cercle" size={92} /></Fade><Fade at={b + 0.15}><Tx x={960} y={775} text="les causes" size={92} /></Fade><Fade at={c + 0.15}><Tx x={1500} y={775} text="ce qui aide" size={92} /></Fade>
      </Sc>
      <S at={0.1} f="scribble" v={0.3} /><S at={b} f="scribble" v={0.3} /><S at={c + 0.4} f="porte" v={0.3} />
    </>
  );
};
// 13-14 : le mot, recouvert d'étiquettes
const Mot = () => {
  const { t, at } = useShot();
  const u = at(1, "utilise") - 0.1, d = at(1, "dépression") - 0.15;
  const E: [string, number, number, number, string?][] = [["fatigué", 560, 370, -9], ["triste", 1330, 380, 7], ["un lundi", 830, 660, 5], ["mauvais film", 1310, 640, -6], ["il pleut", 600, 560, -4], ["une rupture", 960, 470, 3]];
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Fade at={0.05}><Tx x={CX} y={ease(t, d - 0.2, d + 0.2, 560, 580)} text="dépression" size={ease(t, d - 0.3, d + 0.3, 210, 300)} color={ACCENT} /></Fade>
        <Fade at={at(0, "régler")} until={at(1) + 0.1}><Tx x={CX} y={730} text="= un coup de blues ?" size={120} /></Fade>
        {E.map(([w, x, y, r], i) => <Pop key={w} at={u + i * 0.24} x={x} y={y} r={r} s={1.25}><Etiquette text={w} size={84} /></Pop>)}
      </Sc>
      <S at={at(0, "régler")} f="pop" />
      {E.map((_, i) => <S key={i} at={u + i * 0.24} f={i % 2 ? "pop" : "toc"} v={0.2} />)}
    </>
  );
};

const shots: Shot[] = [
  { C: Question }, { n: 2, C: Dehors, i: "ink" }, { C: Volonte, i: "cut" }, { C: Pensent, i: "fade" }, { C: Teste, i: "page" }, { C: Groupes, i: "fade" },
  { n: 2, C: Promesse, i: "cut" }, { C: Sommaire, i: "page" }, { n: 3, C: Suite, i: "fade" }, { n: 2, C: Mot, i: "ink" },
];
export const EXPL1_S = chapterSeconds(VO, false, 0.6, 0.25);
export const ExplPartie1 = () => (
  <Chapter prefix="expl" slug="partie1" VO={VO} shots={shots} lead={0.25} tail={0.6} music="musique-expl-curieuse.mp3" musicVolume={0.09}
    keywords={["assiette", "volonté", "facile", "faible", "chercheurs", "testé", "envie", "corps", "pensées", "malentendu", "dépression"]} />
);
