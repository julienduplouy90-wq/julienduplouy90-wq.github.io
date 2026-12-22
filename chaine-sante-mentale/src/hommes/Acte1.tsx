// Acte 1 · « Il est juste à cran » : colère, fuite, alcool.
import React from "react";
import { Impact } from "../film2/kit2";
import { G, Tangle } from "../film2/cast";
import { Sofa } from "../short/viralkit";
import VO from "../data/hommes-acte1.vo.json";
import { CARD, Chapter, chapterSeconds, CX, Dim, ease, Fade, GaugeIcon, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Horloge, Page, Porte } from "../long/props";
import {
  ACCENT, Bureau, Canette, Cases, CasesHud, ChambreLou, Casque, Couvercle, GRIS, Ink, INK, Livre, PAPER, Perso, Sirene, Telephone, Tumbler, Voiture, Volant, wt,
} from "./kit";

export const Sol = () => <Ink d="M100 800 H1820" width={7} />;
/** Grandes cases au centre avec l'étiquette du signe. */
export const GrandesCases = ({ n, label, prev }: { n: number; label: string; prev: number }) => {
  const { t } = useShot();
  return (
    <>
      <Sc z={[1, 1.05]}>
        <G x={CX - 331} y={430} s={2.4}><Cases n={t > 0.35 ? n : prev} hi={t > 0.35 && t < 0.9 ? n - 1 : -1} /></G>
        <Pop at={0.55} x={CX} y={680} r={-2}><Tx x={0} y={0} text={label} size={120} color={ACCENT} /></Pop>
      </Sc>
      <S at={0.35} f="ding" v={0.45} /><S at={0.55} f="stamp" v={0.3} />
    </>
  );
};

