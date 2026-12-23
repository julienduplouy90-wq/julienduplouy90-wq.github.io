import React from "react";
import { ACCENT, circle, GREY, INK, Ink, LIGHT, PAPER } from "../film2/kit2";
import { G, TANGLE } from "../film2/cast";
import { Bottle, Pill } from "../short/depkit";
import { Moon } from "../short/vicons";
import VO from "../data/longdep-acte3.vo.json";
import { Cercle } from "./Acte2";
import { BatteryIcon, Chapter, chapterSeconds, CX, Dim, ease, Fade, Head1, Pop, S, Sc, Shot, Tx, Typed, useShot } from "./engine";
import { Bulle, Chaise, Chambre, Croix, Fauteuil, Fil, Fleche, Guitare, Jours, Masque, Ombre, Papier, Pers, Porte, Tel, Visage } from "./props";

const CoteSam = () => {
  const { t, dur } = useShot();
  const L = new Array(7).fill(0).flatMap(() => [{ txt: "Ça va ?", me: true }, { txt: "Super, et toi ?" }]);
  const i0 = Math.floor(ease(t, 0.3, dur - 0.8, 0, 5)) * 2;
  return <><Sc z={[1, 1.06]}><G x={620} y={480} s={1.5}><Visage who="sam" mouth="smile" look={[10, 0]} /></G><Pop at={0.1} x={1270} y={470} s={0.86}><Tel name="Plume" msgs={L.slice(i0, i0 + 4)} cursor={false} /></Pop></Sc>{[0.6, 1.4, 2.2, 3].map((a) => <S key={a} at={a} f="pop2" v={0.15} />)}</>;
};
const Vu = () => {
  const { t, at } = useShot();
  const l = at(0, "lendemain") - 0.4, n = ease(t, l - 0.5, l) * (1 - ease(t, l + 0.4, l + 0.9));
  return (
    <Sc z={[1, 1.06]}>
      <G x={420} y={470} s={1.25}><rect x={-170} y={-170} width={340} height={340} fill={n > 0.5 ? "#4a4954" : "#FCEFC9"} stroke={INK} strokeWidth={9} /><Ink d="M0 -170 v340 M-170 0 h340" width={7} /><G x={-80} y={-80} s={0.42}>{n > 0.5 ? <Moon /> : <Ink d={circle(0, 0, 70)} width={10} />}</G></G>
      <G x={960} y={470} s={0.86}><Tel name="Plume" msgs={[{ txt: "Ça va ?", me: true }]} cursor={false} /><Fade at={0.3}><Tx x={200} y={-80} text="vu à 15:00" size={40} anchor="end" color={ACCENT} halo={false} /></Fade></G>
      <G x={1500} y={480} s={1.5}><Visage who="sam" mouth={t > l ? "wavy" : "flat"} brows="worried" look={[-10, 0]} /></G>
    </Sc>
  );
};
const Sonne = () => {
  const { t, dur } = useShot();
  const o = ease(t, dur - 1.1, dur - 0.5);
  return <><Sc z={[1, 1.08]}><Ink d="M160 820 H1760" width={7} />{o > 0 && <path d="M820 820 L1100 820 L1000 910 L560 910 z" fill={LIGHT} opacity={0.35 * o} />}<G x={CX} y={820} s={1.12}><Porte open={o} /></G><Ink d="M1180 520 h56 v90 h-56 z M1208 565 a10 10 0 1 0 0.1 0" width={8} fill={PAPER} /><Pers who="sam" x={1400} y={440} s={0.79} flip arms="front" mouth="flat" brows="worried" /></Sc><S at={0.25} f="sonnette" v={0.45} /><S at={dur - 1.1} f="creak" v={0.25} /></>;
};
const Assis = () => {
  const { t, at } = useShot();
  const o = at(0, "Oui") - 0.1, r = at(1), a = at(1, "assoit") - 0.4;
  const u = t < r ? 0 : ease(t, r + 0.3, r + 1.1) * (1 - ease(t, a - 0.6, a));
  const seated = t > a;
  return (
    <>
      <Sc z={[1, 1.07]}>
        <Chambre volets={0} guitare={1}>
          <Pers x={1230} y={378} s={0.8} sit slump={0.5} mouth="flat" brows="worried" /><G x={1246} y={396} s={0.78} r={15}><Masque /></G>
          {seated ? <Pers who="sam" x={985} y={378} s={0.8} sit mouth="flat" brows="relaxed" look={[8, 0]} /> : <Pers who="sam" x={820 - u * 330} y={404} s={0.8} flip={u > 0.1 && t < a - 0.6} walk={u > 0 && u < 1 ? t * 9 : 0} mouth="flat" brows="worried" />}
          <Pop at={at(0)} until={o + 0.6} x={800} y={200}><Bulle text="Ça va ?" size={64} /></Pop>
          <Pop at={o} until={r + 0.4} x={1290} y={215}><Bulle text={"Oui, oui.\nJuste fatigué."} size={56} /></Pop>
        </Chambre>
        <Dim o={0.24} />
      </Sc>
      <S at={o} f="pop" v={0.3} /><S at={a} f="thump" v={0.25} />
    </>
  );
};
const Non = () => {
  const { t, at } = useShot();
  const n = at(1) - 0.05, v = at(0, "vraiment") - 0.1, m = v + 1.7;
  if (t > n) return <Sc z={[1, 1.04]}><Fade at={0} d={0.01}><Typed x={CX} y={540} at={n} cps={9} text="Non." size={120} /></Fade></Sc>;
  const u = ease(t, m, m + 1.1);
  return (
    <Sc z={[1, 1.13]} cy={500}>
      <G x={CX} y={500} s={2.9}><Visage mouth={u > 0.4 ? "wavy" : "flat"} brows="worried" look={[-4, 4]} /></G><Ink d="M960 790 V1100" width={16} />
      <G x={CX + 30 + u * 60} y={530 + u * 640} s={2.9} r={8 + u * 22}><Masque /></G>
      <Fade at={v} until={m}><Tx x={CX} y={130} text="« et vraiment… ça va ? »" size={92} /></Fade>
    </Sc>
  );
};
const Noeud = () => {
  const { t, at } = useShot();
  const a = at(0, "Et") - 0.2;
  return <><Sc z={[1, 1.06]}><G x={700} y={470} s={1.35}><Ink d={TANGLE} color={ACCENT} width={7} p={1 - ease(t, a, a + 2.5) * 0.1} /></G><Ink d="M900 560 C1060 700 1160 430 1300 520 S1500 600 1600 520" p={ease(t, a, a + 2)} color={ACCENT} width={8} /><Fade at={at(0, "huit")}><Tx x={1330} y={700} text="la première fois en 8 mois" size={66} /></Fade></Sc><S at={a} f="sparkle" v={0.18} /></>;
};
const Ensemble = () => {
  const { t, at } = useShot();
  const j = at(0, "Je") - 0.1, o = at(0, "On") - 0.1;
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Ink d="M300 810 H1620 M520 810 V660 H1400 V810" width={8} />
        <Pers who="sam" x={790} y={398} s={0.8} sit arms="front" mouth={t > j ? "smile" : "flat"} brows="relaxed" look={[8, 0]} /><Pers x={1130} y={398} s={0.8} sit slump={0.4} mouth="flat" brows="worried" look={[-8, 0]} />
        <Pop at={o} x={960} y={600} s={0.32} r={6}><Tel name="médecin" cursor={false} /></Pop>
        <Pop at={j} until={o - 0.1} x={760} y={200}><Bulle text="Je suis là." size={84} /></Pop><Pop at={o} x={860} y={200}><Bulle text="On appelle un médecin ensemble ?" size={70} /></Pop>
      </Sc>
      <S at={j} f="pop" v={0.3} /><S at={o} f="pop" v={0.3} />
    </>
  );
};
const DeuxFois = () => {
  const { t, at } = useShot();
  const a = at(0, "demande") - 0.1;
  return <><Sc z={[1, 1.05]}><Fade until={a - 0.2}><Pop x={CX} y={480} s={1.5}><g opacity={0.45}><Visage who="autre" mouth="flat" /></g></Pop><Tx x={CX} y={760} text="tu penses à qui ?" size={90} /></Fade>
    {t > a && <><Pop at={a} x={CX} y={520}><Tx x={0} y={0} text="demande deux fois" size={230} /></Pop><Ink d="M960 575 q330 -20 640 4" p={ease(t, a + 0.7, a + 1.1)} color={ACCENT} width={14} /><Ink d="M970 612 q330 -16 610 4" p={ease(t, a + 1, a + 1.4)} color={ACCENT} width={12} /></>}</Sc><S at={a} f="pop2" /><S at={a + 0.7} f="scribble" v={0.3} /></>;
};
const Attente = () => {
  const { t, at } = useShot();
  const a = at(0, "failli") - 0.2;
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Ink d="M200 820 H1720" width={7} />{[420, 1180, 1420].map((x) => <G key={x} x={x} y={700}><Chaise /></G>)}<Ink d="M1580 820 V640 M1540 640 h80 M1580 640 q-60 -80 -10 -150 M1580 640 q60 -70 30 -140" width={8} />
        <G x={760} y={700}><Chaise /></G><Pers x={775} y={436} s={0.8} sit mouth="wavy" brows="worried" />
        <Ink d="M1180 220 h330 v170 h-330 z" width={7} fill={PAPER} /><Tx x={1345} y={325} text="médecin" size={64} />
        {[0, 1, 2, 3].map((i) => <Pop key={i} at={a + i * 0.32} x={420 + i * 160} y={i % 2 ? 210 : 290} s={0.8}><Tx x={0} y={0} text="annuler ?" size={54} /><G y={-18}><Croix p={ease(t, a + i * 0.32 + 0.2, a + i * 0.32 + 0.4)} w={190} h={36} /></G></Pop>)}
      </Sc>
      {[0, 1, 2, 3].map((i) => <S key={i} at={a + i * 0.32 + 0.2} f="swish" v={0.2} />)}
    </>
  );
};
const UnSurCinq = () => {
  const { t, at } = useShot();
  const a = at(0, "Pourtant") - 0.1, c = at(0, "une") - 0.1;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Ink d="M200 810 H1720" width={7} />
        {(["mamie", "sam", "plume", "papa", "tante"] as const).map((w, i) => <g key={w}><G x={340 + i * 300} y={690}><Chaise /></G>{i === 2 ? <><circle cx={955} cy={426} r={150} fill={ACCENT} opacity={0.2 * ease(t, c, c + 0.4)} /><Pers x={955} y={426} s={0.8} sit mouth="flat" brows="worried" /></> : <Pop at={a + [0.5, 0.2, 0, 0.35, 0.7][i]} x={355 + i * 300} y={426}><Pers who={w} s={0.8} sit mouth="flat" /></Pop>}</g>)}
      </Sc>
      {t > c && <Head1 text="près d'1 personne sur 5" at={c} hi="1 personne sur 5" />}
      <S at={a} f="pop" v={0.25} /><S at={a + 0.5} f="pop" v={0.25} /><S at={c} f="ding" v={0.2} />
    </>
  );
};
const Medecin = () => {
  const { t, at } = useShot();
  const L: [number, string, React.ReactNode][] = [[at(0, "sommeil"), "sommeil", <G key="1" s={0.55}><Moon /></G>], [at(0, "énergie"), "énergie", <G key="2" s={0.75}><BatteryIcon v={18} label={false} /></G>], [at(0, "envies"), "envies", <G key="3" s={0.25} y={20}><Guitare /></G>], [at(0, "autre") - 0.4, "autre cause ?", <Ink key="4" d="M-16 -50 h32 M-12 -50 V34 a12 12 0 0 0 24 0 V-50 M-12 -4 h24" width={7} fill={PAPER} />]];
  return (
    <>
      <Sc z={[1, 1.05]}>
        <G x={430} y={440} s={1.55}><Visage who="doc" mouth="smile" brows="relaxed" look={[8, 4]} /></G>
        <Ink d="M960 190 h640 v640 h-640 z M1180 170 h200 v50 h-200 z" width={9} fill={PAPER} />
        {L.map(([a, l, I], i) => <Pop key={l} at={a - 0.1} x={1080} y={310 + i * 138}>{I}<Tx x={110} y={20} text={l} size={72} anchor="start" /><G x={450} y={0}><Ink d="M-24 0 l18 22 l38 -50" p={ease(t, a + 0.4, a + 0.6)} color={ACCENT} width={11} /></G></Pop>)}
      </Sc>
      {L.map(([a, l]) => <S key={l} at={a} f="scribble" v={0.22} />)}
    </>
  );
};
const Nom = () => { const { at } = useShot(); return <><Sc z={[1, 1.08]}><Ink d="M430 260 h1060 v480 h-1060 z M520 350 h300 M520 660 h180 M1240 660 q40 -50 60 0 t60 0" width={9} fill={PAPER} /><Typed x={CX} y={545} at={at(0, "épisode") - 0.1} cps={20} text="épisode dépressif" size={150} halo={false} /></Sc><S at={at(0, "épisode")} f="type" v={0.3} /></>; };
const Pleure = () => {
  const { t, at } = useShot();
  const s = at(0, "soulagement"), g = at(0, "Ça") - 0.1;
  return <><Sc z={[1, 1.1]} cy={500}><G x={CX} y={500 + ease(t, s, s + 1) * 16} s={2.7}><Visage mouth={t > s ? "smile" : "wavy"} brows={t > s ? "relaxed" : "worried"} eyes={t > s && t < g ? "closed" : "open"} tear={ease(t, 0.3, 1.8)} /></G><Ink d="M960 780 V1100" width={16} /></Sc>{t > g && <Head1 text="ça se soigne" at={at(0, "soigne") - 0.4} hi="se soigne" />}<S at={s} f="chime" v={0.14} /></>;
};
const Therapie = () => {
  const { t, at } = useShot();
  const p = at(1) - 0.1, c = at(1, "aide") - 0.3, o = at(1, "sortir") - 0.1;
  const pt = [[430, 330, "psychothérapie"], [960, 250, "médicament"], [1490, 330, "les deux"]] as const;
  if (t > c) return <><Sc z={[1, 1.04]}><Cercle p={[1, 1, 1]} ouvert={ease(t, o, o + 0.8)} /><Pop at={0} x={ease(t, o + 0.4, o + 1.4, 960, 330)} y={ease(t, o + 0.4, o + 1.4, 520, 230)} s={0.8}><Visage mouth={t > o ? "smile" : "flat"} brows={t > o ? "relaxed" : "worried"} /></Pop></Sc><S at={o} f="swish" v={0.3} /></>;
  if (t > p) return <><Sc z={[1, 1.05]}><Ink d="M240 830 H1680" width={7} /><G x={560} y={740} s={1.15}><Fauteuil /></G><G x={1360} y={740} s={1.15}><Fauteuil flip /></G><Pers x={570} y={400} s={0.8} sit mouth="o" brows="worried" /><Pers who="psy" x={1350} y={400} s={0.8} sit flip mouth="smile" brows="relaxed" /></Sc><Head1 text="la psychothérapie : recommandée" at={p + 0.1} hi="recommandée" /></>;
  return <><Sc z={[1, 1.04]}><Pers x={CX} y={620} s={0.55} mouth="flat" /><Ink d="M930 560 Q700 560 450 390 M960 540 V320 M990 560 Q1220 560 1470 390" p={ease(t, 0.5, 1.3)} width={8} />{pt.map(([x, y, l], i) => <Pop key={l} at={1 + i * 0.35} x={x} y={y}><Tx x={0} y={0} text={l} size={84} /></Pop>)}</Sc>{[1, 1.35, 1.7].map((a) => <S key={a} at={a} f="pop" v={0.22} />)}</>;
};
const Medic = () => {
  const { t, at } = useShot();
  const b = at(1) - 0.05, m = at(1, "plusieurs") - 0.2, s = at(1, "jamais") - 0.2;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Fade until={b}><G x={560} y={490} s={1.5}><Visage who="doc" mouth="smile" brows="relaxed" look={[8, 0]} /></G><Pop at={at(0, "antidépresseur") - 0.3} x={1240} y={500} s={1.3}><Bottle /><G x={210} y={90}><Pill /></G><G x={220} y={20} r={-24}><Pill /></G></Pop></Fade>
        {t > b && <>
          <Ink d="M240 560 H1680" p={ease(t, b, m + 0.6)} width={10} /><G x={240} y={560} s={0.9}><Pill /></G>
          <Pop at={at(1, "deux") - 0.1} x={640} y={560}><Ink d="M0 -40 V40" width={10} /><Tx x={0} y={-90} text="2 à 4 semaines" size={74} color={ACCENT} /><Tx x={0} y={110} text="il commence à agir" size={50} /></Pop>
          <Pop at={m} x={1160} y={560}><Ink d="M0 -40 V40" width={10} /><Tx x={0} y={-90} text="plusieurs mois" size={74} /><Tx x={0} y={110} text="après l'amélioration" size={50} /></Pop>
          <Pop at={s} x={1590} y={560}><rect x={-62} y={-62} width={124} height={124} rx={18} fill={PAPER} stroke={INK} strokeWidth={10} /><rect x={-24} y={-24} width={48} height={48} fill={INK} /><Croix p={ease(t, s + 0.2, s + 0.5)} w={180} h={170} /><Tx x={-20} y={150} text="jamais seul, d'un coup" size={50} color={ACCENT} /></Pop></>}
      </Sc>
      <S at={at(0, "antidépresseur")} f="pop" /><S at={at(1, "deux")} f="pop" v={0.25} /><S at={m} f="pop" v={0.25} /><S at={s + 0.2} f="scribble" v={0.3} />
    </>
  );
};
const MonSoutien = () => {
  const { t, at } = useShot();
  const a = at(0, "existe") - 0.2, m = at(0, "Mon") - 0.1, u = ease(t, m - 0.1, m + 0.4);
  return <><Sc z={[1, 1.06]}><Fade until={a}><G x={680} y={500} s={1.4}><Visage mouth="flat" brows="relaxed" look={[8, 0]} /></G><Pop at={0.4} x={1260} y={500} s={1.4}><Visage who="psy" mouth="smile" brows="relaxed" look={[-8, 0]} /></Pop></Fade>
    <Pop at={a} x={CX} y={490}><g transform={`scale(${Math.max(0.03, Math.abs(Math.cos(u * Math.PI)))} 1)`}><rect x={-520} y={-190} width={1040} height={380} rx={40} fill={u > 0.5 ? PAPER : "#EADFCB"} stroke={INK} strokeWidth={11} />{u > 0.5 ? <Tx x={0} y={50} text="Mon soutien psy" size={168} halo={false} /> : <Tx x={0} y={70} text="?" size={230} color={ACCENT} halo={false} />}</g></Pop></Sc><S at={a} f="pop" /><S at={m} f="swish" v={0.4} /></>;
};
const Prix = () => {
  const { t, at } = useShot();
  const c = at(0, "cinquante") - 0.15, r = at(0, "soixante") - 0.15, m = at(0, "reste") - 0.1;
  return (
    <>
      <Sc z={[1, 1.03]}>
        <G x={560} y={470}><Jours n={Math.floor(ease(t, 0.1, 1.2) * 12)} cols={4} rows={3} c={140} /></G><Tx x={560} y={780} text="12 séances par an" size={72} />
        <Pop at={c} x={1320} y={390}><Tx x={0} y={0} text="50 €" size={200} color={ACCENT} /><Tx x={0} y={70} text="la séance" size={56} /></Pop>
        <Fade at={r - 0.2}><rect x={1020} y={560} width={600} height={100} rx={20} fill={PAPER} stroke={INK} strokeWidth={9} /><rect x={1030} y={570} width={348 * ease(t, r, r + 0.5)} height={80} rx={12} fill={INK} /><rect x={1382} y={570} width={228 * ease(t, m, m + 0.5)} height={80} rx={12} fill="#CFC0A2" /><Tx x={1204} y={740} text="60 % remboursés" size={56} /></Fade>
        <Fade at={m}><Tx x={1500} y={808} text="le reste : souvent la mutuelle" size={46} color="#6f6a60" /></Fade>
      </Sc>
      <Head1 text="Mon soutien psy" at={0.05} hi="psy" /><S at={0.2} f="tick" v={0.3} /><S at={0.7} f="tick" v={0.3} /><S at={c} f="pop2" /><S at={r} f="swish" v={0.25} />
    </>
  );
};
const Direct = () => {
  const { t, at } = useShot();
  const d = at(0, "directement") - 0.3, s = at(0, "sans") - 0.1;
  return <><Sc z={[1, 1.05]}><G x={420} y={540} s={1.4}><Visage mouth="flat" brows="relaxed" look={[8, 0]} /></G><G x={1500} y={540} s={1.4}><Visage who="psy" mouth="smile" brows="relaxed" look={[-8, 0]} /></G><Fleche x1={600} y1={560} x2={1320} y2={560} p={ease(t, d, d + 0.5)} color={ACCENT} width={14} /><Tx x={CX} y={650} text="en direct" size={72} color={ACCENT} /><Pop at={0.2} x={CX} y={330} s={0.85}><g opacity={1 - 0.5 * ease(t, s, s + 0.4)}><Visage who="doc" mouth="flat" /></g></Pop></Sc><S at={d} f="swish" v={0.35} /></>;
};
const Curseur = () => {
  const { t, at } = useShot();
  const s = at(0, "Si") - 0.1, g = at(0, "psychiatre") - 0.4;
  const x = t < s ? ease(t, 0.5, 2, 420, 900) : ease(t, s, s + 0.9, 900, 1440);
  return <><Sc z={[1, 1.04]}><Ink d="M360 460 H1560" width={12} /><Ink d="M360 460 H1010" p={ease(t, 0.3, 1.5)} color={ACCENT} width={18} />{[[420, "légère"], [900, "modérée"], [1440, "sévère"]].map(([a, l]) => <g key={l}><Ink d={`M${a} 430 V490`} width={9} /><Tx x={a as number} y={570} text={l as string} size={72} /></g>)}<circle cx={x} cy={460} r={36} fill={PAPER} stroke={INK} strokeWidth={11} />
    <Fade at={0.8}><Tx x={660} y={350} text="Mon soutien psy" size={72} color={ACCENT} /></Fade><Fade at={g}><Fleche x1={1440} y1={600} x2={1440} y2={690} color={INK} /><Tx x={1440} y={780} text="psychiatre" size={84} /></Fade></Sc><S at={g} f="pop" /></>;
};
const Mission = () => {
  const { t, at } = useShot();
  const m = at(0, "marcher") - 0.2;
  return <><Sc z={[1, 1.06]}><Ink d="M200 820 H1720" width={7} /><Pers x={560} y={440} s={0.79} mouth={t > m ? "wavy" : "flat"} arms="phone" eyes={t > m + 0.4 ? "wide" : "open"} look={[10, 4]} /><Pop at={0.6} x={1210} y={500} s={1.3} r={-4}><Papier lines={0} w={560} h={360} /><Tx x={0} y={-70} text="mission :" size={70} halo={false} />{t > m && <Tx x={0} y={60} text="marcher 5 min" size={100} color={ACCENT} halo={false} />}</Pop></Sc><S at={0.6} f="page" v={0.3} /><S at={m} f="pop2" /></>;
};
export const Envie = () => {
  const { t, at } = useShot();
  const c = at(0, "dans") - 0.2, v = at(0, "après") - 0.5;
  const u = ease(t, v, v + 0.7);
  return <><Sc z={[1, 1.06]}><Fade until={c - 0.1}><Pers x={CX} y={400} s={0.85} mouth="flat" brows="worried" slump={0.8} /></Fade>
    {t > c && <Fade at={c}><Tx x={560 + u * 800} y={540 - Math.sin(u * Math.PI) * 190} text="l'envie" size={170} color={ACCENT} /><Tx x={1360 - u * 800} y={540 + Math.sin(u * Math.PI) * 170} text="l'action" size={170} /><Fleche x1={850} y1={490} x2={1070} y2={490} p={1 - Math.sin(u * Math.PI)} width={14} /></Fade>}</Sc>
    {t > v && <Head1 text="d'abord l'action, l'envie suit souvent" at={v + 0.5} hi="d'abord" size={92} />}<S at={v} f="swish" v={0.4} /></>;
};
const Marche = () => {
  const { t, at } = useShot();
  const p = at(0, "parc") - 0.7, l = at(0, "lève") - 0.2, r = at(0, "rappelle") - 0.2;
  if (t > r) return <Sc z={[1, 1.05]}><Fil x1={620} x2={1300} y={580} t={t} /><G x={480} y={500} s={1.6}><Visage mouth="smile" brows="relaxed" look={[8, 0]} /></G><G x={1440} y={500} s={1.6}><Visage who="soeur" mouth="smile" brows="relaxed" look={[-8, 0]} /></G></Sc>;
  if (t > l) return <><Sc z={[1, 1.05]}><Chambre volets={0.55} guitare={1}><Pers x={760} y={404} s={0.8} arms="up" mouth="flat" brows="relaxed" /></Chambre></Sc><Head1 text="à heure fixe" at={l + 0.4} hi="fixe" /></>;
  const w = ease(t, 0.2, p) * 0.45 + ease(t, p, l - 0.1) * 0.55;
  const x = 330 + w * 1150;
  return <><Sc z={[1, 1.05]}><Ink d="M160 760 H1760" width={7} /><Ink d={`M330 800 H${x}`} color={ACCENT} width={12} />
    <Ink d="M210 760 V520 l110 -90 l110 90 V760 M290 760 v-110 h60 v110" width={8} fill={PAPER} />
    <Pop at={0.4} x={880} y={640}><Ink d="M-130 120 V-80 h260 V120 M-150 -80 q20 60 50 0 q25 60 50 0 q25 60 50 0 q25 60 50 0 q25 60 50 0 q25 60 50 0 M-90 120 V0 h70 V120" width={8} fill={PAPER} /><Tx x={10} y={-110} text="boulangerie" size={54} /></Pop>
    <Pop at={p} x={1560} y={600}><Ink d="M0 160 V20 M0 30 q-110 0 -96 -90 q-20 -90 80 -100 q110 -20 110 80 q30 110 -94 110 z" width={9} fill={PAPER} /><Tx x={0} y={-190} text="parc" size={54} /></Pop>
    <Pers x={x} y={540} s={0.46} walk={t * 8} mouth="flat" /></Sc><S at={p} f="pop" v={0.25} /></>;
};
const Recharge = () => {
  const { t, at } = useShot();
  const T = [at(0) , at(0, "Douze") - 0.1, at(0, "Vingt") - 0.1];
  const v = t < T[1] ? ease(t, 0, 0.5, 2, 5) : t < T[2] ? ease(t, T[1], T[1] + 0.4, 5, 12) : ease(t, T[2], T[2] + 0.4, 12, 20);
  return <><Sc z={[1, 1.1]}><G x={CX} y={470} s={3}><BatteryIcon v={v} /></G></Sc>{T.map((a, i) => <S key={i} at={a + 0.1} f={["ding1", "ding2", "ding3"][i]} v={0.25} />)}</>;
};
const Chute = () => {
  const { t, at } = useShot();
  const e = at(0, "effondre") - 0.3, v = at(1, "petite") - 0.2, b = at(1, "Tu") - 0.1;
  if (t < at(1) - 0.1) return <><Sc z={[1.08, 1]} shake={t > e && t < e + 0.4 ? 10 : 0}><G x={CX} y={470 + ease(t, e, e + 0.3) * 40} s={3} r={ease(t, e, e + 0.3) * 7}><BatteryIcon v={ease(t, e, e + 0.35, 20, 6)} /></G></Sc><S at={e} f="deflate" v={0.4} /></>;
  return <><Sc z={[1, 1.06]}><Chambre volets={0} guitare={1}>
    <G x={1370} y={580} s={0.72} r={38}><Visage eyes="closed" brows="worried" mouth="flat" /></G><Ink d="M900 660 q20 -90 190 -76 q150 -14 200 76 z" width={9} fill="#EADFCB" />
    <G x={800} y={400} s={0.8}><Ombre o={0.6 * ease(t, v, v + 0.8)} mouth={t > b && Math.floor(t * 7) % 2 === 0 ? "o" : "flat"} /></G>
    <Pop at={b} x={1190} y={225}><Bulle text={"Tu vois ?\nÇa ne marche pas."} size={68} color="#55535c" /></Pop></Chambre><Dim o={0.34} /></Sc><S at={b} f="whisper" v={0.3} /></>;
};
const pente = (n: number) => new Array(n + 1).fill(0).map((_, i) => { const u = i / 100; return `${300 + u * 1320} ${760 - u * 420 - Math.sin(u * 15) * 34 + (u > 0.42 && u < 0.62 ? (1 - Math.cos((u - 0.42) / 0.2 * Math.PI * 2)) * 95 : 0)}`; }).join(" L");
const Courbe = () => {
  const { t, at } = useShot();
  const m = at(1, "monte") - 0.3;
  const k = Math.round(t < at(1) ? ease(t, 0.1, 1) * 54 : 54 + ease(t, at(1) + 0.2, at(1, "remonte") + 0.6) * 46);
  const g = ease(t, 0.8, 2.6) * (1 - ease(t, at(1) - 0.1, at(1) + 0.4));
  return <><Sc z={[1, 1.03]}><Ink d="M260 220 V820 H1680" width={7} color={GREY} />{k > 1 && <Ink d={`M${pente(k)}`} width={13} />}
    {g > 0 && <G x={1330 - g * 210} y={420 + g * 40} r={-24} s={1}><Ink d="M-100 -46 h200 v92 h-200 z M-30 -46 v92" width={9} fill={PAPER} /></G>}
    {t > m && <Pop at={at(1, "remonte") + 0.4} x={1620} y={270} s={0.6}><Visage mouth="smile" brows="relaxed" /></Pop>}</Sc>
    <Head1 text={t > at(1) ? "ce n'est pas une ligne droite" : "le dernier piège"} at={t > at(1) ? at(1) + 0.2 : 0.2} hi={t > at(1) ? "pas" : "piège"} /><S at={1} f="scribble" v={0.15} /><S at={at(1) + 0.4} f="scribble" v={0.25} /></>;
};
const Rechute = () => {
  const { t, at } = useShot();
  const e = at(0, "Ce") - 0.1, s = at(0, "soigne") - 0.6;
  return <><Sc z={[1, 1.05]}><Ink d="M200 820 H1720" width={7} /><Pers who="psy" x={1250} y={430} s={0.8} flip arms="front" mouth="smile" brows="relaxed" /><Pers x={760} y={430} s={0.8} slump={t > s ? 0 : 1} arms={t > s ? "front" : "down"} mouth={t > s ? "smile" : "flat"} brows={t > s ? "relaxed" : "worried"} /><Pop at={e} until={s} x={CX} y={240}><Tx x={0} y={0} text="un échec" size={130} /><G y={-40}><Croix p={ease(t, e + 0.4, e + 0.7)} w={460} h={70} /></G></Pop></Sc>{t > s && <Head1 text="ça se soigne aussi" at={s} hi="se soigne" />}<S at={e + 0.4} f="scribble" v={0.3} /></>;
};
const TroisJours = () => {
  const { t, at } = useShot();
  const j = at(0, "trois") - 0.2;
  return <><Sc z={[1, 1.07]}><Tx x={CX} y={400} text="8 mois" size={170} color={GREY} /><G x={CX} y={345}><Croix p={ease(t, at(0, "huit"), at(0, "huit") + 0.4)} w={560} h={80} /></G><Pop at={j} x={CX} y={690}><Tx x={0} y={0} text="3 jours" size={270} color={ACCENT} /></Pop></Sc><S at={at(0, "huit")} f="scribble" v={0.3} /><S at={j} f="pop2" /></>;
};
const shots: Shot[] = [
  { C: CoteSam }, { C: Vu }, { C: Sonne }, { n: 2, C: Assis }, { n: 2, C: Non, i: "cut" }, { C: Noeud, i: "fade" }, { C: Ensemble }, { C: DeuxFois, i: "ink" }, { C: Attente, i: "page" }, { C: UnSurCinq }, { C: Medecin },
  { C: Nom }, { C: Pleure, i: "fade" }, { n: 2, C: Therapie, i: "page" }, { n: 2, C: Medic, i: "ink" }, { C: MonSoutien, i: "page" }, { C: Prix, i: "fade" }, { C: Direct }, { C: Curseur }, { C: Mission, i: "page" },
  { C: Envie }, { C: Marche }, { C: Recharge }, { n: 2, C: Chute, i: "cut" }, { n: 2, C: Courbe, i: "ink" }, { C: Rechute }, { C: TroisJours }];
export const LongActe3 = () => (
  <Chapter slug="acte3" VO={VO} shots={shots} card={["Acte 3", "« Le premier pas »"]} music="musique-longdep-acte3.mp3" mutes={[[4, 7], [26, 28]]} tail={0.7}
    battery={[[0, null, -1], [3, null, 1], [5, null, -1], [7, "Et", 2], [8, null, 2], [9, null, -1], [10, null, 2], [11, null, -1], [14, null, 3], [15, null, -1], [23, null, 4], [24, null, -1], [25, null, 5], [26, null, -1], [28, null, 6], [29, null, -1], [31, null, 9], [32, null, 15]]}
    keywords={["Non", "deux", "fois", "nom", "soigne", "psychothérapie", "secret", "effondre", "piège", "échec", "trois", "jours", "directement"]} />
);
export const ACTE3_S = chapterSeconds(VO, true, 0.7);
