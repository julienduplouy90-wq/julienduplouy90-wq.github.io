// Annonce : collaboration rémunérée avec Callyope (bandeau visible pendant toute l'annonce).
import React from "react";
import { ACCENT, circle, draw, GREY, HAND, INK, Ink, PAPER } from "../film2/kit2";
import { G, Tangle } from "../film2/cast";
import { Laptop, Phone } from "../short/voshort";
import VO from "../data/longdep-callyope.vo.json";
import { Chapter, chapterSeconds, CX, ease, Fade, Head1, Pop, S, Sc, Shot, Tx, useShot } from "./engine";
import { Bulle, Jours, Nuage, Pers, Visage } from "./props";

const FORM = "form.hopestage.com/et64p3";
const App = ({ t }: { t: number }) => (
  <g>
    <Ink d="M-80 -130 h160 M-80 -100 h100" width={6} color={GREY} />
    <Ink d="M-80 40 l40 -40 l40 20 l40 -60 l40 10" p={draw(t, 0.2, 0.6)} width={8} color={ACCENT} />
    <Ink d="M-80 90 h160 v50 h-160 z" width={6} /><Ink d="M-60 115 l14 14 l26 -28" p={draw(t, 0.8, 0.2)} width={6} color={ACCENT} />
  </g>
);
const C1 = () => {
  const { t, at } = useShot();
  const c = at(1, "Callyope") - 0.15, r = at(1, "collaboration") - 0.1;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Ink d="M250 810 H760" width={7} /><Pers x={500} y={430} s={0.79} mouth="wavy" brows="worried" look={[8, -4]} />
        <Pop at={0.1} x={ease(t, c - 0.6, c, 960, 780)} y={400} s={0.9}><Tangle /></Pop>
        <Ink d="M930 430 q90 120 150 40 q40 -60 90 0" p={ease(t, c - 0.4, c + 0.3)} color={ACCENT} width={7} />
        <Pop at={c} x={1420} y={500}><rect x={-270} y={-105} width={540} height={210} rx={36} fill={PAPER} stroke={INK} strokeWidth={10} /><Tx x={0} y={42} text="Callyope" size={150} /></Pop>
        <Fade at={r}><Tx x={1420} y={690} text="collaboration rémunérée" size={66} color={ACCENT} /></Fade>
      </Sc>
      <S at={c} f="pop2" />
    </>
  );
};
const C2 = () => {
  const { t, at } = useShot();
  const a = at(0, "suivi") - 0.2, b = at(0, "cherche") - 0.1;
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Pop at={0.1} x={620} y={500} s={1.38}><Phone><App t={t} /></Phone></Pop>
        <Pop at={a} x={1270} y={370}><Bulle text={"améliorer le suivi\nen psychiatrie"} size={72} tail={0} /></Pop>
        <Pop at={b} x={1270} y={650} r={-4}><rect x={-370} y={-78} width={740} height={156} rx={20} fill={PAPER} stroke={ACCENT} strokeWidth={12} /><Tx x={0} y={36} text="testeurs recherchés" size={102} color={ACCENT} halo={false} /></Pop>
      </Sc>
      <S at={0.1} f="pop" /><S at={b} f="stamp" v={0.3} />
    </>
  );
};
const C3 = () => {
  const { t, at } = useShot();
  const L: [string, number, string, React.ReactNode][] = [["dépression", 480, "dépression", <Nuage key="a" dark rain={1} />], ["schizophrénie", 960, "schizophrénie", <G key="b" s={0.55}><Tangle /></G>], ["bipolaire", 1440, "trouble bipolaire", <Ink key="c" d="M-130 0 q32 -95 65 0 t65 0 t65 0 t65 0" width={11} />]];
  const v = at(0, "vis") - 0.1;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Fade until={v}><Tx x={CX} y={400} text="18 → 65 ans" size={170} color={ACCENT} />
          {["plume", "sam", "soeur", "mamie", "papa"].map((w, i) => <Pop key={w} at={0.2 + i * 0.18} x={520 + i * 220} y={640} s={0.85}><Visage who={w as "plume"} mouth="smile" brows="relaxed" /></Pop>)}
        </Fade>
        <Pop at={at(0, "français") - 0.2} until={v} x={1560} y={270}><Bulle text="bonjour !" size={70} /></Pop>
        {L.map(([w, x, l, I]) => <Pop key={w} at={at(0, w) - 0.1} x={x} y={470} s={1.25}>{I}<Tx x={0} y={230} text={l} size={62} /></Pop>)}
      </Sc>
      {t > v && <Head1 text="tu vis avec…" at={v} y={190} />}
      {L.map(([w]) => <S key={w} at={at(0, w) - 0.1} f="pop" v={0.3} />)}
    </>
  );
};
const C4 = () => {
  const { t, at } = useShot();
  const j = at(0, "4") - 0.15, d = at(0, "découvres") - 0.3, c = at(0, "clair") - 0.1, n = at(0, "l'est") - 0.2;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Fade until={d}>
          <Pop at={0.05} x={620} y={450} s={1.7}><Laptop /><G x={-82} y={0} s={0.48}><Visage mouth="smile" brows="relaxed" /></G><G x={82} y={0} s={0.48}><Visage who="psy" mouth="smile" brows="relaxed" /></G></Pop>
          <Fade at={at(0, "minutes") - 0.4}><Tx x={620} y={810} text="20 min en visio" size={86} color={ACCENT} /></Fade>
          <Pop at={j} x={1360} y={480}><Jours n={6} cols={3} rows={2} c={150} /><Tx x={0} y={-185} text="janvier 2027" size={76} /><Tx x={0} y={250} text="du 4 au 9" size={92} color={ACCENT} /></Pop>
        </Fade>
        {t > d && <><Pop at={d + 0.1} x={620} y={500} s={1.38}><Phone><App t={t - d} /></Phone></Pop>
          <Pop at={c} x={1150} y={400}><Ink d="M-60 0 l40 46 l90 -110" color={INK} width={20} /><Tx x={130} y={20} text="c'est clair" size={90} anchor="start" /></Pop>
          <Pop at={n} x={1150} y={620}><Ink d="M-50 -50 L50 50 M50 -50 L-50 50" color={ACCENT} width={20} /><Tx x={130} y={20} text="ça ne l'est pas" size={90} anchor="start" /></Pop></>}
      </Sc>
      <S at={j} f="pop" /><S at={c} f="ding1" v={0.25} /><S at={n} f="pop2" v={0.25} />
    </>
  );
};
const C5 = () => {
  const { t, at } = useShot();
  const v = at(0, "volontaire") - 0.2, s = at(0, "arrêter") - 0.2;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Pop at={0.15} x={600} y={500} s={1.45} r={-5}>
          <rect x={-260} y={-160} width={520} height={320} rx={30} fill={ACCENT} stroke={INK} strokeWidth={9} />
          <Ink d="M-260 -40 H260 M-120 -160 V160" width={10} color={PAPER} />
          <text x={70} y={110} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={150} fill={PAPER} stroke={INK} strokeWidth={8} paintOrder="stroke">50 €</text>
        </Pop>
        <Pop at={v} x={1130} y={390}><rect x={-50} y={-50} width={100} height={100} rx={12} fill={PAPER} stroke={INK} strokeWidth={9} /><Ink d="M-26 0 l20 24 l44 -58" p={ease(t, v + 0.2, v + 0.45)} color={ACCENT} width={14} /><Tx x={90} y={28} text="volontaire" size={94} anchor="start" /></Pop>
        <Pop at={s} x={1130} y={620}><Ink d={circle(0, 0, 62)} width={9} fill={PAPER} /><rect x={-26} y={-26} width={52} height={52} rx={8} fill={INK} /><Tx x={90} y={24} text="stop à tout moment" size={76} anchor="start" /></Pop>
      </Sc>
      <S at={0.15} f="pop2" /><S at={v + 0.2} f="ding" v={0.25} /><S at={s} f="click" v={0.35} />
    </>
  );
};
const C6 = () => {
  const { t, at } = useShot();
  const m = at(0, "médecin") - 0.1, p = at(0, "psy") - 0.1;
  return (
    <Sc z={[1, 1.05]}>
      <Pop x={480} y={490} s={1}><Phone><App t={9} /></Phone></Pop>
      <Pop at={0.4} x={790} y={530}><Tx x={0} y={0} text="≠" size={190} color={ACCENT} /></Pop>
      <Pop at={m} x={1130} y={470} s={1.4}><Visage who="doc" mouth="smile" brows="relaxed" /><Tx x={0} y={176} text="ton médecin" size={52} /></Pop>
      <Pop at={p} x={1510} y={470} s={1.4}><Visage who="psy" mouth="smile" brows="relaxed" /><Tx x={0} y={176} text="ton psy" size={52} /></Pop>
      <Ink d="M970 760 q170 -24 320 0" p={ease(t, m + 0.4, m + 0.8)} color={ACCENT} width={9} /><Ink d="M1390 760 q120 -20 240 0" p={ease(t, p + 0.3, p + 0.7)} color={ACCENT} width={9} />
    </Sc>
  );
};
const C7 = () => {
  const { t, at } = useShot();
  const d = at(0, "description") - 0.2, e = at(0, "e-mail") - 0.3;
  return (
    <>
      <Sc z={[1, 1.03]}>
        <Pop at={0.1} x={CX} y={470}><rect x={-620} y={-95} width={1240} height={190} rx={34} fill={PAPER} stroke={INK} strokeWidth={10} /><text y={30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={88} fill={INK}>{FORM}</text></Pop>
        <Fade at={d}><Tx x={CX} y={660} text="dans la description + commentaire épinglé" size={76} color={ACCENT} /></Fade>
        <Fade at={e}><Tx x={CX} y={775} text="4–9 janvier · 20 min · carte-cadeau de 50 €" size={62} /></Fade>
      </Sc>
      <Head1 text="pour participer" at={0.1} y={215} hi="participer" />
      <S at={0.1} f="pop2" />{t < 0 && null}
    </>
  );
};
const C8 = () => {
  const { t } = useShot();
  return <Sc z={[1, 1.06]}><Ink d="M600 810 H1320" width={7} /><Pers x={CX} y={430} s={0.79} mouth="flat" brows="worried" look={[ease(t, 0.3, 0.8, -8, 0), 0]} /></Sc>;
};
const shots: Shot[] = [{ n: 2, C: C1 }, { C: C2 }, { C: C3 }, { C: C4 }, { C: C5 }, { C: C6 }, { C: C7 }, { C: C8, i: "page" }];
export const LongCallyope = () => <Chapter slug="callyope" VO={VO} shots={shots} music="musique-longdep-callyope.mp3" banner="Collaboration rémunérée avec Callyope" tail={0.5} keywords={["Callyope", "rémunérée", "vingt", "minutes", "cinquante", "euros", "volontaire", "lien"]} />;
export const CAL_S = chapterSeconds(VO, false, 0.5);
