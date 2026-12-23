// Partie 6 « Le cercle » : le schéma se trace sur la voix, puis tourne.
import React from "react";
import { ACCENT, GREY, INK, Ink } from "../film2/kit2";
import { G } from "../film2/cast";
import { Umbrella } from "../short/viralkit";
import VO from "../data/expl-partie6.vo.json";
import { Chapter, chapterSeconds, CX, ease, Fade, Head1, Pop, Sc, Shot, Tx, useShot } from "../long/engine";
import { Croix, Fleche, Pers, Visage } from "../long/props";
import { Cercle, Lumiere, Sol, Sons } from "./commun";

/** Tout le tracé du cercle se fait dans un seul plan (phrases 0 à 10) pour que le dessin reste continu. */
const Trace = () => { const { t, at, dur } = useShot();
  const e0 = at(1, "moins") - 0.2, e1 = at(1, "annules") - 0.2, s = at(2, "soulage") - 0.2, e2 = at(4, "perds") - 0.2, V = [at(5, "conversation"), at(5, "lumière"), at(5, "rire")].map((k) => k - 0.2), x = at(6) - 0.1, e3 = at(7, "l'humeur") - 0.2, f = at(8, "l'énergie") - 0.2, g = at(8, "annules") - 0.2, c = at(9, "commentaire") - 0.8, h = at(10) - 0.1;
  const tour = t < g ? undefined : 0.25 + (t - g) * 0.2 + Math.max(0, t - h) * 0.12; void dur;
  return (<><Sc z={[1, 1.05]}>
    {t < e0 && <circle cx={CX} cy={228 + ease(t, 0.2, e0, 260, 0)} r={24} fill={ACCENT} />}
    <Cercle e={[e0, e1, e2, e3]} p={[ease(t, e1 - 0.3, e1 + 0.3), ease(t, e2 - 0.4, e2 + 0.3), ease(t, e3 - 0.5, e3 + 0.3), ease(t, f - 0.2, f + 0.5)]} tour={tour} />
    <Fade at={s} until={at(4) - 0.1}><G x={CX} y={480} s={1.15}><Visage eyes="closed" mouth="smile" brows="relaxed" /></G><Tx y={660} text="ça soulage" size={80} color={GREY} /></Fade>
    <Fade at={V[0] - 0.1} until={e3 - 0.2}><G x={690} y={490}><Pop at={V[0]} s={0.8}><Ink d="M-110 -70 h150 v90 h-90 l-30 34 v-34 h-30 z M-10 40 v40 h70 l30 34 v-34 h30 v-90 h-60" width={9} /></Pop></G><Pop at={V[1]} x={960} y={490} s={0.9}><Lumiere r={110} o={0.9} /><Ink d="M0 -40 a40 40 0 1 1 -0.1 0 M0 -66 v-22 M0 66 v22 M-66 0 h-22 M66 0 h22 M-47 -47 l-14 -14 M47 47 l14 14 M47 -47 l14 -14 M-47 47 l-14 14" width={8} /></Pop><Pop at={V[2]} x={1230} y={490} s={0.8}><Visage eyes="closed" mouth="smile" /><Tx x={0} y={-130} text="ha ha !" size={84} color={ACCENT} /></Pop>
      {[690, 960, 1230].map((X, i) => <G key={i} x={X} y={490}><Croix p={ease(t, x + i * 0.35, x + i * 0.35 + 0.3)} w={170} h={150} /></G>)}</Fade>
    {t > c && <Pop at={c} x={CX} y={490} s={1 + ease(t, c, at(10) + 1.4, 0, 0.35)}><Tx x={0} y={-6} text="« Tu laisses tomber" size={62} color={INK} /><Tx x={0} y={60} text="tout le monde. »" size={62} color={INK} /></Pop>}
  </Sc><Sons l={[[0.2, "pop"], [e0, "tick", 0.3], [e1 - 0.3, "swish", 0.2], [s, "puff", 0.2], [e2 - 0.4, "swish", 0.2], ...V.map((k) => [k, "pop"] as [number, string]), [x, "efface", 0.25], [x + 0.35, "efface", 0.2], [e3 - 0.5, "swish", 0.2], [f + 0.4, "toc", 0.4], [g, "whoosh", 0.2], [c, "thump", 0.25]]} /></>); };
const Vicieux = () => { const { t, at } = useShot(); const a = at(1, "soulage") - 0.2, b = at(1, "entretenir") - 0.2; return (<>
  <Sc z={[1, 1.03]}><Fade at={-1} until={a - 0.4}><Cercle /></Fade><Pop at={at(0, "cercle") - 0.15} until={a - 0.4} x={CX} y={490} s={1}><Tx x={0} y={-6} text="cercle" size={128} color={ACCENT} /><Tx x={0} y={94} text="vicieux" size={128} color={ACCENT} /></Pop>
    <Pop at={a} x={490} y={470}><Tx x={0} y={-20} text="soulage" size={140} /><Tx x={0} y={90} text="aujourd'hui" size={90} color={GREY} /></Pop><Fleche x1={780} y1={455} x2={1090} y2={455} p={ease(t, b - 0.3, b + 0.2)} color={ACCENT} width={13} /><Pop at={b} x={1430} y={470}><Tx x={0} y={-20} text="entretient" size={140} color={ACCENT} /><Tx x={0} y={90} text="demain" size={90} color={GREY} /></Pop></Sc><Sons l={[[at(0, "cercle") - 0.15, "stamp", 0.3], [a, "pop"], [b, "pop2"]]} /></>); };
const Faute = () => { const { t, at } = useShot(); const o = at(1, "protéger") - 0.3; return (<><Sc z={[1, 1.07]}><Sol y={810} /><Pers x={CX} y={520} s={0.58} mouth={t > o + 0.6 ? "smile" : "flat"} brows="relaxed" arms="up" /><Pop at={o} x={CX + 62} y={440} s={1.1}><Umbrella /></Pop>{[0, 1, 2, 3, 4, 5].map((i) => { const k = (t * 0.7 + i * 0.29) % 1, x = [330, 480, 600, 1330, 1470, 1620][i]; return <Ink key={i} d={`M${x} ${170 + k * 560} l-8 44`} width={7} color={GREY} opacity={1 - k * 0.6} />; })}</Sc><Head1 text="personne n'est en faute" at={0.2} y={120} size={92} hi="personne" /><Sons l={[[o, "puff", 0.35]]} /></>); };
const Question = () => { const { at } = useShot(); return (<><Sc z={[1, 1.3]} cy={480}><Pop at={at(0, "question") - 0.4} x={CX} y={690}><Tx x={0} y={0} text="?" size={620} color={ACCENT} /></Pop></Sc><Sons l={[[at(0, "question") - 0.4, "pop2", 0.35]]} /></>); };
const shots: Shot[] = [{ n: 11, C: Trace }, { n: 2, C: Vicieux, i: "cut" }, { n: 2, C: Faute, i: "page" }, { C: Question, i: "fade" }];
export const EXPL6_S = chapterSeconds(VO, true, 0.6);
export const ExplPartie6 = () => <Chapter prefix="expl" slug="partie6" VO={VO} shots={shots} card={["partie 6", "Le cercle"]} tail={0.6} music="musique-expl-boucle.mp3" keywords={["moins", "annules", "soulage", "perds", "conversation", "lumière", "rire", "l'humeur", "l'énergie", "culpabilité", "cercle", "vicieux", "entretenir", "faute", "question"]} />;