const A0 = () => {
  const { t } = useShot();
  const M = ["novembre", "octobre", "septembre", "août", "juillet", "juin", "mai", "avril", "mars"];
  const k = Math.round(ease(t, 0, 1.4, 0, 8));
  return (
    <>
      <Sc z={[1, 1.05]}>
        <G x={520} y={430} s={1.1} r={k < 8 ? (k % 2 ? 4 : -4) : 0}><Page month={M[k]} w={360} h={320} /></G>
        <Fade at={1.4}><Sol /><Perso who="tom" x={1220} y={330} s={0.8} mouth="smile" brows="relaxed" arms="hip" /><G x={1290} y={560} s={0.6}><Casque /></G></Fade>
      </Sc>
      {[0.2, 0.45, 0.7, 0.95, 1.2].map((a) => <S key={a} at={a} f="page" v={0.18} />)}
    </>
  );
};
const A1 = () => {
  const { at } = useShot();
  const m = at(0, "maison");
  return (
    <Sc z={[1, 1.04]}>
      <Ink d="M960 140 V900" width={6} />
      <Ink d="M120 800 H900" width={6} />
      <Perso who="tom" x={500} y={340} s={0.7} mouth="smile" arms="up" />
      <G x={500} y={270} s={0.55}><Casque /></G>
      {[220, 780].map((x, i) => <Perso key={x} who="collegue" x={x} y={420} s={0.55} flip={i === 1} arms="reach" mouth="smile" />)}
      <Fade at={m - 0.2}>
        <Ink d="M1020 800 H1800" width={6} />
        <Ink d="M1100 800 V640 h560 V800" width={8} fill={PAPER} />
        <Perso who="lou" x={1560} y={540} s={0.42} sit mouth="smile" />
        <Perso who="tom" x={1260} y={430} s={0.6} sit mouth="smile" arms="hold"><G x={150} y={200} s={0.5}><Livre /></G></Perso>
      </Fade>
    </Sc>
  );
};
const A2 = () => {
  const { at } = useShot();
  const o = at(0, "ours");
  return (
    <>
      <Sc z={[1.6, 1.75]} cy={520}>
        <ChambreLou lamp={1}>
          <Perso who="lou" x={900} y={450} s={0.45} sit mouth="smile" brows="relaxed" arms="up" />
          <Perso who="tom" x={1000} y={400} s={0.55} sit mouth="smile" arms="hold" flip />
          <Pop at={o - 0.3} x={950} y={470} s={0.55}><Livre /></Pop>
        </ChambreLou>
      </Sc>
      <S at={o} f="laugh" v={0.2} />
    </>
  );
};
const A3 = () => {
  const { at } = useShot();
  const a = at(0, "chantier"), b = at(0, "pere"), c = at(0, "dort");
  const Poids = ({ txt }: { txt: string }) => <g><Ink d="M-90 -60 h180 l20 120 h-220 z" width={8} fill={GRIS} /><Tx x={0} y={20} text={txt} size={46} color={PAPER} halo={false} /></g>;
  return (
    <>
      <Sc z={[1, 1.08]} cy={500}>
        <Sol />
        <Perso who="tom" x={CX} y={330} s={0.85} mouth="flat" brows="worried" slump={0.3} />
        <Pop at={a} x={CX - 230} y={330}><Poids txt="retard" /></Pop>
        <Pop at={b} x={CX + 230} y={330}><Poids txt="papa" /></Pop>
        <Pop at={c} x={CX} y={150}><Poids txt="nuits" /></Pop>
      </Sc>
      <S at={a} f="brick" v={0.4} /><S at={b} f="brick" v={0.4} /><S at={c} f="brick" v={0.4} />
    </>
  );
};
const A4 = () => {
  const { t, at } = useShot();
  const d = at(0, "dents");
  return (
    <>
      <Sc z={[2.2, 2.35]} cy={390}>
        <Perso who="tom" x={CX} y={400} s={0.9} mouth={t > d ? "wavy" : "flat"} brows="angry" />
        <Fade at={0.5}><G x={CX} y={400} s={0.9}><Couvercle steam={ease(t, 1, 3)} /></G></Fade>
      </Sc>
      <S at={0.5} f="thump" v={0.4} />
    </>
  );
};
const A5 = () => {
  const { t, dur } = useShot();
  return (
    <>
      <Sc z={[1, 1.1]} shake={ease(t, 1, dur, 0, 4)}>
        <G x={CX} y={480} s={2.6}><GaugeIcon v={ease(t, 0.2, dur, 55, 70) + Math.sin(t * 40) * 1.5} /></G>
      </Sc>
      <S at={0.4} f="sifflet" v={0.35} />
    </>
  );
};
const A6 = () => {
  const { t } = useShot();
  const k = 0.5;
  return (
    <>
      <Sc z={[1.2, 1.3]} cy={520} shake={t > k ? 5 : 0}>
        <Sol />
        <Ink d="M200 260 h1520 v300 h-1520 z" width={8} fill="#EEF1F2" />
        <Perso who="tom" x={CX - 120} y={400} s={1} brows={t > k ? "angry" : "worried"} mouth={t > k ? "shout" : "flat"} blush={t > k ? 1 : 0} arms="wheel" />
        <G x={CX + 40} y={780} s={1.3}><Volant /></G>
        <Pop at={k} x={1400} y={300} s={0.8}><Bulle text="Mais avance !" size={64} color={ACCENT} /></Pop>
      </Sc>
      <S at={k - 0.1} f="klaxon" v={0.5} />
    </>
  );
};
const A7 = () => {
  const { t, at } = useShot();
  const b = at(0, "telecommande"), c = at(0, "collegue");
  const Eclair = ({ x, y }: { x: number; y: number }) => <Ink d={`M${x} ${y - 60} l-30 60 h40 l-30 60`} width={9} color={ACCENT} />;
  if (t < b) return (
    <>
      <Sc z={[1.3, 1.4]}><Sol />{[460, 960, 1460].map((x) => <G key={x} x={x} y={680} s={0.45}><Voiture /></G>)}<Eclair x={960} y={330} /></Sc>
      <S at={0.1} f="klaxon" v={0.3} />
    </>
  );
  if (t < c) return (
    <>
      <Sc z={[1.8, 1.9]} cy={480}><G x={CX} y={480} s={1.2} r={-20}><Ink d="M-50 -160 h100 v320 h-100 z" width={9} fill={PAPER} />{[-90, -30, 30].map((y) => <circle key={y} cx={0} cy={y} r={14} fill={INK} />)}</G><Eclair x={1150} y={340} /></Sc>
      <S at={b} f="click" v={0.4} /><S at={b + 0.25} f="click" v={0.4} />
    </>
  );
  return (
    <Sc z={[1.2, 1.3]}>
      <Sol />
      <Perso who="collegue" x={700} y={330} s={0.8} mouth="flat" walk={t * 2} />
      <Perso who="tom" x={1240} y={330} s={0.8} mouth="flat" brows="angry" arms="hip" flip />
      <Eclair x={1240} y={180} />
    </Sc>
  );
};
const A8 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1.1, 1.2]} cy={480}>
      <Perso who="tom" x={CX} y={300} s={0.9} mouth="flat" brows="angry" />
      <G x={CX} y={520} s={0.42 + 0.04 * Math.sin(t * 6)}><Tangle p={ease(t, 0.3, 1.1)} /></G>
    </Sc>
  );
};
const A9 = () => <GrandesCases n={1} prev={0} label="1. la colère" />;
const A10 = () => {
  const { t, at } = useShot();
  const h = at(0, "hommes"), c = at(0, "colere");
  return (
    <Sc z={[1, 1.05]}>
      <Tx x={560} y={200} text="hommes" size={80} />
      <Tx x={1360} y={200} text="femmes" size={80} />
      <Ink d="M960 160 V780" width={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <Perso who="tom" x={380 + (i % 3) * 180} y={300 + Math.floor(i / 3) * 260} s={0.32} mouth="flat" />
          <Perso who="ines" x={1180 + (i % 3) * 180} y={300 + Math.floor(i / 3) * 260} s={0.32} mouth="flat" />
        </g>
      ))}
      {[0, 1, 2, 4, 5].map((i) => <Fade key={i} at={h + 0.2 + i * 0.12}><Ink d={`M${430 + (i % 3) * 180} ${250 + Math.floor(i / 3) * 260} l-20 34 h26 l-20 34`} width={7} color={ACCENT} /></Fade>)}
      {[3].map((i) => <Fade key={i} at={c}><Ink d={`M${1230 + (i % 3) * 180} ${250 + Math.floor(i / 3) * 260} l-20 34 h26 l-20 34`} width={7} color={ACCENT} /></Fade>)}
      {t > 1 && <Tx x={CX} y={860} text="Martin et coll., JAMA Psychiatry, 2013" size={40} color={GRIS} />}
    </Sc>
  );
};
const A11 = () => {
  const { t, dur } = useShot();
  const x = ease(t, 0.3, dur - 0.6, 700, 1200);
  return (
    <Sc z={[1, 1.05]}>
      <Sol />
      <Perso who="tom" x={CX} y={330} s={0.85} mouth="flat" brows="angry" />
      <G x={x} y={380}><Ink d="M-70 0 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0 M50 50 l90 90" width={11} fill="rgba(255,255,255,0.35)" /></G>
      <Pop at={dur - 0.7} x={1280} y={230}><Tx x={0} y={0} text="?" size={140} color={ACCENT} /></Pop>
    </Sc>
  );
};
const A12 = () => {
  const { t, dur } = useShot();
  const h = 20 + Math.floor(ease(t, 0.2, dur - 0.3, 0, 2.99));
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Bureau />
        <Perso who="tom" x={930} y={340} s={0.7} sit mouth="flat" look={[0, 6]} />
        <G x={420} y={300} s={0.9}><Horloge h={h} m={0} r={110} /></G>
        <Tx x={420} y={480} text={`${h} h`} size={70} />
        <Dim o={0.35} x={1000} y={450} r={800} />
      </Sc>
      <S at={0.4} f="tick" v={0.3} />
    </>
  );
};
const A13 = () => {
  const { at } = useShot();
  const s = at(0, "sentir");
  return (
    <Sc z={[1.05, 1.25]} cx={1000} cy={460}>
      <Bureau />
      <Perso who="tom" x={930} y={340} s={0.7} sit mouth="flat" look={[0, 6]} />
      <Dim o={0.35} x={1000} y={450} r={800} />
      <Fade at={s - 0.4}><G x={300} y={800} s={0.4}><Porte w={260} h={540} /></G><Tx x={300} y={520} text="maison" size={54} color={PAPER} halo={false} /></Fade>
    </Sc>
  );
};
const A14 = () => {
  const { at } = useShot();
  const a = at(0, "travail"), b = at(0, "sport"), c = at(0, "ecrans");
  return (
    <>
      <GrandesCases n={2} prev={1} label="2. la fuite" />
      <Sc z={[1, 1]}>
        <Pop at={a} x={600} y={860} s={0.55}><Ink d="M-90 -50 h180 v110 h-180 z M-30 -50 v-24 h60 v24" width={9} fill={PAPER} /></Pop>
        <Pop at={b} x={CX} y={860} s={0.55}><Ink d="M-120 0 h240 M-100 -50 v100 M-70 -40 v80 M100 -50 v100 M70 -40 v80" width={11} /></Pop>
        <Pop at={c} x={1320} y={860} s={0.5}><Telephone /></Pop>
      </Sc>
    </>
  );
};
const A15 = () => {
  const { at } = useShot();
  const l = at(0, "livre");
  return (
    <Sc z={[1, 1.15]} cy={600}>
      <ChambreLou lamp={0}>
        <Perso who="lou" x={720} y={600} s={0.32} mouth="flat" eyes="closed" slump={0} />
        <Ink d="M680 660 q60 -40 140 -10 q120 -30 330 0 v40 h-470 z" width={6} fill="#EADFCB" />
        <Fade at={l - 0.2}><G x={390} y={622} s={0.35}><Livre dust={1} /></G></Fade>
      </ChambreLou>
      <Dim o={0.5} x={700} y={600} r={900} />
    </Sc>
  );
};
const A16 = () => {
  const { at } = useShot();
  const h = at(0, "tu");
  return (
    <Sc z={[1.5, 1.6]} cx={900} cy={560}>
      <ChambreLou lamp={1}>
        <Perso who="lou" x={800} y={460} s={0.45} sit mouth="smile" arms="hold" look={[10, 0]}><G x={140} y={200} s={0.45}><Livre /></G></Perso>
        <Pop at={h} x={1000} y={330} s={0.5}><Bulle text="Tu me lis l'histoire ?" size={58} /></Pop>
      </ChambreLou>
    </Sc>
  );
};
const A17 = () => {
  const { t, at, dur } = useShot();
  const o = ease(t, dur - 1.3, dur - 0.2, 0.85, 0);
  return (
    <>
      <Sc z={[1.1, 1.15]}>
        <Sol />
        <G x={CX} y={800}><Porte open={o} w={300} h={600} /></G>
        <Perso who="tom" x={CX - 330} y={330} s={0.8} mouth="flat" brows="worried" arms="reach" />
        <Pop at={0.2} x={CX - 260} y={180} s={0.55}><Bulle text="Pas ce soir, ma puce." size={58} /></Pop>
      </Sc>
      <S at={dur - 0.3} f="click" v={0.35} />
    </>
  );
};
const A18 = () => (
  <Sc z={[2.4, 2.6]} cx={390} cy={622}>
    <ChambreLou lamp={0}><G x={390} y={622} s={0.35}><Livre dust={1} /></G></ChambreLou>
    <Dim o={0.45} x={390} y={622} r={500} />
  </Sc>
);
const A19 = () => {
  const { t, at } = useShot();
  const b = at(0, "biere");
  return (
    <>
      <Sc z={[1.6, 1.7]} cy={470}>
        <G x={CX} y={440} s={1.6}><Canette open={t > b} /></G>
        <Pop at={0.1} x={CX + 420} y={250}><Tx x={0} y={0} text="août" size={110} /></Pop>
        {t > b && t < b + 0.6 && <Tx x={CX} y={160} text="pschitt" size={90} color={GRIS} />}
      </Sc>
      <S at={b} f="canette" v={0.5} />
    </>
  );
};
const A20 = () => {
  const { t, at } = useShot();
  const d = at(0, "deux"), tr = at(0, "trois"), f = at(0, "fort");
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Ink d="M300 700 H1620 M340 700 V860 M1580 700 V860" width={9} />
        <G x={700} y={590}><Canette open /></G>
        {t > d && <G x={880} y={590}><Canette open /></G>}
        {t > tr && <G x={1060} y={590}><Canette open /></G>}
        {t > f && <G x={1260} y={620} s={0.9}><Tumbler level={0.4} /></G>}
        {t > f && <Dim o={0.45} x={1260} y={560} r={700} />}
      </Sc>
      <S at={d} f="canette" v={0.3} /><S at={tr} f="canette" v={0.3} /><S at={f} f="thump" v={0.3} />
    </>
  );
};
const A21 = () => {
  const { t, at } = useShot();
  const e = at(0, "eteint"), r = at(0, "rallume");
  const on = t < e ? 1 : t < r ? 0 : 1;
  const sz = t < r ? 0.55 : 0.55 + ease(t, r, r + 0.4, 0, 0.35);
  return (
    <>
      <Sc z={[1.1, 1.15]} cy={420}>
        <Perso who="tom" x={CX} y={360} s={0.8} mouth="flat" brows={t > r ? "angry" : "none"} eyes={t > e && t < r ? "closed" : "open"} />
        <G x={CX} y={200}><Sirene on={on} size={sz} /></G>
      </Sc>
      <S at={e} f="puff" v={0.4} /><S at={r} f="sirene" v={0.3} />
    </>
  );
};
const A22 = () => <GrandesCases n={3} prev={2} label="3. boire pour tenir" />;
const Salon = ({ ines = true, children }: { ines?: boolean; children?: React.ReactNode }) => (
  <g>
    <Sol />
    <G x={760} y={680}><Sofa /></G>
    <Ink d="M1420 800 V700 h300 V800 M1440 470 h260 v190 h-260 z" width={8} fill={PAPER} />
    {ines && <Perso who="ines" x={1150} y={330} s={0.8} mouth="flat" brows="worried" arms="front" flip />}
    {children}
  </g>
);
const A23 = () => {
  const { at } = useShot();
  const q = at(0, "tom");
  return (
    <Sc z={[1, 1.06]}>
      <Salon><Perso who="tom" x={700} y={390} s={0.75} sit mouth="flat" look={[18, 0]} /></Salon>
      <Pop at={q - 0.2} x={1260} y={190} s={0.6}><Bulle text="Tom, ça va pas en ce moment." size={58} tail={-1} /></Pop>
    </Sc>
  );
};
const A24 = () => (
  <Sc z={[1.4, 1.5]} cx={800} cy={480}>
    <Salon><Perso who="tom" x={700} y={390} s={0.75} sit mouth="flat" brows="worried" look={[18, 0]} /></Salon>
    <Pop at={0.15} x={560} y={240} s={0.5}><Bulle text="Si, ça va. Je suis juste crevé." size={58} tail={1} /></Pop>
  </Sc>
);
const A25 = () => {
  const { t, at } = useShot();
  const l = at(0, "larme");
  return (
    <>
      <Sc z={[1, 1.05]}>
        <G x={CX - 331} y={430} s={2.4}><Cases n={3} q={Math.floor(t * 3) % 2 === 0} /></G>
        <Fade at={l - 0.2}><G x={CX} y={720} s={1.2}><Ink d="M0 -60 q52 76 0 106 q-52 -30 0 -106 z" width={8} fill={PAPER} /></G><Ink d={`M${CX - 80} 760 L${CX + 80} 640`} p={ease(t, l + 0.2, l + 0.45)} color={ACCENT} width={14} /></Fade>
      </Sc>
      <S at={l + 0.2} f="scribble" v={0.35} />
    </>
  );
};
const A26 = () => {
  const { t, at } = useShot();
  const d = at(0, "deja");
  return (
    <>
      <Sc z={t < d ? [1, 1.25] : [1.4, 1.45]} cx={t < d ? CX + 200 : 1500} cy={t < d ? 430 : 520}>
        <G x={CX - 331} y={430} s={2.4}><Cases n={3} /></G>
        {t >= d && <Perso who="tom" x={1500} y={360} s={0.75} mouth="wavy" brows="worried" arms="back" sweat={1} />}
      </Sc>
      <S at={d} f="whip" v={0.3} />
    </>
  );
};
const A27 = () => {
  const { t, dur } = useShot();
  const z = ease(t, 0.3, dur, 1.2, 9);
  return (
    <>
      <Sc z={[z, z]} cx={CX + 40} cy={ease(t, 0.3, dur, 420, 300)}>
        <Perso who="tom" x={CX} y={330} s={0.85} mouth="flat" brows="worried" />
      </Sc>
      <S at={dur - 1.2} f="whoosh" v={0.4} />
    </>
  );
};

const shots: Shot[] = [A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A23, A24, A25, A26, A27].map((C, k) => ({
  C, i: ([12, 15, 19].includes(k) ? "page" : [6, 9, 14, 18, 22, 25].includes(k) ? "cut" : "fade") as Shot["i"],
}));
const T = (si: number, w?: string) => CARD + wt(VO, si, w);
const HUD: [number, number][] = [[T(10), 1], [T(14), -1], [T(15), 2], [T(22), -1], [T(23), 3], [T(25), -1]];
export const HActe1 = () => (
  <Chapter prefix="hommes" slug="acte1" VO={VO} shots={shots} card={["Acte 1", "Il est juste à cran"]} gauge
    battery={[[0, "mars", 30], [3, "chantier", 45], [3, "pere", 52], [5, null, 62], [8, null, 70], [19, "biere", 62], [20, "deux", 74], [21, "rallume", 82], [25, null, 86]]}
    music="musique-hommes-acte1.mp3" musicVolume={0.08} mutes={[[18, 19]]} keywords={["colère", "fuite", "alcool", "cran", "larme", "quatrième", "irritabilité"]}
    overlay={<CasesHud keys={HUD} />} />
);
export const HACTE1_S = chapterSeconds(VO, true);
