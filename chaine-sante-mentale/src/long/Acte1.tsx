import React from "react";
import { ACCENT, GREY, INK, Ink, LIGHT, PAPER } from "../film2/kit2";
import { G, Tangle } from "../film2/cast";
import { Laptop } from "../short/voshort";
import { Cup } from "../short/vicons";
import VO from "../data/longdep-acte1.vo.json";
import { BatteryIcon, Chapter, chapterSeconds, CX, Dim, ease, Fade, Head1, Pop, S, Sc, Shot, Tx, Typed, useShot } from "./engine";
import { Bulle, Chambre, Croix, Fil, Guitare, Horloge, Jours, Masque, NoteM, Nuage, Page, Pers, Porte, Reveil, Visage } from "./props";

// 0-1 mars : sa vie
export const Vie = () => {
  const { at } = useShot();
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Pop x={330} y={330} s={0.95}><Page month="mars" /></Pop>
        <Ink d="M260 800 H1660" width={7} />
        <Pers x={CX} y={410} s={0.82} mouth="smile" brows="relaxed" arms="up" />
        <Pop at={at(0, "travail")} x={640} y={700} s={0.72}><Laptop /></Pop>
        <Pop at={at(0, "amis")} x={0} y={0}><Pers who="sam" x={1290} y={490} s={0.62} mouth="smile" /><Pers who="soeur" x={1450} y={505} s={0.6} mouth="smile" /></Pop>
        <Pop at={at(0, "guitare")} x={1110} y={620} s={0.72} r={16}><Guitare /></Pop>
        {[0, 1, 2].map((i) => <Pop key={i} at={at(0, "mal") + i * 0.35} x={1130 + i * 90} y={260 - (i % 2) * 60} s={0.9} r={[-18, 14, -30][i]}><NoteM color={i === 1 ? ACCENT : INK} /></Pop>)}
      </Sc>
      <S at={at(0, "travail")} f="pop" /><S at={at(0, "amis")} f="pop" /><S at={at(0, "guitare")} f="guitare-notes" v={0.3} />
    </>
  );
};
// 2-3 fatigué au réveil
const Reveille = () => {
  const { t, at } = useShot();
  const b = at(1);
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Chambre volets={1} sun={0.8}>
          <Pop at={0.1} x={800} y={600} s={0.62}><Reveil time="7:15" /></Pop>
          <Ink d="M720 660 h160 M740 660 v130 M860 660 v130" width={7} />
          <Pers x={1080} y={378} s={0.8} sit mouth={t < b - 0.3 ? "yawn" : "flat"} eyes={t < b - 0.3 ? "closed" : "open"} brows={t < b ? "worried" : "none"} />
          <Pop at={at(1, "Ça")} x={1330} y={290}><Bulle text="Ça va passer." size={66} /></Pop>
        </Chambre>
      </Sc>
      <S at={0.2} f="yawn" v={0.3} /><S at={at(1, "Ça")} f="pop" />
    </>
  );
};
// 4-5 une fatigue que le sommeil ne répare pas
const Neuf = () => {
  const { t, at } = useShot();
  const k = at(0, "neuf"), m = at(0, "lendemain"), f = at(1, "fatigue");
  const h = ease(t, k - 0.3, m - 0.2, 22, 31);
  return (
    <>
      <Sc z={[1, 1.06]}>
        <G x={(t < f - 0.7 ? ease(t, m - 0.5, m, 960, 620) : ease(t, f - 0.6, f, 620, 480))} y={500} s={1.7}><Horloge h={h} m={(h % 1) * 60} /></G>
        <Pop at={k} x={(t < f - 0.7 ? ease(t, m - 0.5, m, 960, 620) : ease(t, f - 0.6, f, 620, 480))} y={770}><Tx x={0} y={0} text="9 h de sommeil" size={72} /></Pop>
        <Pop at={m} x={1260} y={480} s={1.9}><BatteryIcon v={80} /></Pop>
        <Fade at={m}><Ink d="M1040 480 h-90 q-60 0 -60 60 v150 M864 690 h52 v46 h-52 z M876 736 v26 M904 736 v26" width={9} /></Fade>
        <Fade at={at(1)}><Ink d="M1250 250 l-36 66 h46 l-22 56 l66 -82 h-44 l22 -40 z" width={6} color={GREY} fill={PAPER} /><G x={1262} y={310}><Croix p={ease(t, at(1) + 0.3, at(1) + 0.7)} w={150} h={110} /></G></Fade>
      </Sc>
      {t > f - 0.2 && <Head1 text="une fatigue que le sommeil ne répare pas" at={f - 0.2} hi="ne répare pas" size={96} />}
      <S at={k} f="tick" /><S at={m} f="pop" /><S at={at(1) + 0.3} f="drain" v={0.2} />
    </>
  );
};
// 6-7 quatre heures du matin
const Nuit = () => {
  const { t, at } = useShot();
  const q = at(0, "quatre") - 0.1, y = at(0, "yeux") - 0.1;
  if (t < q) return (
    <Sc z={[1.05, 1.1]}><G x={CX} y={500} s={2.3}><Visage eyes="closed" mouth="flat" /></G><Dim o={0.5} /></Sc>
  );
  if (t < at(1) - 0.05) return (
    <>
      <Sc z={[1.05, 1.25]} cy={470}><G x={CX} y={560} s={3}><Visage eyes={t < y ? "closed" : "wide"} mouth="flat" brows="worried" look={[0, -8]} /></G>
        <Dim o={0.5} x={CX} y={470} r={1000} /><Pop at={q} x={480} y={230} s={0.95}><Reveil time="04:00" red /></Pop></Sc>
      <S at={y} f="pop2" />
    </>
  );
  const b: [string, number, string, number][] = [["travail", 420, "le travail", 60], ["factures", 760, "les factures", 60], ["phrase", 1370, "cette phrase gênante,\nil y a 3 ans", 74]];
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Ink d="M330 800 V690 H1590 V800 M330 740 V560" width={9} />
        <Ink d="M380 690 q-14 -60 50 -60 h180 q46 0 46 60" width={8} fill={PAPER} />
        <G x={600} y={620} s={0.72} r={-90}><Visage eyes="wide" brows="worried" mouth="wavy" look={[10, 0]} /></G>
        <Ink d="M690 690 q20 -100 200 -90 h500 q140 0 170 90 z" width={9} fill="#EADFCB" />
        <Dim o={0.42} />
        {b.map(([w, x, txt, s], i) => <Pop key={w} at={at(1, w) - 0.05} x={x} y={i === 0 ? 420 : i === 1 ? 260 : 340}><Bulle text={txt} size={s} tail={0} color={i === 2 ? ACCENT : INK} /></Pop>)}
      </Sc>
      {b.map(([w]) => <S key={w} at={at(1, w)} f="pop" v={0.3} />)}
    </>
  );
};
// 8-10 la guitare, et rien
const Avril = () => {
  const { t, at } = useShot();
  const j = at(1, "trois"), r = at(2) - 0.05;
  if (t >= r) return <Sc z={[1, 1.09]} cy={500}><G x={CX} y={500} s={2.9}><Visage mouth="flat" eyes="open" /></G><Ink d="M960 790 V1100" width={16} /></Sc>;
  if (t < at(1) - 0.1) return (
    <Sc z={[1, 1.35]} cx={1180} cy={560}><Pop x={480} y={360} s={1.1}><Page month="avril" /></Pop><Ink d="M120 830 H1800" width={7} /><G x={1330} y={600} s={1.15} r={8}><Guitare /></G></Sc>
  );
  return (
    <>
      <Sc z={[1, 1.07]}>
        <Ink d="M300 820 H1620" width={7} />
        <G x={CX - 60} y={690} s={0.85}><Chaise2 /></G>
        <Pers x={CX - 60} y={330} s={1} sit mouth="flat" />
        <G x={CX + 30} y={600} s={0.95} r={62}><Guitare /></G>
        {[0, 1, 2].map((i) => {
          const a = j + i * 0.55, u = Math.max(0, t - a);
          if (u <= 0) return null;
          const yy = u < 0.6 ? 400 - u * 200 : Math.min(790, 280 + (u - 0.6) ** 2 * 620);
          return <G key={i} x={1290 + i * 110} y={yy} r={u > 0.6 ? 50 : 0}><NoteM color={u > 0.7 ? GREY : INK} /></G>;
        })}
      </Sc>
      <S at={j} f="guitare-notes" v={0.55} />
    </>
  );
};
const Chaise2 = () => <Ink d="M-120 0 h240 v150 M-120 0 v150 M-120 0 v-170" width={10} />;
const Repose = () => {
  const { t } = useShot();
  return <><Sc z={[1, 1.12]} cx={1150} cy={560}><Ink d="M120 830 H1800" width={7} /><G x={1200} y={600} s={1.15} r={10}><Guitare dust={ease(t, 1.2, 3)} /></G><Pers x={640 - t * 60} y={440} s={0.8} flip slump={1} walk={t * 5} mouth="flat" /></Sc><S at={0.1} f="thump" v={0.3} /></>;
};
// 12-15 les deux grands signes
export const Signes = () => {
  const { t, at } = useShot();
  const a = at(1), b = at(2), c = at(3);
  const f1 = 1 - 0.78 * ease(t, c, c + 0.5);
  return (
    <>
      <Sc z={[1, 1.04]}>
        <g opacity={f1}>
          <Ink d="M250 250 h620 v560 h-620 z" p={ease(t, 0.3, 0.9)} width={9} />
          <Pop at={0.8} x={320} y={330}><Tx x={0} y={0} text="1" size={110} color={ACCENT} /></Pop>
          <Fade at={1.3} until={a - 0.2}><Tx x={560} y={600} text="?" size={190} color={GREY} /></Fade><Fade at={1.7} until={b - 0.2}><Tx x={1360} y={600} text="?" size={190} color={GREY} /></Fade>
          <Pop at={a} x={560} y={460} s={1.35}><Nuage dark rain={1} /></Pop>
          <Fade at={a + 0.5}><Tx x={560} y={760} text="une tristesse presque constante" size={52} /></Fade>
        </g>
        <Ink d="M1050 250 h620 v560 h-620 z" p={ease(t, 0.6, 1.2)} width={9} color={t > c ? ACCENT : INK} />
        <Pop at={1.1} x={1120} y={330}><Tx x={0} y={0} text="2" size={110} color={ACCENT} /></Pop>
        {t > b && <>
          <Pop at={b} x={1210} y={540} s={0.62} r={8}><Guitare color={t > at(2, "plaisir") ? GREY : INK} /></Pop>
          <Pop at={b + 0.3} x={1390} y={540} s={1.2}><g opacity={t > at(2, "plaisir") + 0.4 ? 0.35 : 1}><Cup /></g></Pop>
          <Pop at={b + 0.6} x={1550} y={480} s={0.5}><g opacity={t > at(2, "aimait") ? 0.35 : 1}><Visage who="sam" mouth="smile" /></g></Pop>
        </>}
        <Fade at={at(2, "envie")}><Tx x={1360} y={760} text="plus d'envie, plus de plaisir" size={56} /></Fade>
      </Sc>
      <Head1 text={t > c ? "en dépression, sans se sentir triste" : "2 grands signes"} at={t > c ? at(3, "peut") : 0.4} hi={t > c ? "sans se sentir triste" : "2"} />
      <S at={0.5} f="scribble" v={0.2} /><S at={a} f="pop" /><S at={b} f="pop" />
    </>
  );
};
const Attend = () => {
  const { t, dur } = useShot();
  return (
    <Sc z={[1, 1.06]}>
      <Ink d="M200 810 H1720" width={7} />
      <Fade at={0.2} max={0.5}><G x={380} y={320} s={1}><Nuage /></G></Fade><Fade at={1}><Tx x={380} y={345} text="?" size={90} color={ACCENT} /></Fade>
      <Pers x={830} y={420} s={0.8} flip arms="phone" eyes="wide" look={[10, -12]} mouth="flat" />
      <Pop at={0.8} x={1330} y={520} s={1.9}><BatteryIcon v={ease(t, 1, dur - 0.4, 60, 45)} /></Pop>
    </Sc>
  );
};
// 17-19 tristesse ou dépression
const Diff = () => {
  const { t, at } = useShot();
  const a = at(1), b = at(2);
  const wave = (u: number) => 560 - Math.sin(u * Math.PI * 5) * 95;
  const pts = (n: number, f: (u: number) => number, x0: number) => new Array(n + 1).fill(0).map((_, i) => `${x0 + (i / 80) * 620} ${f(i / 80)}`).join(" L");
  const n1 = Math.round(ease(t, a + 0.3, a + 4.2) * 80), n2 = Math.round(ease(t, b + 0.3, b + 3.6) * 80);
  return (
    <>
      <Sc z={[1, 1.03]}>
        <Ink d="M960 230 V830" p={ease(t, 0.2, 0.7)} width={8} />
        <Fade at={0.3}><Tx x={545} y={300} text="la tristesse" size={88} /></Fade><Fade at={0.7}><Tx x={1375} y={300} text="la dépression" size={88} color={ACCENT} /></Fade>
        <Fade at={a}><Tx x={545} y={368} text="une émotion" size={56} color="#6f6a60" /></Fade><Fade at={b}><Tx x={1375} y={368} text="une maladie" size={56} color="#6f6a60" /></Fade>
        <Ink d="M235 750 H855" p={ease(t, a, a + 0.5)} width={5} color={GREY} /><Ink d="M1065 750 H1685" p={ease(t, b, b + 0.5)} width={5} color={GREY} />
        {n1 > 1 && <Ink d={`M${pts(n1, wave, 235)}`} width={11} />}
        {n2 > 1 && <Ink d={`M${pts(n2, (u) => 470 + 225 * Math.min(1, u * 3.2) ** 0.7 + Math.sin(u * 40) * 5, 1065)}`} width={11} color={ACCENT} />}
        <Pop at={at(1, "rire")} x={545} y={690} s={0.55}><Visage mouth="smile" brows="relaxed" /></Pop>
        <Pop at={at(2, "jours")} x={1420} y={570} s={0.62}><Visage mouth="flat" brows="worried" /></Pop>
        <Fade at={at(1, "vagues")}><Tx x={545} y={820} text="par vagues" size={60} /></Fade><Fade at={at(2, "toute")}><Tx x={1375} y={820} text="presque tout le temps" size={60} /></Fade>
      </Sc>
      <S at={0.2} f="scribble" v={0.2} /><S at={at(1, "rire")} f="pop" /><S at={at(2, "jours")} f="pop" />
    </>
  );
};
const Semaines = () => {
  const { t, at } = useShot();
  const a = at(0, "semaines") - 0.4, d = at(0, "professionnel") - 0.5;
  return (
    <>
      <Sc z={[1, 1.04]}>
        <G x={ease(t, d - 0.4, d, CX, 760)} y={510} s={1.32}><Jours n={Math.floor(ease(t, a, at(0, "vie"), 0, 14))} /></G>
        <Fade at={at(0, "plusieurs")}><Tx x={ease(t, d - 0.4, d, CX, 760)} y={760} text="plusieurs signes · presque chaque jour" size={60} /></Fade>
        <Pop at={d} x={1480} y={470} s={1.25}><Visage who="doc" mouth="smile" brows="relaxed" /></Pop>
        <Fade at={d + 0.3}><Tx x={1480} y={760} text="on en parle" size={64} color={ACCENT} /></Fade>
      </Sc>
      <Head1 text="le repère : 2 semaines" at={0.3} hi="2 semaines" />
      {[0, 1, 2, 3, 4].map((i) => <S key={i} at={a + 0.4 + i * 0.7} f="tick" v={0.25} />)}<S at={d} f="ding" v={0.25} />
    </>
  );
};
const Six = () => {
  const { t, at } = useShot();
  return (
    <Sc z={[1.08, 1]}>
      <G x={700} y={510} s={1.08}><Jours n={Math.floor(ease(t, 0, 1.8, 14, 42))} rows={6} /></G>
      <Pers x={1420} y={440} s={0.78} slump={1} mouth="flat" brows="worried" />
      <Pop at={at(0, "Ça")} x={1440} y={250}><Bulle text="Ça va passer." size={52} /></Pop>
    </Sc>
  );
};
// 22 irritable
const Irrit = () => {
  const { t, at } = useShot();
  const e = at(0, "explose") - 0.1, s = at(0, "Puis") - 0.05;
  if (t >= s) return <Sc z={[1.03, 1.1]}><Ink d="M400 800 H1520" width={7} /><Ink d="M760 800 V640 H1160 V800" width={9} /><Pers x={CX} y={376} s={0.8} sit slump={1.6} mouth="wavy" brows="worried" eyes="closed" /></Sc>;
  return (
    <>
      <Sc z={[1, 1.06]} shake={t > e && t < e + 0.5 ? 10 : 0}>
        <Pop x={300} y={330} s={0.8}><Page month="mai" /></Pop>
        <Pop at={at(0, "fourchette") - 0.1} x={520} y={600} s={1.3} r={20}><Ink d="M0 150 V-10 M-34 -140 V-60 q0 50 34 50 q34 0 34 -50 V-140 M0 -140 V-60" width={11} /></Pop>
        <Pop at={at(0, "message") - 0.1} x={1440} y={420}><Bulle text="T'as 2 min ?" size={62} tail={1} /></Pop>
        <G x={CX} y={500} s={t > e ? 2.3 : 1.9}><Visage mouth={t > e ? "yawn" : "wavy"} eyes={t > e ? "wide" : "open"} blush={ease(t, at(0, "message"), e)} /><Ink d="M-64 -66 L-16 -46 M16 -46 L64 -66" width={9} /></G>
        {t > e && <Ink d="M650 250 l-70 -60 M1270 250 l70 -60" color={ACCENT} width={13} />}
      </Sc>
      <S at={at(0, "fourchette")} f="ding1" v={0.3} /><S at={at(0, "message")} f="pop2" v={0.3} /><S at={e} f="thump" v={0.45} />
    </>
  );
};
// 23 le masque
const Masque1 = () => {
  const { t, at } = useShot();
  const a = at(0, "solution") - 0.5, b = at(0, "sourit") - 0.35;
  const u = ease(t, a, b);
  return (
    <>
      <Sc z={[1, 1.08]}>
        <Ink d="M1330 810 V260 M1250 810 h160 M1330 300 q-60 -10 -60 -60 M1330 300 q60 -10 60 -60" width={11} />
        <G x={860} y={520} s={2}><Visage mouth="flat" brows="worried" eyes="open" look={[8 * (1 - u), 0]} /></G>
        <G x={1270 + (860 - 1270) * u} y={330 + (536 - 330) * u - Math.sin(u * Math.PI) * 90} s={0.8 + 1.2 * u} r={(1 - u) * 12}><Masque /></G>
      </Sc>
      <Head1 text="alors, il sourit" at={b} hi="sourit" />
      <S at={a} f="swish" v={0.3} /><S at={b} f="pop2" />
    </>
  );
};
// 24-25 « Super, et toi ? »
const Super = () => {
  const { t, at } = useShot();
  const k = [0, at(0, "midi") - 0.5, at(0, "machine") - 0.3];
  const i = t >= k[2] ? 2 : t >= k[1] ? 1 : 0;
  const lbl = ["le matin", "à midi", "à la machine à café"][i];
  const lt = t - k[i];
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Ink d="M200 810 H1720" width={7} />
        <Pers who={(["papa", "tante", "sam"] as const)[i]} x={600} y={430} s={0.79} mouth="smile" />
        <Pers x={1240} y={430} s={0.79} flip arms={i === 2 ? "front" : "down"} />
        <G x={1240} y={437} s={0.79}><Masque /></G>
        {i === 0 && <Ink d="M860 810 V560 h200 V810 M890 600 h140" width={8} />}
        {i === 1 && <><Ink d="M780 640 H1080 M820 640 V810 M1040 640 V810 M880 636 q50 -50 100 0" width={9} /></>}
        {i === 2 && <><Ink d="M810 810 V430 h220 V810 M850 480 h140 v90 h-140 z" width={9} fill={PAPER} /><G x={920} y={700} s={0.7}><Cup /></G></>}
        {lt > 0.05 && <G x={690} y={230}><Bulle text="Ça va ?" size={62} /></G>}
        {(i > 0 || t > at(0, "Super")) && <G x={1220} y={230}><Bulle text="Super, et toi ?" size={62} tail={1} /></G>}
      </Sc>
      <Fade at={0.1}><G><svg width={1920} height={1080}><Tx x={CX} y={120} text={lbl} size={84} color={ACCENT} /></svg></G></Fade>
      {[0, 1, 2].map((j) => <S key={j} at={k[j]} f="pop" v={0.3} />)}<S at={at(1)} f="drain" v={0.3} />
    </>
  );
};
const Soir = () => {
  const { t, at } = useShot();
  const c = at(0, "visage") - 0.1;
  const u = ease(t, c + 0.5, c + 1.2);
  if (t < c) return <><Sc z={[1, 1.06]}><Ink d="M200 820 H1720" width={7} /><G x={CX} y={820} s={1.1}><Porte open={1 - ease(t, 0.2, 0.9)} /></G><Pers x={1290} y={440} s={0.79} mouth="flat" /><G x={1290} y={447} s={0.79}><Masque /></G></Sc><S at={0.8} f="thump" v={0.35} /></>;
  return (
    <Sc z={[1, 1.1]} cy={500}>
      <G x={CX} y={500} s={2.9}><Visage mouth="flat" eyes={u > 0.9 && t > c + 2 ? "closed" : "open"} brows="worried" look={[0, 6]} /></G><Ink d="M960 790 V1100" width={16} />
      <G x={CX} y={526 + u * 620} s={2.9} r={u * 14}><Masque /></G>
      <Dim o={0.35 * u} x={CX} y={500} r={1000} />
    </Sc>
  );
};
// 27-28 l'appel de sa sœur
export const Appel = () => {
  const { t, at } = useShot();
  const e = at(1), n = at(1, "ouvre");
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Pop x={CX} y={300} s={0.75} until={at(0, "Alors")}><Page month="juin" /></Pop>
        <Fil x1={560} x2={1370} y={590} t={t} />
        <G x={440} y={520} s={1.5}><Visage who="soeur" mouth="smile" brows="relaxed" look={[8, 0]} /></G>
        <G x={1490} y={520} s={1.5}><Visage mouth={t > n && t < n + 0.9 ? "o" : "wavy"} brows="worried" look={[-8, 0]} /></G>
        <Pop at={at(0, "Alors")} until={e + 0.4} x={720} y={190}><Bulle text="Alors, quoi de neuf ?" size={62} /></Pop>
        <Pop at={e + 0.2} x={1180} y={290} s={0.62}><Ink d="M-300 -190 h600 q30 0 30 30 v310 q0 30 -30 30 h-120 l60 70 l-150 -70 h-390 q-30 0 -30 -30 v-310 q0 -30 30 -30 z" width={11} fill={PAPER} /><Tangle /></Pop>
      </Sc>
      <S at={0} f="vibreur" v={0.25} /><S at={at(0, "Alors")} f="pop" /><S at={e + 0.2} f="scribble" v={0.25} />
    </>
  );
};
const Phrase = () => {
  const { t, at } = useShot();
  const a = at(0, "Rien") - 0.1, c = at(1, "basculé") - 0.15;
  const u = ease(t, c, c + 0.25);
  return (
    <>
      <Sc z={[1, 1.08]} shake={t > c && t < c + 0.3 ? 8 : 0}>
        <G x={CX - u * 14} y={480} r={-u * 1.2}><Bulle text={" "} w={1230} size={150} tail={1} /></G>
        <Typed x={CX} y={532} at={a} cps={17} text="Je suis juste fatigué." size={150} halo={false} color={t > c ? ACCENT : INK} />
        <Ink d="M1010 372 l-34 62 l46 44 l-52 60 l40 50" p={u} color={INK} width={12} />
      </Sc>
      <S at={a} f="type" v={0.3} /><S at={a + 0.4} f="scribble" v={0.3} /><S at={c} f="brick" v={0.4} />
    </>
  );
};
const shots: Shot[] = [
  { n: 2, C: Vie }, { n: 2, C: Reveille, i: "ink" }, { n: 2, C: Neuf }, { n: 2, C: Nuit, i: "ink" }, { n: 3, C: Avril, i: "page" }, { C: Repose },
  { n: 4, C: Signes, i: "page" }, { C: Attend }, { n: 3, C: Diff, i: "page" }, { C: Semaines }, { C: Six }, { C: Irrit, i: "page" }, { C: Masque1, i: "ink" },
  { n: 2, C: Super }, { C: Soir }, { n: 2, C: Appel, i: "page" }, { n: 2, C: Phrase },
];
export const TAIL_1 = 0.7;
export const LongActe1 = () => (
  <Chapter slug="acte1" VO={VO} shots={shots} card={["Acte 1", "« Ça va passer »"]} music="musique-longdep-acte1.mp3" mutes={[[10, 11], [26, 27]]} tail={TAIL_1}
    battery={[[1, "batterie", 92], [2, "fatigué", 80], [4, "neuf", -1], [6, null, 74], [11, "repose", 60], [12, null, -1], [21, null, 45], [24, "Super", 40], [24, "midi", 37], [24, "machine", 34], [25, "coûte", 30], [27, null, 28], [29, null, 26]]}
    keywords={["fatigue", "sommeil", "envie", "plaisir", "tristesse", "maladie", "deux", "semaines", "rien", "sourit", "basculé"]} />
);
export const ACTE1_S = chapterSeconds(VO, true, TAIL_1);
