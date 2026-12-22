// Acte 3 · « Le silence de Lou » : le retournement, le « Non », les soins, la réparation avec Lou.
import React from "react";
import { Impact } from "../film2/kit2";
import { G, Tangle } from "../film2/cast";
import { Sofa } from "../short/viralkit";
import VO from "../data/hommes-acte3.vo.json";
import { Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Chaise, Fauteuil, Porte } from "../long/props";
import { ACCENT, Boite, Canette, ChambreLou, Cuisine, Dessin, DessinsFrigo, GRIS, Ink, INK, Livre, PAPER, Perso, Verre } from "./kit";
import { Sol } from "./Acte1";

const C0 = () => {
  const { t, at } = useShot();
  const v = at(0, "verre"), d = at(0, "dessin");
  if (t < v) return <Sc z={[1, 1.05]}><Cuisine><g transform="translate(360 800)"><DessinsFrigo last={null} /></g></Cuisine><Tx x={1400} y={250} text="novembre" size={100} /></Sc>;
  if (t < d) return (
    <>
      <Sc z={[1.6, 1.7]} cy={640}><Ink d="M300 800 H1620" width={7} /><G x={CX} y={790} s={1.2}><Verre broken={1} /></G></Sc>
      <S at={v} f="verre" v={0.35} />
    </>
  );
  return <Sc z={[1.8, 1.9]} cy={560}><G x={CX} y={560} s={1.1}><Dessin kind="nuage" /></G></Sc>;
};
const C1 = () => {
  const { t, dur } = useShot();
  return (
    <Sc z={[1, 1.05]}>
      <Sol />
      <G x={1500} y={800}><Porte open={0.8} w={280} h={560} /></G>
      <Perso who="tom" x={ease(t, 0.3, dur, 800, 1420)} y={330} s={0.8} mouth="flat" walk={t * 6} />
      <Pop at={dur - 1.6} x={780} y={190} s={0.55}><Bulle text="ça va passer" size={60} /></Pop>
    </Sc>
  );
};
const Table = ({ lou = {}, tom = {}, children }: { lou?: React.ComponentProps<typeof Perso>; tom?: React.ComponentProps<typeof Perso>; children?: React.ReactNode }) => (
  <g>
    <Sol />
    <Perso who="tom" x={700} y={470} s={0.6} sit mouth="flat" {...tom} />
    <Perso who="ines" x={CX} y={470} s={0.6} sit mouth="flat" />
    <Perso who="lou" x={1220} y={530} s={0.45} sit mouth="flat" look={[0, 14]} {...lou} />
    <Ink d="M540 628 h840 v26 h-840 z M580 654 V800 M1340 654 V800" width={9} fill={PAPER} />
    {[700, CX, 1220].map((x) => <Ink key={x} d={`M${x - 70} 620 q70 16 140 0`} width={6} />)}
    {children}
  </g>
);
const C2 = () => (
  <Sc z={[1, 1.05]}>
    <Table />
    <Tx x={CX} y={200} text="le soir" size={80} color={GRIS} />
  </Sc>
);
const C3 = () => {
  const { at } = useShot();
  const r = at(0, "rien");
  return (
    <Sc z={[1.5, 1.8]} cx={1150} cy={480}>
      <Table />
      <Pop at={r - 0.3} x={1300} y={320} s={0.5}><Bulle text="…" size={90} /></Pop>
    </Sc>
  );
};
const C4 = () => {
  const { t, at } = useShot();
  const r = at(0, "regarde");
  if (t < r - 0.4) return <Sc z={[1.2, 1.25]} cx={1100}><Table lou={{ look: [14, 0] }} /><Tx x={CX} y={200} text="« oui » · « non »" size={70} /></Sc>;
  return (
    <Sc z={[1.3, 1.35]}>
      <Sol />
      <Ink d="M300 260 h1320 v300 h-1320 z" width={8} fill="#EEF1F2" />
      <Perso who="tom" x={700} y={420} s={0.8} mouth="flat" arms="wheel" look={[10, 0]} />
      <Perso who="lou" x={1240} y={470} s={0.6} mouth="flat" look={[16, -6]} />
    </Sc>
  );
};
const C5 = () => {
  const { at } = useShot();
  const q = at(0, "tu");
  return (
    <Sc z={[1.3, 1.4]} cx={900} cy={470}>
      <Table tom={{ mouth: "smile", brows: "worried", look: [14, 0] }} />
      <Pop at={q - 0.2} x={760} y={220} s={0.55}><Bulle text="Tu racontes pas ta journée ?" size={60} tail={1} /></Pop>
    </Sc>
  );
};
const C6 = () => {
  const { t, at, dur } = useShot();
  const f = at(0, "si"), end = dur - 1.4;
  if (t > end) return (
    <>
      <Sc z={[4, 4.05]} cx={700} cy={460}><Table tom={{ eyes: "wide", mouth: "flat", brows: "worried" }} /></Sc>
      <S at={end} f="subboom" v={0.45} />
    </>
  );
  return (
    <Sc z={[2.4, 2.6]} cx={1220} cy={520}>
      <Table lou={{ look: [0, 18], brows: "worried", mouth: "wavy" }} />
      <Pop at={f} x={1200} y={330} s={0.32}><Bulle text="Si je parle, tu vas te fâcher." size={60} /></Pop>
    </Sc>
  );
};
const C7 = () => {
  const { t, at } = useShot();
  const s = at(0, "silence");
  return (
    <>
      <Sc z={[1.2, 1.3]} cy={420}>
        <Perso who="tom" x={CX} y={260} s={0.9} mouth="flat" brows="worried" eyes="wide" />
        <G x={CX} y={500} s={0.42}><Tangle /></G>
        <Ink d={`M${CX - 20} 420 l30 40 l-30 30 l36 40 l-20 40`} p={ease(t, s - 0.2, s + 0.3)} color={PAPER} width={14} />
      </Sc>
      <S at={s - 0.2} f="creak" v={0.4} />
    </>
  );
};
const C8 = () => {
  const { t, at } = useShot();
  const l = at(0, "livre");
  return (
    <Sc z={[1.05, 1.25]} cx={1000} cy={600}>
      <ChambreLou lamp={0}>
        <Perso who="lou" x={720} y={600} s={0.32} mouth="flat" eyes="closed" />
        <Ink d="M680 660 q60 -40 140 -10 q120 -30 330 0 v40 h-470 z" width={6} fill="#EADFCB" />
        <Perso who="tom" x={1290} y={565} s={0.5} sit flip mouth="flat" brows="worried" arms="hold" look={[0, 10]}>{t > l && <G x={140} y={200} s={0.42}><Livre /></G>}</Perso>
      </ChambreLou>
      <Dim o={0.48} x={1000} y={600} r={800} />
    </Sc>
  );
};
const C9 = () => {
  const { t, at } = useShot();
  const p = at(0, "pleure");
  return (
    <>
      <Sc z={[3, 3.2]} cx={1250} cy={560}>
        <ChambreLou lamp={0}>
          <Perso who="tom" x={1290} y={565} s={0.5} sit flip mouth="wavy" brows="worried" eyes="closed" arms="hold" tear={ease(t, p, p + 1.4)}><G x={140} y={200} s={0.42}><Livre /></G></Perso>
        </ChambreLou>
        <Dim o={0.4} x={1250} y={560} r={600} />
      </Sc>
    </>
  );
};
const C10 = () => {
  const { t, at } = useShot();
  const d = at(0, "dos");
  return (
    <Sc z={[1, 1.06]}>
      <Sol />
      {[0, 1, 2, 3, 4].map((i) => <G key={i} x={480 + i * 240} y={680} s={0.9}><Chaise /></G>)}
      <Perso who="tom" x={460} y={420} s={0.5} sit mouth="flat" brows="worried" arms="back" />
      <Perso who="plume" x={1180} y={420} s={0.5} sit mouth="smile" arms={t > d - 0.5 && t < d + 0.8 ? "up" : "down"} look={[-14, 0]} />
      <Tx x={CX} y={200} text="le médecin" size={70} color={GRIS} />
    </Sc>
  );
};
const Cabinet = ({ tom = {}, children }: { tom?: React.ComponentProps<typeof Perso>; children?: React.ReactNode }) => (
  <g>
    <Sol />
    <Ink d="M700 620 h520 M740 620 V800 M1180 620 V800" width={9} />
    <Perso who="doc" x={1400} y={400} s={0.65} sit mouth="smile" flip brows="relaxed" />
    <Perso who="tom" x={540} y={400} s={0.65} sit mouth="flat" brows="worried" {...tom} />
    {children}
  </g>
);
const C11 = () => {
  const { at } = useShot();
  const m = at(0, "moral");
  return (
    <Sc z={[1.1, 1.18]}>
      <Cabinet />
      <Pop at={m - 0.4} x={1320} y={200} s={0.6}><Bulle text="Et le moral, ça va ?" size={64} tail={1} /></Pop>
    </Sc>
  );
};
const C12 = () => {
  const { t, at } = useShot();
  const o = at(0, "oui");
  return <Sc z={[4.2, 4.4]} cx={540} cy={440}><Cabinet tom={{ mouth: t > o - 0.2 ? "o" : "flat" }} /></Sc>;
};
const C13 = () => {
  const { at } = useShot();
  const n = at(0, "non");
  return (
    <>
      <Sc z={[1.6, 1.7]} cx={700} cy={430}>
        <Cabinet tom={{ mouth: "wavy", eyes: "closed" }} />
        <Pop at={n} x={900} y={260} r={-4}><Tx x={0} y={0} text="Non." size={170} color={ACCENT} /></Pop>
      </Sc>
      <S at={n} f="subboom" v={0.4} />
    </>
  );
};
const C14 = () => {
  const { t } = useShot();
  const o = ease(t, 0.2, 1.6, 0, 0.85);
  return (
    <>
      <Sc z={[1, 1.1]}>
        <Sol />
        <path d={`M${CX - 140 + 280 * (1 - o * 0.72)} 800 L${CX + 140} 800 L${CX + 700} 1080 L${CX - 100} 1080 z`} fill="#FBE9BE" opacity={0.6 * o} />
        <G x={CX} y={800}><Porte open={o} w={280} h={560} /></G>
      </Sc>
      <S at={0.2} f="creak" v={0.3} /><S at={1.4} f="chime" v={0.35} />
    </>
  );
};
const C15 = () => {
  const { t, at } = useShot();
  const L: [string, string][] = [["sommeil", "sommeil"], ["envie", "envie"], ["alcool", "alcool"], ["colères", "coleres"]];
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Ink d="M620 180 h680 v620 h-680 z" width={8} fill="#FFFDF7" />
        {L.map(([l, w], i) => {
          const a = at(0, w);
          return (
            <g key={l}>
              <rect x={680} y={240 + i * 130} width={70} height={70} rx={10} fill={PAPER} stroke={INK} strokeWidth={6} />
              {t > a && <Ink d={`M694 ${276 + i * 130} l14 16 l26 -32`} width={8} color={ACCENT} />}
              <Tx x={800} y={298 + i * 130} text={l} size={64} anchor="start" />
            </g>
          );
        })}
      </Sc>
      {L.map(([, w]) => <S key={w} at={at(0, w)} f="scribble" v={0.25} />)}
    </>
  );
};
const C16 = () => {
  const { t, at } = useShot();
  const n = at(0, "nom"), s = at(0, "soigne");
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Pop at={n - 0.5} x={CX} y={360} r={-2}><Tx x={0} y={0} text="« Ce que vous avez porte un nom. »" size={84} /></Pop>
        <Pop at={s - 0.5} x={CX} y={560} r={-2}><Tx x={0} y={0} text="« Et ça se soigne. »" size={130} color={ACCENT} /></Pop>
        <Ink d={`M${CX - 380} 600 q380 -24 760 6`} p={ease(t, s + 0.3, s + 0.7)} color={ACCENT} width={11} />
      </Sc>
      <S at={s - 0.5} f="chime" v={0.3} />
    </>
  );
};
const C17 = () => {
  const { t, dur } = useShot();
  return (
    <Sc z={[1, 1.05]}>
      <Sol />
      <G x={560} y={800}><Fauteuil /></G>
      <G x={1360} y={800}><Fauteuil flip /></G>
      <Perso who="tom" x={600} y={420} s={0.6} sit mouth="flat" />
      <Perso who="psy" x={1320} y={420} s={0.6} sit mouth="smile" flip />
      <G x={CX} y={460} s={0.4 * (1 - 0.6 * ease(t, 0.5, dur))}><Tangle p={1 - 0.7 * ease(t, 0.5, dur)} /></G>
    </Sc>
  );
};
const C18 = () => (
  <Sc z={[1, 1.05]}>
    <g transform={`translate(${CX} 470)`}>
      <rect x={-520} y={-170} width={1040} height={340} rx={36} fill={PAPER} stroke={INK} strokeWidth={10} />
      <Tx x={0} y={-30} text="Mon soutien psy" size={110} color={ACCENT} />
      <Tx x={0} y={90} text="séances chez un psychologue remboursées" size={56} />
    </g>
  </Sc>
);
const C19 = () => {
  const { at } = useShot();
  const a = at(0, "avec");
  return (
    <Sc z={[1, 1.05]}>
      <Pop at={0.3} x={640} y={470} s={1.6}><Boite /></Pop>
      <Pop at={a - 0.2} x={1260} y={470} s={1.2}>
        <g><Ink d="M-160 20 q60 -50 130 -30 l60 40 M160 20 q-60 -50 -130 -30 l-60 40 M-90 10 q90 70 180 0" width={9} /></g>
      </Pop>
      <Tx x={1260} y={640} text="décidé ensemble" size={64} />
    </Sc>
  );
};
const C20 = () => {
  const { t, dur } = useShot();
  const n = 3 - Math.floor(ease(t, 0.3, dur - 0.5, 0, 3));
  return (
    <Sc z={[1, 1.05]}>
      <Ink d="M300 700 H1620 M340 700 V860 M1580 700 V860" width={9} />
      {[700, 880, 1060].slice(0, n).map((x) => <G key={x} x={x} y={590}><Canette open /></G>)}
      <Tx x={CX} y={260} text="avec de l'aide" size={80} />
    </Sc>
  );
};
const C21 = () => (
  <Sc z={[1, 1.06]}>
    <Sol />
    <G x={CX} y={680}><Sofa /></G>
    <Perso who="tom" x={850} y={390} s={0.75} sit mouth="o" brows="worried" />
    <Perso who="ines" x={1100} y={390} s={0.75} sit mouth="flat" brows="worried" flip />
    <Pop at={0.4} x={720} y={190} s={0.8}><g><Ink d="M-230 -80 h460 q20 0 20 20 v120 q0 20 -20 20 h-300 l-40 40 v-40 h-120 q-20 0 -20 -20 v-120 q0 -20 20 -20 z" width={7} fill={PAPER} />
      {[-40, 0, 40].map((y) => <Ink key={y} d={`M-190 ${y} h${340 - (y > 0 ? 80 : 0)}`} width={5} color={GRIS} />)}</g></Pop>
  </Sc>
);
const C22 = () => {
  const { t, dur } = useShot();
  const pts = [[300, 260], [460, 340], [560, 300], [700, 420], [820, 380], [980, 500], [1080, 460], [1260, 580], [1380, 560], [1560, 650]];
  const d = `M${pts.map((p) => p.join(" ")).join(" L")}`;
  return (
    <Sc z={[1, 1.05]}>
      <Ink d="M260 200 V720 H1640" width={6} />
      <Ink d={d} p={ease(t, 0.2, dur - 0.3)} color={ACCENT} width={10} />
      <Tx x={1400} y={790} text="les semaines" size={50} color={GRIS} />
      <Tx x={180} y={240} text="pression" size={44} color={GRIS} anchor="start" />
    </Sc>
  );
};
const C23 = () => {
  const { t } = useShot();
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Sol />
        <G x={1300} y={800}><Porte w={280} h={560} /></G>
        <Perso who="tom" x={1000} y={330} s={0.8} mouth="flat" arms="reach" />
      </Sc>
      {[0.6, 0.85].map((a) => <S key={a} at={a} f="thump" v={0.3} />)}
      {t > 0.6 && t < 1.2 && <Tx x={1300} y={220} text="toc toc" size={70} />}
    </>
  );
};
const C24 = () => {
  const { t, at } = useShot();
  const f = at(0, "faute"), m = at(0, "malade");
  return (
    <Sc z={[1.3, 1.4]} cx={CX} cy={520}>
      <Sol />
      <Perso who="tom" x={820} y={420} s={0.65} kneel mouth="flat" brows="worried" arms="reach" />
      <Perso who="lou" x={1120} y={500} s={0.5} mouth="flat" look={t > f ? [-16, 0] : [0, 16]} brows={t > m ? "worried" : "none"} />
    </Sc>
  );
};
const C25 = () => {
  const { t, at } = useShot();
  const v = at(0, "varicelle");
  return (
    <Sc z={[2.2, 2.3]} cx={1120} cy={500}>
      <Sol />
      <Perso who="tom" x={820} y={420} s={0.65} kneel mouth="flat" arms="reach" />
      <Perso who="lou" x={1120} y={500} s={0.5} mouth="o" look={[-16, -10]} />
      {t > v - 0.3 && [[-40, 20], [30, 30], [-10, 50], [50, -10]].map(([x, y], i) => <circle key={i} cx={1120 + x * 0.5} cy={500 + y * 0.5} r={6} fill={ACCENT} />)}
    </Sc>
  );
};
const C26 = () => (
  <Sc z={[2.6, 2.7]} cx={820} cy={420}>
    <Sol />
    <Perso who="tom" x={820} y={420} s={0.65} kneel mouth="smile" brows="relaxed" arms="reach" />
  </Sc>
);
const C27 = () => {
  const { t, at } = useShot();
  const l = at(0, "livre");
  const x = ease(t, l - 0.2, l + 0.8, 1060, 900);
  return (
    <Sc z={[1.6, 1.7]} cx={980} cy={520}>
      <Sol />
      <Perso who="tom" x={820} y={420} s={0.65} kneel mouth="smile" arms="reach" />
      <Perso who="lou" x={1120} y={500} s={0.5} mouth="smile" arms="reach" flip />
      <G x={x} y={540} s={0.3}><Livre /></G>
    </Sc>
  );
};
const C28 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1.2, 1.35]} cx={700} cy={560}>
      <ChambreLou lamp={ease(t, 0, 0.6)}>
        <Perso who="lou" x={760} y={580} s={0.36} mouth="smile" eyes={t > 3 ? "closed" : "open"} />
        <Ink d="M700 660 q60 -40 140 -10 q120 -30 330 0 v40 h-470 z" width={6} fill="#EADFCB" />
        <Perso who="tom" x={600} y={500} s={0.5} sit mouth="smile" arms="hold"><G x={140} y={200} s={0.42}><Livre open={1} /></G></Perso>
      </ChambreLou>
      <Dim o={0.32} x={560} y={520} r={700} />
    </Sc>
  );
};
const shots: Shot[] = [C0, C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21, C22, C23, C24, C25, C26, C27, C28].map((C, k) => ({
  C, i: ([8, 10, 17, 23].includes(k) ? "page" : [1, 3, 6, 7, 9, 12, 13, 25, 26].includes(k) ? "cut" : "fade") as Shot["i"],
}));
export const HActe3 = () => (
  <Chapter prefix="hommes" slug="acte3" VO={VO} shots={shots} card={["Acte 3", "Le silence de Lou"]} gauge
    battery={[[0, null, 97], [9, "pleure", 90], [13, "non", 84], [17, null, 74], [22, "remonte", 70], [27, null, 56], [28, null, 50]]}
    music="musique-hommes-acte3.mp3" musicVolume={0.08} mutes={[[0, 13]]} keywords={["silence", "fâcher", "pleure", "non", "soigne", "faute", "malade", "livre"]} />
);
export const HACTE3_S = chapterSeconds(VO, true);
