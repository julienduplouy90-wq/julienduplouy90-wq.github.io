// Accroche (sans titre) : le verre de lait, le dessin du nuage, « Tom n'est pas méchant », les 4 signes.
import React from "react";
import { Flash, Impact } from "../film2/kit2";
import { G } from "../film2/cast";
import VO from "../data/hommes-accroche.vo.json";
import { Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Porte } from "../long/props";
import { ACCENT, Bureau, Canette, Cases, Cuisine, Dessin, DessinsFrigo, GRIS, Ink, INK, PAPER, Perso, Tasse, Telephone, Verre } from "./kit";

export const LEAD = 1.1;

/** Cuisine du drame (partagée avec les actes 3 et 4) : Tom debout, Lou à table, le verre au sol. */
export const CuisineDrame = ({ tom = {}, lou = {}, verre = 1, cy = 560, z = [1, 1.05] as [number, number], shake = 0 }: {
  tom?: React.ComponentProps<typeof Perso>; lou?: React.ComponentProps<typeof Perso>; verre?: number; cy?: number; z?: [number, number]; shake?: number;
}) => (
  <Sc z={z} cy={cy} shake={shake}>
    <Cuisine frigoX={360}>
      <g transform="translate(360 800)"><DessinsFrigo last={null} /></g>
      <Perso who="lou" x={1500} y={520} s={0.5} sit mouth="flat" brows="worried" {...lou} />
      <Perso who="tom" x={1120} y={340} s={0.8} arms="fists" brows="angry" mouth="shout" blush={1} {...tom} />
      {verre > 0 && <G x={1330} y={790} s={0.8}><Verre broken={verre} /></G>}
    </Cuisine>
  </Sc>
);

