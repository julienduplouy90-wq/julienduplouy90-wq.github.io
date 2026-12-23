import React from "react";
import { ACCENT, circle, GREY, INK, Ink, PAPER } from "../film2/kit2";
import { G } from "../film2/cast";
import { Neuron } from "../short/depkit";
import VO from "../data/longdep-acte2.vo.json";
import { ChambreNoire, VisageNuit } from "./Accroche";
import { BatteryIcon, Chapter, chapterSeconds, CX, Dim, ease, Fade, Head1, Pop, S, Sc, Shot, Tx, useShot } from "./engine";
import { Ampoule, Bulle, Carte3114, Cerveau, Croix, Fil, Fleche, Guitare, Horloge, Inter, Ombre, Page, Papier, Pers, Porte, Tel, Visage } from "./props";

const PorteFerme = () => {
  const { t, at } = useShot();
  const a = at(0, "problème"), f = at(0, "ferme");
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Fade until={a - 0.1}><Tx x={CX} y={540} text="« Je suis juste fatigué. »" size={150} /><Ink d="M985 400 l-34 62 l46 44 l-52 60 l40 50" width={12} color={ACCENT} /></Fade>
        {t > a - 0.1 && <Fade at={a - 0.1}><Ink d="M300 820 H1620" width={7} />
          <G x={CX} y={820} s={1.12}><Porte open={1 - ease(t, f - 0.35, f + 0.15)} /></G>
          <Pers x={560} y={440} s={0.79} mouth="flat" brows="worried" look={[8, 0]} /><Pers who="soeur" x={1370} y={440} s={0.79} mouth="o" brows="worried" look={[-8, 0]} />
          <Fade at={a + 0.4} until={f}><Tx x={CX} y={175} text="« juste fatigué »" size={76} color={ACCENT} /></Fade></Fade>}
      </Sc>
      <S at={0.1} f="brick" v={0.3} /><S at={f + 0.1} f="thump" v={0.5} />
    </>
  );
};
const Raccroche = () => {
  const { t, at } = useShot();
  const c = at(0, "Plume") - 0.2;
  return (
    <>
      <Sc z={[1, 1.06]}>
        <G x={480} y={500} s={1.6}><Visage who="soeur" mouth="smile" brows="relaxed" /></G>
        <G x={1440} y={500} s={1.6}><Visage mouth="flat" brows="worried" eyes={t > c + 0.6 ? "closed" : "open"} /></G>
        {t < 0.9 ? <Fil x1={620} x2={1300} y={580} t={t} /> : <><Ink d={`M620 580 Q760 ${640 + ease(t, 0.9, 1.3) * 120} 800 ${620 + ease(t, 0.9, 1.3) * 160}`} width={7} /><Ink d={`M1300 580 Q1160 ${640 + ease(t, 0.9, 1.3) * 120} 1120 ${620 + ease(t, 0.9, 1.3) * 160}`} width={7} /></>}
        <Pop at={c + 0.3} x={1330} y={230}><Bulle text="juste fatigué…" size={60} tail={1} /></Pop>
      </Sc>
      <S at={0.9} f="click" v={0.4} />
    </>
  );
};
export const Brume = ({ p = 1, s = 0 }: { p?: number; s?: number }) => <g>{[-120, -74, -28, 18, 64, 110].map((y, k) => { const w = 250 - Math.abs(y) * 0.6, x0 = -w / 2 + Math.sin(k * 2 + s) * 34; return <Ink key={y} d={`M${x0} ${y} ${new Array(5).fill(0).map((_, i) => `q${w / 10} ${i % 2 ? 26 : -26} ${w / 5} 0`).join(" ")}`} p={Math.max(0, Math.min(1, p * 2 - k * 0.18))} width={13} color="#8d877b" opacity={0.72} />; })}</g>;
const Brouillard = () => {
  const { t } = useShot();
  return <><Sc z={[1, 1.08]}><Pop x={400} y={400}><Page month="juillet" /></Pop><Ink d="M700 820 H1560" width={7} /><Pers x={1130} y={440} s={0.79} mouth="flat" brows="worried" slump={0.6} /><G x={1140} y={400} s={0.95}><Brume p={ease(t, 0.3, 2)} /></G></Sc><S at={0.3} f="scribble" v={0.25} /></>;
};
const Mail = () => {
  const { t, at } = useShot();
  const s = at(0, "supermarché") - 0.3;
  const n = 1 + Math.min(2, Math.floor(ease(t, 0.3, s - 0.5) * 3));
  if (t < s) return (
    <><Sc z={[1, 1.06]}><G x={800} y={500} s={1.7}><Papier lines={5} /></G>
      <Ink d={`M620 ${325 + ((t * 1.1) % 1) * 350} H980`} width={14} color={ACCENT} opacity={0.5} />
      <Pop x={1330} y={540}><Tx x={0} y={0} text={`× ${n}`} size={230} color={ACCENT} /></Pop></Sc>
      {[0.3, 1, 1.7].map((a) => <S key={a} at={a} f="page" v={0.22} />)}</>
  );
  return (
    <>
      <Sc z={[1, 1.08]} cy={260}>
        {[0, 1, 2].map((r) => <g key={r}><Ink d={`M150 ${270 + r * 170} H1770`} width={8} />
          {new Array(14).fill(0).map((_, i) => { const x = 180 + i * 114, y = 270 + r * 170; return <g key={i}>{(i + r) % 3 === 0 ? <Ink d={`M${x} ${y} v-120 h70 v120 M${x + 18} ${y - 96} v70 M${x + 35} ${y - 96} v70 M${x + 52} ${y - 96} v70`} width={5} fill={PAPER} /> : (i + r) % 3 === 1 ? <Ink d={`M${x} ${y} v-90 h76 v90 M${x + 14} ${y - 45} q12 -24 24 0 t24 0`} width={5} fill={PAPER} /> : <Ink d={`M${x + 6} ${y} q-10 -60 14 -110 h34 q24 50 14 110 z M${x + 26} ${y - 60} a10 10 0 1 0 0.1 0`} width={5} fill={PAPER} />}</g>; })}</g>)}
        <Ink d="M100 860 H1820" width={7} />
        <Pers x={CX} y={668} s={0.4} mouth="wavy" eyes="wide" look={[0, -10]} />
        <Pop at={at(0, "dix") - 0.1} x={1420} y={745} s={0.62}><Horloge h={5} m={(t - s) * 12} /></Pop>
      </Sc>
      <S at={s} f="swish" v={0.25} /><S at={at(0, "dix")} f="tick" v={0.3} />
    </>
  );
};
const Bete = () => {
  const { t, at } = useShot();
  const f = at(0, "faux") - 0.1;
  const L: [string, number, string, React.ReactNode][] = [
    ["concentration", 480, "concentration", <Ink key="a" d={`${circle(0, 0, 100)} ${circle(0, 0, 60)} ${circle(0, 0, 20)}`} width={9} />],
    ["mémoire", 960, "mémoire", <Ink key="b" d="M-110 -100 h220 v200 h-220 z M-110 0 h220 M-24 -52 h48 M-24 48 h48" width={9} fill={PAPER} />],
    ["décisions", 1440, "décisions", <Ink key="c" d="M0 110 V-110 M0 -96 h100 l28 28 l-28 28 h-100 M0 -20 h-100 l-28 28 l28 28 h100" width={9} />]];
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Fade until={at(0, "concentration") - 0.3}>
          <Pers x={620} y={400} s={0.85} mouth="wavy" brows="worried" slump={1} /><Pop at={0.4} x={1180} y={450}><Bulle text="Je deviens bête." size={100} /></Pop>
          <G x={1180} y={450}><Croix p={ease(t, f, f + 0.3)} w={720} h={90} /></G>
        </Fade>
        {L.map(([w, x, l, I]) => <Pop key={w} at={at(0, w) - 0.15} x={x} y={470} s={1.3}>{I}<G s={0.62}><Brume p={ease(t, at(0, w) + 0.3, at(0, w) + 1.1)} s={x} /></G><Tx x={0} y={190} text={l} size={62} /></Pop>)}
      </Sc>
      <S at={f} f="scribble" v={0.35} />{L.map(([w]) => <S key={w} at={at(0, w)} f="pop" v={0.3} />)}
    </>
  );
};
export const Voiture = () => {
  const { t, at } = useShot();
  const x = 1050 + ease(t, 0.8, 4, 0, 420);
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Pop x={1500} y={260} s={0.8}><Page month="août" /></Pop>
        <Ink d="M120 810 H1800" width={7} />
        <G x={x} y={690} s={1.2 - ease(t, 0.8, 4) * 0.25}><Ink d={`M-210 60 v-70 q4 -26 60 -30 l54 -76 h150 l60 76 q84 6 84 40 v60 z M-84 -44 h230 M34 -112 v66`} width={9} fill={PAPER} /><Ink d={`${circle(-110, 66, 38)} ${circle(116, 66, 38)}`} width={9} fill={PAPER} /><G x={-40} y={-80} s={0.3}><Visage who="sam" mouth="smile" /></G><G x={84} y={-80} s={0.3}><Visage who="soeur" mouth="smile" /></G><Ink d="M-110 -136 q130 -44 270 0 q-140 26 -270 0 z" width={7} fill={PAPER} /></G>
        <Pers x={520} y={430} s={0.79} mouth="flat" brows="worried" look={[8, 0]} />
        <Pop at={at(0, "Pas") - 0.1} x={660} y={220}><Bulle text="Pas cette fois." size={76} /></Pop>
      </Sc>
      <S at={0.8} f="whoosh" v={0.2} /><S at={at(0, "Pas")} f="pop" />
    </>
  );
};
export const WeekEnds = () => {
  const { t, at } = useShot();
  const p = at(0, "piège") - 0.3;
  const n = Math.floor(ease(t, 0.3, 2.4) * 10.99), u = ease(t, p, p + 0.7);
  return (
    <>
      <Sc z={[1, 1.06]}>
        <g transform="translate(610 260)">{new Array(35).fill(0).map((_, i) => { const c = i % 7, r = Math.floor(i / 7), we = c > 4, k = r * 2 + (c - 5); return <g key={i} transform={`translate(${c * 100} ${r * 100})`}><rect x={4} y={4} width={92} height={92} rx={8} fill={we ? "#EADFCB" : PAPER} stroke={INK} strokeWidth={5} />{we && k < n && <><Tx x={50} y={48} text="pas cette" size={22} color={ACCENT} halo={false} /><Tx x={50} y={78} text="fois" size={22} color={ACCENT} halo={false} /></>}</g>; })}</g>
        <Tx x={1210} y={222} text="samedi, dimanche" size={44} />
        {u > 0 && new Array(9).fill(0).map((_, i) => <Ink key={i} d={`M${600 + i * 90} 250 V778`} p={Math.max(0, Math.min(1, u * 1.6 - i * 0.07))} width={14} />)}
      </Sc>
      {[0.4, 0.9, 1.4, 1.9].map((a) => <S key={a} at={a} f="stamp" v={0.14} />)}<S at={p + 0.3} f="thump" v={0.45} />
    </>
  );
};
// Le cercle vicieux, réutilisé à l'acte 3 (il s'ouvre)
export const Cercle = ({ p, ouvert = 0 }: { p: [number, number, number]; ouvert?: number }) => {
  const N: [number, number, string][] = [[960, 260, "moins de monde"], [1390, 700, "moins de bons moments"], [530, 700, "moins d'énergie"]];
  return (
    <g>
      <Fleche x1={1130} y1={300} x2={1400} y2={620} p={p[0]} bend={-0.22} color={ACCENT} width={12} />
      <Fleche x1={1130} y1={740} x2={780} y2={740} p={p[1]} bend={-0.16} color={ACCENT} width={12} />
      {ouvert < 1 && <Fleche x1={520} y1={620} x2={790} y2={300} p={p[2] * (1 - ouvert)} bend={-0.22} color={ACCENT} width={12} />}
      {ouvert > 0 && <Fleche x1={520} y1={620} x2={300} y2={330} p={ouvert} bend={-0.1} width={12} />}
      {N.map(([x, y, l], i) => <Tx key={i} x={x} y={y} text={l} size={66} />)}
    </g>
  );
};
export const Cycle = () => {
  const { t, at } = useShot();
  const a = at(0, "vit") - 0.1, b = at(0, "il", 3), c = at(0, "Et");
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Cercle p={[ease(t, a, a + 0.8), ease(t, b, b + 0.8), ease(t, c + 1.2, c + 2)]} />
        <G x={CX} y={520} s={1.15 - ease(t, 0, 9) * 0.35}><Visage mouth={t > c ? "wavy" : "flat"} brows="worried" /></G>
      </Sc>
      <S at={a} f="swish" v={0.3} /><S at={b} f="swish" v={0.3} /><S at={c + 1.2} f="swish" v={0.3} />
    </>
  );
};
export const Couette = () => {
  const { t, at } = useShot();
  const r = at(0, "réalité") - 0.1;
  return (
    <Sc z={[1, 1.07]}>
      <Ink d="M160 810 H1760 M260 810 V690 H1160 V810 M260 740 V540" width={9} />
      <Ink d="M300 690 q-10 -62 50 -62 h150 q46 0 46 62" width={8} fill={PAPER} />
      <G x={440} y={585} s={0.95} r={-38}><Visage eyes="closed" mouth="flat" brows="worried" /></G>
      <Ink d="M530 690 q10 -120 190 -104 h260 q130 0 150 104 z" width={9} fill="#EADFCB" />
      <Pop at={r} x={1480} y={420} s={1.55}><BatteryIcon v={12} /></Pop>
      <Fade at={r + 0.3}><Ink d={`M1330 420 h-40 q-50 0 -50 60 v130 M1214 610 h52 v46 h-52 z M1226 656 v26 M1254 656 v26`} width={9} /><Ink d="M1330 730 h120 v80 h-120 z M1366 770 a5 5 0 1 0 0.1 0 M1410 770 a5 5 0 1 0 0.1 0" width={8} fill={PAPER} /></Fade>
      {t > r + 1 && <Fade at={r + 1}><Tx x={1500} y={690} text="débranchée" size={60} color={ACCENT} /></Fade>}
    </Sc>
  );
};
const Table = () => {
  const { t, at } = useShot();
  const w: [string, number, number, string, number][] = [["Secoue", 470, 250, "Secoue-toi !", -5], ["Y", 960, 190, "Y a pire, tu sais.", 2], ["T'as", 1440, 250, "T'as tout pour être heureux.", 5]];
  const m = at(0, "J'ai") - 0.1;
  const s0 = at(1) + 0.75;
  const times = [s0, at(1, "pire") - 0.35, at(1, "tout") - 0.4];
  const last = Math.max(...times);
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Fade until={m + 0.2}><Pop x={300} y={230} s={0.75}><Page month="sept." /></Pop></Fade>
        <Pers who="papa" x={470} y={450} s={0.72} mouth={t > times[0] && t < times[1] ? "o" : "flat"} /><Pers who="mamie" x={730} y={465} s={0.7} mouth="smile" />
        <Pers x={CX} y={470 + ease(t, times[0], last + 0.4) * 60} s={0.72 - ease(t, times[0], last + 0.4) * 0.12} mouth={t < m ? "flat" : t < times[0] ? "o" : "wavy"} brows="worried" />
        <Pers who="soeur" x={1190} y={465} s={0.7} mouth="flat" look={[-8, 0]} /><Pers who="tante" x={1450} y={450} s={0.72} mouth={t > last ? "o" : "smile"} />
        <Ink d="M260 660 H1660 V730 H260 z M330 730 V830 M1590 730 V830" width={9} fill={PAPER} />
        {[430, 700, 960, 1220, 1490].map((x) => <Ink key={x} d={`M${x - 54} 640 q54 26 108 0 M${x - 54} 640 h108`} width={6} fill={PAPER} />)}
        <Pop at={m} until={times[1]} x={CX + 30} y={300}><Bulle text="J'ai pas trop le moral." size={48} /></Pop>
        {w.map(([k, x, y, l, r], i) => <Pop key={k} at={times[i]} x={x} y={y} r={r}><Bulle text={l} size={i === 2 ? 52 : 72} tail={i === 0 ? -1 : 1} /></Pop>)}
      </Sc>
      <S at={m} f="pop2" v={0.25} />{times.map((a, i) => <S key={i} at={a} f="thump" v={0.4} />)}
    </>
  );
};
const Faute = () => {
  const { t, at } = useShot();
  const e = at(0, "entend") - 0.2, c = at(0, "C'est") - 0.1;
  if (t > c + 1.9) return <Sc z={[1, 1.08]} cy={500}><G x={CX} y={500} s={2.9}><Visage mouth="flat" brows="worried" eyes={t > c + 2.6 ? "closed" : "open"} look={[0, 10]} /></G><Ink d="M960 790 V1100" width={16} /></Sc>;
  const u = ease(t, e, c);
  return (
    <Sc z={[1, 1.06]}>
      <Fade until={e - 0.2}>{(["papa", "mamie", "soeur", "tante"] as const).map((w, i) => <G key={w} x={420 + i * 360} y={500} s={1.15}><Visage who={w} mouth="smile" brows="relaxed" /></G>)}</Fade>
      {t > e - 0.2 && t < c && [["Secoue-toi !", 480, 250], ["Y a pire, tu sais.", 960, 220], ["T'as tout pour être heureux.", 1420, 260]].map(([l, x, y], i) => <G key={i} x={(x as number) + (CX - (x as number)) * u} y={(y as number) + (400 - (y as number)) * u} s={1 - u * 0.5} o={1 - u * 0.4}><Bulle text={l as string} size={58} tail={0} /></G>)}
      {t > e - 0.2 && <G x={CX} y={700} s={1}><Visage mouth="wavy" brows="worried" look={[0, -12]} /></G>}
      <Pop at={c} x={CX} y={380}><Bulle text="C'est ta faute." size={170} color={ACCENT} tail={0} /></Pop>
    </Sc>
  );
};
const DansTete = () => {
  const { t, dur } = useShot();
  const z = ease(t, 0, dur);
  return <><Sc z={[1, 1]}><G x={CX} y={520 + z * 130} s={2.2 + z * 3.4}><Visage eyes="closed" mouth="flat" brows="worried" look={[0, 10]} /><path d="M-93 18 A94 94 0 0 1 93 18 z" fill={PAPER} opacity={ease(t, dur - 2.2, dur - 1.5)} /></G><G x={CX} y={430} s={1.1 + z * 0.7} o={ease(t, dur - 2, dur - 1)}><Cerveau /></G></Sc><S at={0.5} f="riser" v={0.12} /></>;
};
const Alarme = () => {
  const { t, at } = useShot();
  const a = at(0, "alarme") - 0.3, on = t > a, d = at(0, "sans") - 0.2;
  const g = 0.55 + 0.25 * Math.sin(t * 5);
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Pop x={ease(t, a - 0.4, a, CX, 430)} y={470} s={1.3}><Horloge h={8 + t * 5} m={t * 300} r={120} /></Pop><Fade at={0.3}><Tx x={ease(t, a - 0.4, a, CX, 430)} y={720} text="des mois de stress" size={62} /></Fade>
        <Pop at={a} x={1000} y={520} s={1.4}>{on && <circle cy={-40} r={190} fill={ACCENT} opacity={g * 0.22} />}<Ink d="M-80 60 V-40 a80 80 0 0 1 160 0 V60 z M-120 60 h240 v44 h-240 z" width={10} fill={on ? ACCENT : PAPER} /></Pop>
        <Fade at={at(0, "dérègle")}><Tx x={1000} y={790} text="reste allumée" size={66} color={ACCENT} /></Fade>
        <Fade at={d}><Ink d="M1370 330 h260 v330 h-260 z" width={8} /><Tx x={1500} y={520} text="rien" size={90} color="#6f6a60" /><Tx x={1500} y={760} text="aucun danger" size={62} /></Fade>
      </Sc>
      <S at={a} f="ding1" v={0.3} /><S at={a + 0.7} f="ding1" v={0.2} /><S at={a + 1.4} f="ding1" v={0.14} />
    </>
  );
};
const Neurones = () => {
  const { t, at } = useShot();
  const n = at(0, "neurones") - 0.3, m = at(0, "moins") - 0.2;
  const P: [number, number, number][] = [[1130, 380, 1.9], [1490, 460, 1.5], [1250, 680, 1.6]];
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Pop x={560} y={480} s={1.75}><Cerveau /></Pop><Ink d={`M560 560 m-90 0 a90 44 0 1 1 180 0 a90 44 0 1 1 -180 0`} p={ease(t, 0.4, 0.9)} color={ACCENT} width={11} />
        <Fade at={0.6}><Tx x={560} y={790} text="hippocampe" size={72} color={ACCENT} /></Fade>
        {P.map(([x, y, s], i) => <Pop key={i} at={n + i * 0.2} x={x} y={y} s={s}><g opacity={1 - 0.65 * ease(t, m + i * 0.25, m + 1 + i * 0.25)}><Neuron /></g></Pop>)}
        <Ink d="M1200 400 L1430 445 M1160 440 L1230 620 M1455 510 L1310 650" p={ease(t, n + 0.4, n + 0.9) * (1 - 0.72 * ease(t, m, m + 1.2))} width={7} color={GREY} />
      </Sc>
      <S at={0.4} f="scribble" v={0.2} /><S at={n} f="pop" v={0.25} />
    </>
  );
};
const Lampe = () => {
  const { t, at } = useShot();
  const a = at(0, "interrupteur") - 0.1, l = at(0, "lampe") - 0.1;
  const on = t > l ? 0.1 + 0.03 * Math.sin(t * 9) : 0;
  return (
    <>
      <Sc z={[1, 1.07]}>
        <Pop x={480} y={510} s={1.35}><Inter on={t > a} /></Pop>
        <Ink d="M600 510 C760 510 760 640 900 640 H960 V600" width={8} p={ease(t, 0.3, 0.9)} />
        <Ink d="M960 120 V220" width={7} /><G x={960} y={460} s={1.35}><Ampoule on={on} /></G>
        <G x={1460} y={560} s={1} r={8} o={0.32}><Guitare dust={1} /></G>
        <Fade at={at(0, "envie")} until={a}><Tx x={480} y={760} text="l'envie" size={80} color={ACCENT} /></Fade>
        <Fade at={l + 0.5}><Tx x={960} y={800} text="à peine" size={80} color={ACCENT} /></Fade>
      </Sc>
      <S at={a} f="click" v={0.5} />
    </>
  );
};
const Fils = () => {
  const { t, at } = useShot();
  const L: [string, number, string, string][] = [["gènes", 300, "les gènes", INK], ["stress", 500, "le stress", ACCENT], ["histoire", 700, "l'histoire de chacun", "#8a7f6c"]];
  const ts = [at(0, "gènes") - 0.1, at(0, "stress") - 0.1, at(0, "l'histoire") - 0.1], m = at(0, "mélange") - 0.5;
  return (
    <>
      <Sc z={[1, 1.04]}>
        {L.map(([k, y, l, c], i) => { const d = `M760 ${y - 20} C1000 ${y - 20} 1000 500 1160 ${470 + i * 30} S1340 ${[640, 340, 560][i]} 1440 ${[420, 600, 380][i]} S1560 ${[330, 480, 640][i]} 1620 500 S1500 ${[660, 330, 440][i]} 1330 ${[380, 560, 620][i]}`; return <g key={k}><Fade at={ts[i]}><Tx x={700} y={y} text={l} size={72} anchor="end" color={c} /></Fade><Ink d={d} p={ease(t, ts[i] + 0.2, ts[i] + 0.8) * 0.28 + ease(t, m, m + 1.3) * 0.72} color={c} width={9} /></g>; })}
      </Sc>
      <Head1 text="jamais une seule cause" at={0.2} hi="jamais" />
      {ts.map((a) => <S key={a} at={a} f="pop" v={0.25} />)}<S at={m} f="scribble" v={0.25} />
    </>
  );
};
const Deux = () => {
  const { t, at } = useShot();
  const s = at(0, "secouer") - 0.2, d = at(0, "deux") - 0.2, e = at(0, "faire") - 0.2;
  const shake = (t > e && t < e + 1.3) || (t > s && t < s + 0.6) ? Math.sin(t * 38) * 9 : 0;
  return (
    <>
      <Sc z={[1, 1.07]}>
        <Pop at={0.1} x={CX + shake} y={545} s={0.74} r={shake * 0.5}>
          <rect x={-190} y={-350} width={380} height={700} rx={46} fill={PAPER} stroke={INK} strokeWidth={12} /><Ink d="M-46 -318 h92" width={9} />
          <G y={-20} s={1.35}><BatteryIcon v={2} label={false} /></G>{t > d && <Tx x={0} y={170} text="2 %" size={130} color={ACCENT} halo={false} />}
        </Pop>
        {(t > s) && <Ink d="M700 450 q-40 60 0 120 M650 420 q-60 90 0 180 M1220 450 q40 60 0 120 M1270 420 q60 90 0 180" width={9} color={GREY} />}
      </Sc>
      {t < s + 0.4 && <Head1 text="pas un manque de volonté" at={0.4} hi="pas" />}
      {t > e && <Head1 text="« fais un effort ! »" at={e} />}
      <S at={s} f="vibreur" v={0.25} /><S at={e} f="vibreur" v={0.25} />
    </>
  );
};
const Voix = () => {
  const { t, at } = useShot();
  const n = at(0, "Tu") - 0.1, d = at(0, "déranges") - 0.4, m = at(1) - 0.05, x = at(1, "Mais") - 0.1;
  const talk = (a: number, b: number) => t > a && t < b && Math.floor(t * 7) % 2 === 0;
  const both = t > x;
  return (
    <>
      <Sc z={[1, 1.1]}>
        <Fade until={n}><Pop x={330} y={280} s={0.8}><Page month="octobre" /></Pop></Fade>
        <Ink d="M260 830 H1660" width={7} />
        <G x={both ? 760 : 1110} y={390} s={0.93}><Ombre o={ease(t, 0.8, 1.8) * 0.6} mouth={talk(n, m) || (both && talk(x, 99)) ? "o" : "flat"} /></G>
        <Pers x={both ? 1160 : 910} y={420} s={0.84} slump={0.8} brows="worried" mouth={both && talk(x, 99) ? "o" : "flat"} look={[8, 4]} />
        <Pop at={n} until={m} x={1480} y={260}><Bulle text="Tu es nul." size={84} color="#55535c" /></Pop>
        <Pop at={d} until={m} x={1510} y={470}><Bulle text={"Tu déranges\ntout le monde."} size={68} color="#55535c" /></Pop>
      </Sc>
      {t > m && <Head1 text={t > x ? "elle a la même voix que nous" : "cette voix ment"} at={t > x ? x : m} hi={t > x ? "la même voix" : "ment"} />}
      <S at={n} f="whisper" v={0.3} /><S at={d} f="whisper" v={0.25} />
    </>
  );
};
export const Carte = () => { return <Sc z={[1, 1.03]}><Pop at={0.5} x={CX} y={480} damping={20} s={1.15}><Carte3114 /></Pop></Sc>; };
const Novembre = () => <ChambreNoire z={[1, 1.07]} mois="novembre" />;
const Retourne = () => {
  const { t, at } = useShot();
  const m = at(0, "Ça") - 0.1, r = at(1, "retourne") - 0.1, f = at(1, "ferme") - 0.2;
  const vib = t < 0.9 ? Math.sin(t * 90) * 7 * (1 - t / 0.9) : 0, u = ease(t, r, r + 0.6);
  if (t > f) return <><VisageNuit eyes={t > f + 0.4 ? "closed" : "open"} look={[0, 6]} /><svg width={1920} height={1080} style={{ position: "absolute" }}><Dim o={0.55 * ease(t, f + 0.8, f + 2)} /></svg></>;
  return (
    <>
      <Sc z={[1.02, 1.1]}>
        <Dim o={0.62} x={CX} y={500} r={900} />
        <g transform={`translate(${CX + vib} 470) rotate(-4) scale(${0.84 * Math.abs(Math.cos(u * Math.PI)) + 0.02} 0.84)`}>{u < 0.5 ? <Tel msgs={[{ txt: "Ça va ?", o: ease(t, m, m + 0.2) }]} /> : <><rect x={-235} y={-360} width={470} height={720} rx={46} fill="#cfc6b6" stroke={INK} strokeWidth={11} /><Ink d={`${circle(130, -260, 36)}`} width={9} /></>}</g>
      </Sc>
      <S at={0} f="vibreur" v={0.4} /><S at={m} f="pop" /><S at={r + 0.3} f="thump" v={0.4} />
    </>
  );
};
const Rai = () => {
  const { t } = useShot();
  return <><Sc z={[1, 1.14]} cy={760}><Ink d="M160 800 H1760" width={7} /><G x={CX} y={800} s={1.15}><Porte /></G><Dim o={0.62} /><rect x={815} y={792} width={290} height={9} fill="#F2C14E" opacity={ease(t, 0.3, 1.2)} /><path d="M815 801 h290 l170 110 h-630 z" fill="#F2C14E" opacity={0.35 * ease(t, 0.5, 1.6)} /></Sc></>;
};
const shots: Shot[] = [
  { C: PorteFerme }, { C: Raccroche }, { C: Brouillard, i: "page" }, { C: Mail }, { C: Bete }, { C: Voiture, i: "page" }, { C: WeekEnds }, { C: Cycle, i: "ink" }, { C: Couette },
  { n: 2, C: Table, i: "page" }, { C: Faute }, { C: DansTete, i: "fade" }, { C: Alarme, i: "ink" }, { C: Neurones }, { C: Lampe }, { C: Fils, i: "page" }, { C: Deux }, { n: 2, C: Voix, i: "page" },
  { C: Carte, i: "fade" }, { C: Novembre, i: "fade" }, { n: 2, C: Retourne, i: "cut" }, { C: Rai, i: "fade" }];
export const LongActe2 = () => (
  <Chapter slug="acte2" VO={VO} shots={shots} card={["Acte 2", "« Le fond »"]} music="musique-longdep-acte2.mp3" mutes={[[11, 12]]} tail={0.7}
    battery={[[0, null, -1], [1, "Plume", 25], [3, null, 22], [5, null, 18], [7, null, 14], [8, null, -1], [9, null, 9], [12, null, -1], [18, null, 4], [20, null, -1], [21, null, 1], [24, null, -1]]}
    keywords={["porte", "brouillard", "faux", "piège", "faute", "volonté", "ment", "3114", "silence", "recharge"]} />
);
export const ACTE2_S = chapterSeconds(VO, true, 0.7);