const P1 = () => {
  const { t, at } = useShot();
  const clac = 0.42, cri = at(0, "crie"), fort = at(0, "fort"), verre = at(0, "verre");
  if (t < cri) {
    // très gros plan : le verre bascule, CLAC
    const tip = ease(t, 0, clac, 0, 1);
    return (
      <>
        <Sc z={[1.6, 1.75]} cy={600} cx={CX} shake={t > clac ? 10 * Math.max(0, 1 - (t - clac) * 2) : 0}>
          <Ink d="M300 800 H1620" width={7} />
          {t < clac ? <G x={CX} y={560 + tip * 160} r={tip * 70}><Verre /></G> : <G x={CX} y={790} s={1.2}><Verre broken={ease(t, clac, clac + 0.2)} /></G>}
        </Sc>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Flash t={t} at={clac} /><Impact x={CX} y={560} r={260} t={t} at={clac} /></svg>
        {t >= clac && <Tx x={CX} y={300} text="CLAC !" size={150} color={ACCENT} />}
        <S at={clac} f="verre" v={0.7} />
      </>
    );
  }
  if (t < fort) return <CuisineDrame z={[1.15, 1.2]} cy={520} shake={9} />;
  if (t < verre) return (
    <Sc z={[3.2, 3.5]} cx={1120} cy={360} shake={7}>
      <Perso who="tom" x={1120} y={340} s={0.8} arms="fists" brows="angry" mouth="shout" blush={1} />
    </Sc>
  );
  return <CuisineDrame z={[1, 1.04]} shake={3} />;
};
const P2 = () => {
  const { t, at } = useShot();
  const m = at(0, "pardon");
  return (
    <>
      <Sc z={[2.6, 2.8]} cx={1500} cy={560}>
        <Cuisine frigoX={360}><Perso who="lou" x={1500} y={520} s={0.5} sit mouth={t > m ? "wavy" : "flat"} brows="worried" sweat={1} look={[-8, -8]} arms="front" /></Cuisine>
        <Pop at={m} x={1600} y={430} s={0.45}><Bulle text="pardon papa…" size={56} /></Pop>
      </Sc>
    </>
  );
};
const P3 = () => {
  const { t, at } = useShot();
  const c = at(0, "claque");
  const open = ease(t, 0, c, 0.9, 0);
  return (
    <>
      <Sc z={[1.1, 1.18]} cy={520} shake={t > c ? 12 * Math.max(0, 1 - (t - c) * 2.5) : 0}>
        <Ink d="M300 800 H1620" width={7} />
        <G x={CX} y={800}><Porte open={open} w={300} h={600} /></G>
      </Sc>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Impact x={CX} y={500} r={360} t={t} at={c} /></svg>
      {t > c && <Tx x={CX} y={190} text="BAM !" size={130} color={INK} />}
      <S at={c} f="porte" v={0.8} />
    </>
  );
};
const P4 = () => {
  const { t, dur } = useShot();
  const z = ease(t, 0.6, dur, 1, 2.1);
  return (
    <Sc z={[z, z]} cx={ease(t, 0.6, dur, CX, 360)} cy={ease(t, 0.6, dur, 540, 470)}>
      <Cuisine frigoX={360} table>
        <g transform="translate(360 800)"><DessinsFrigo last="nuage" /></g>
        <Perso who="tom" x={760} y={330} s={0.8} arms="hold" mouth="flat" brows="none" look={[-10, 0]}><G x={140} y={200}><Tasse /></G></Perso>
      </Cuisine>
    </Sc>
  );
};
const P5 = () => {
  const { t, at } = useShot();
  const sous = at(0, "sous");
  return (
    <>
      <Sc z={t < sous ? [1, 1.1] : [1.25, 1.32]} cy={t < sous ? 560 : 470}>
        <G x={CX} y={560} s={2} r={-2}><Dessin kind="nuage" /></G>
      </Sc>
      <S at={sous} f="subboom" v={0.4} />
    </>
  );
};
const P6 = () => (
  <Sc z={[1.6, 1.7]} cx={600} cy={430}>
    <Cuisine frigoX={360}>
      <g transform="translate(360 800)"><DessinsFrigo last="nuage" /></g>
      <Perso who="tom" x={760} y={330} s={0.8} arms="hold" mouth="flat" look={[-14, -4]}><G x={140} y={200}><Tasse /></G></Perso>
    </Cuisine>
  </Sc>
);
const Barre = ({ at, x, y, w }: { at: number; x: number; y: number; w: number }) => {
  const { t } = useShot();
  return <Ink d={`M${x - w / 2} ${y + 10} L${x + w / 2} ${y - 40}`} p={ease(t, at, at + 0.25)} color={ACCENT} width={12} />;
};
const P7 = () => {
  const { at } = useShot();
  const a = 0.1, b = at(0, "violent") + 0.1;
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Perso who="tom" x={CX} y={300} s={0.85} mouth="flat" brows="worried" arms="down" />
        <Pop at={a} x={470} y={430} r={-4}><Tx x={0} y={0} text="méchant" size={110} /></Pop>
        <Barre at={a + 0.5} x={470} y={400} w={360} />
        <Pop at={b} x={1450} y={430} r={3}><Tx x={0} y={0} text="violent" size={110} /></Pop>
        <Barre at={b + 0.45} x={1450} y={400} w={340} />
      </Sc>
      <S at={a} f="pop" v={0.3} /><S at={a + 0.5} f="scribble" v={0.3} /><S at={b} f="pop" v={0.3} /><S at={b + 0.45} f="scribble" v={0.3} />
    </>
  );
};
const P8 = () => {
  const { t, at } = useShot();
  const d = at(0, "depression"), p = at(0, "pas"), lui = at(0, "lui");
  const look: [number, number] = t > p && t < lui ? [Math.sin((t - p) * 9) * 14, 0] : t >= lui ? [0, 14] : [0, 0];
  return (
    <>
      <Sc z={[1.1, 1.25]} cy={460}>
        <Perso who="tom" x={CX} y={300} s={0.85} mouth="flat" brows="worried" look={look} />
        <Pop at={d} x={CX} y={190} r={-2}><Tx x={0} y={0} text="dépression" size={130} color={ACCENT} /></Pop>
        <Pop at={lui} x={1180} y={330}><Tx x={0} y={0} text="?" size={140} color={ACCENT} /></Pop>
      </Sc>
      <S at={d} f="stamp" v={0.4} />
    </>
  );
};
const P9 = () => {
  const { t, at } = useShot();
  const tr = at(0, "tristesse");
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Perso who="tom" x={700} y={320} s={0.8} mouth="flat" />
        <Fade at={0.4}><G x={1250} y={420} s={1.3}><Ink d="M-120 30 q-50 0 -46 -46 q4 -44 54 -42 q14 -56 82 -50 q56 -40 108 12 q60 -6 70 52 q44 20 20 60 z" width={8} fill={GRIS} /><Ink d="M0 90 q-26 40 0 56 q26 -16 0 -56 z" width={6} fill={PAPER} /></G></Fade>
        <Ink d="M1060 620 L1440 260" p={ease(t, tr - 0.3, tr)} color={ACCENT} width={16} />
      </Sc>
      <S at={tr - 0.3} f="scribble" v={0.35} />
    </>
  );
};
const P10 = () => {
  const { t, at } = useShot();
  const c = at(0, "ca");
  const imgs = [
    <G key={0} x={CX} y={560} s={2.2}><Ink d="M-80 -60 q0 -40 40 -40 h80 q40 0 40 40 v80 q0 50 -50 60 h-60 q-50 -10 -50 -60 z M-80 -40 h160 M-40 -100 v60 M0 -100 v60 M40 -100 v60" width={8} fill={PAPER} /></G>,
    <G key={1} x={CX} y={560} s={2.3}><Canette open /></G>,
    <Bureau key={2} />,
    <g key={3}><Dim o={0.75} /><G x={CX} y={540} s={2}><Telephone /></G><Tx x={CX} y={200} text="02:47" size={90} color={PAPER} halo={false} /></g>,
  ];
  const k = t < c ? -1 : Math.min(3, Math.floor((t - c - 0.2) / 0.38));
  if (k < 0) return (
    <Sc z={[1.2, 1.3]} cy={360}>
      <Perso who="tom" x={CX} y={300} s={0.85} mouth="flat" />
    </Sc>
  );
  return (
    <>
      <Sc z={[1.08, 1.0]}>{imgs[Math.max(0, k)]}</Sc>
      {[0, 1, 2, 3].map((i) => <S key={i} at={c + 0.2 + i * 0.38} f={i === 1 ? "canette" : "whip"} v={0.4} />)}
    </>
  );
};
const P11 = () => {
  const { t, at } = useShot();
  const d = at(0, "dernier");
  return (
    <>
      <Sc z={[1, 1.08]}>
        <G x={CX - 331} y={520} s={2.4}><Cases n={0} q={t > d} /></G>
      </Sc>
      {[0, 1, 2, 3].map((i) => <S key={i} at={0.15 + i * 0.18} f="pop" v={0.25} />)}
      <S at={d} f="subboom" v={0.35} />
    </>
  );
};
const P12 = () => {
  const { t, at } = useShot();
  const a = at(0, "pere"), b = at(0, "frere"), c = at(0, "toi");
  return (
    <Sc z={[1, 1.06]}>
      <Ink d="M120 800 H1800" width={7} />
      <Fade at={a - 0.3}><Perso who="pere" x={480} y={320} s={0.8} mouth="flat" /></Fade>
      <Fade at={b - 0.3}><Perso who="collegue" x={CX} y={320} s={0.8} mouth="flat" /></Fade>
      <Fade at={c - 0.3}>
        <g>
          <Ink d="M1300 260 h280 v540 h-280 z" width={9} fill="#EEF1F2" />
          <Perso who="tom" x={1440} y={360} s={0.7} mouth="flat" brows="worried" />
          <Ink d="M1330 300 l60 -30 M1330 360 l120 -60" width={5} color={PAPER} />
        </g>
      </Fade>
      {t > c + 0.4 && <Tx x={1440} y={210} text="toi ?" size={80} color={ACCENT} />}
    </Sc>
  );
};
const shots: Shot[] = [{ C: P1 }, { C: P2, i: "cut" }, { C: P3, i: "cut" }, { C: P4, i: "page" }, { C: P5, i: "cut" }, { C: P6, i: "cut" }, { C: P7, i: "fade" }, { C: P8, i: "cut" },
  { C: P9, i: "fade" }, { C: P10, i: "cut" }, { C: P11, i: "cut" }, { C: P12, i: "fade" }];
export const TAIL_ACC = 0.6;
export const HAccroche = () => (
  <Chapter prefix="hommes" slug="accroche" VO={VO} shots={shots} lead={LEAD} gauge battery={[[0, "crie", 96], [3, null, 90], [5, null, -1]]}
    music="musique-hommes-accroche.mp3" musicVolume={0.08} mutes={[[4, 5]]} tail={TAIL_ACC} keywords={["méchant", "violent", "dépression", "ça", "quatre", "dernier", "toi"]} />
);
export const HACC_S = chapterSeconds(VO, false, TAIL_ACC, LEAD);
