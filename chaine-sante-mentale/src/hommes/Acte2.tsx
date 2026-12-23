// Acte 2 · « Le signe n°4 » : l'alarme et le frein, le corps qui parle, les chiffres, le 3114.
import React from "react";
import { Tangle } from "../film2/cast";
import { G } from "../film2/cast";
import VO from "../data/hommes-acte2.vo.json";
import { CARD, Chapter, chapterSeconds, CX, ease, Fade, GaugeIcon, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Carte3114, Chaise } from "../long/props";
import { ACCENT, Agenda, Boite, Cases, CasesHud, Dessin, GRIS, Ink, INK, Levier, PAPER, Perso, Pile, Radar, Sirene, Telephone, Verre, wt } from "./kit";
import { GrandesCases, Sol } from "./Acte1";

/** Intérieur de la tête : grand cercle, sirène à gauche, levier à droite. */
const Tete = ({ on = 0, down = 0, rust = 0, big = 0.8, labels = true, shake = 0, z = [1, 1.04] as [number, number] }) => {
  const { t } = useShot();
  return (
    <Sc z={z} shake={shake}>
      <Ink d="M960 120 a400 380 0 1 0 0.1 0" width={10} fill={PAPER} />
      <Ink d="M610 300 q350 -120 700 0" width={5} color={GRIS} />
      <G x={720} y={500}><Sirene on={on} size={big} /></G>
      <G x={1200} y={500}><Levier down={down} rust={rust} /></G>
      {labels && <><Tx x={720} y={680} text="alarme" size={64} color={ACCENT} /><Tx x={1200} y={680} text="frein" size={64} /></>}
      {t < 0 && null}
    </Sc>
  );
};
const B0 = () => {
  const { t, at } = useShot();
  const f = at(0, "frein");
  return (
    <>
      <Fade at={0}><Tete labels={false} /></Fade>
      {t > at(0, "alarme") && <Tx x={720} y={800} text="alarme" size={64} color={ACCENT} />}
      {t > f && <Tx x={1200} y={800} text="frein" size={64} />}
      <S at={at(0, "alarme")} f="pop" v={0.3} /><S at={f} f="pop" v={0.3} />
    </>
  );
};
const B1 = () => {
  const { t, at } = useShot();
  const a = at(0, "colere"), b = at(0, "peur"), c = at(0, "stress");
  return (
    <>
      <Tete on={t > 0.4 ? 1 : 0} />
      <Pop at={a} x={460} y={260} r={-6}><Tx x={0} y={0} text="colère" size={58} color={ACCENT} /></Pop>
      <Pop at={b} x={420} y={380} r={4}><Tx x={0} y={0} text="peur" size={58} color={ACCENT} /></Pop>
      <Pop at={c} x={470} y={500} r={-3}><Tx x={0} y={0} text="stress" size={58} color={ACCENT} /></Pop>
      <S at={0.4} f="sirene" v={0.25} />
    </>
  );
};
const B2 = () => {
  const { t, at } = useShot();
  const c = at(0, "calme");
  return (
    <>
      <Tete on={t < c + 0.3 ? 1 : 0} down={ease(t, c - 0.3, c + 0.2)} />
      <S at={c} f="click" v={0.4} />
    </>
  );
};
const B3 = () => {
  const { t, at } = useShot();
  const f = at(0, "fatigue");
  return (
    <>
      <Tete on={1} big={0.8 + ease(t, 0.3, f, 0, 0.45)} rust={ease(t, f - 0.2, f + 0.5)} down={0.15} shake={ease(t, 0.3, f, 0, 4)} />
      <S at={0.3} f="sirene" v={0.3} /><S at={f} f="creak" v={0.4} />
    </>
  );
};
const B4 = () => {
  const { t, at } = useShot();
  const v = at(0, "verre");
  if (t < v - 0.2) return (
    <>
      <Tete on={1} big={1.3} rust={1} down={0.15} shake={t > at(0, "explosion") ? 8 : 0} />
      <S at={at(0, "explosion")} f="boom" v={0.4} />
    </>
  );
  const tip = ease(t, v, v + 1.6);
  return (
    <>
      <Sc z={[1.5, 1.6]} cy={600}>
        <Ink d="M300 800 H1620" width={7} />
        {tip < 1 ? <G x={CX} y={560 + tip * 160} r={tip * 70}><Verre /></G> : <G x={CX} y={790} s={1.2}><Verre broken={1} /></G>}
      </Sc>
      {tip >= 1 && <S at={v + 1.6} f="verre" v={0.4} />}
    </>
  );
};
const B5 = () => {
  const { t, at } = useShot();
  const e = at(0, "excuse"), x = at(0, "explication"), s = at(0, "signal");
  return (
    <Sc z={[1, 1.05]}>
      <Pop at={e - 0.2} x={CX} y={300} r={-2}><Tx x={0} y={0} text="pas une excuse" size={100} /></Pop>
      <Pop at={x - 0.2} x={CX} y={460} r={1}><Tx x={0} y={0} text="une explication" size={100} /></Pop>
      <Pop at={s - 0.2} x={CX} y={650} r={-2}><Tx x={0} y={0} text="un signal" size={130} color={ACCENT} /></Pop>
      {t > s && <G x={1450} y={640} s={0.4}><Sirene on={1} /></G>}
    </Sc>
  );
};
const B6 = () => {
  const { t, dur } = useShot();
  const z = ease(t, 0.2, dur, 1, 2.2);
  return (
    <>
      <Sc z={[z, z]} cx={ease(t, 0.2, dur, CX, CX + 220)} cy={430}>
        <G x={CX - 331} y={430} s={2.4}><Cases n={3} /></G>
      </Sc>
      <S at={0.1} f="riser" v={0.4} />
    </>
  );
};
const B7 = () => <GrandesCases n={4} prev={3} label="4. le corps qui parle" />;
const B8 = () => {
  const { t, at } = useShot();
  const a = at(0, "dos"), b = at(0, "tete"), c = at(0, "ventre"), f = at(0, "fatigue");
  const Pt = ({ x, y, on }: { x: number; y: number; on: number }) => (on > 0 ? <g><circle cx={x} cy={y} r={34 + Math.sin(t * 8) * 4} fill={ACCENT} opacity={0.25} /><circle cx={x} cy={y} r={16} fill={ACCENT} /></g> : null);
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Perso who="tom" x={CX} y={260} s={1} mouth="wavy" brows="worried" eyes={t > f ? "closed" : "open"} />
        <Pt x={CX + 10} y={490} on={t > a ? 1 : 0} />
        <Pt x={CX + 70} y={180} on={t > b ? 1 : 0} />
        <Pt x={CX} y={520 + 40} on={t > c ? 1 : 0} />
        {t > a && <Tx x={CX + 300} y={490} text="dos" size={64} color={ACCENT} />}
        {t > b && <Tx x={CX + 330} y={190} text="tête" size={64} color={ACCENT} />}
        {t > c && <Tx x={CX - 300} y={570} text="ventre" size={64} color={ACCENT} />}
      </Sc>
      <S at={a} f="pulse" v={0.3} /><S at={b} f="pulse" v={0.3} /><S at={c} f="pulse" v={0.3} />
    </>
  );
};
const B9 = () => {
  const { at } = useShot();
  const d = at(0, "dos");
  return (
    <Sc z={[1, 1.06]}>
      <Sol />
      <Perso who="tom" x={620} y={330} s={0.8} mouth="flat" arms="hold"><g transform="translate(150 170) scale(0.5)"><Telephone /></g></Perso>
      <Pop at={d - 0.3} x={680} y={170} s={0.6}><Bulle text="C'est pour mon dos." size={60} tail={-1} /></Pop>
      <Pop at={d + 0.4} x={1360} y={460} s={1}><Agenda text="RDV : le dos" /></Pop>
    </Sc>
  );
};
const B10 = () => {
  const { t, at } = useShot();
  const r = at(0, "reste");
  return (
    <Sc z={[1, 1.05]}>
      <Pop at={0.2} x={640} y={460} s={1.6}><Boite /></Pop>
      {t > 0.6 && <Tx x={640} y={640} text="le dos : soigné" size={70} />}
      <Fade at={r - 0.6}><G x={1300} y={460} s={0.7}><Tangle /></G><Tx x={1300} y={720} text="le reste…" size={70} color={ACCENT} /></Fade>
    </Sc>
  );
};
const B11 = () => {
  const { t, at } = useShot();
  const d = at(0, "difficile");
  const L = ["colère", "fuite", "alcool", "douleurs"];
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Perso who="tom" x={CX} y={330} s={0.8} mouth="flat" brows={t > d ? "angry" : "worried"} />
        {t < d && L.map((l, i) => <Pop key={l} at={0.2 + i * 0.5} x={i % 2 ? 1400 : 520} y={i < 2 ? 330 : 600}><Tx x={0} y={0} text={l} size={70} /></Pop>)}
        {t >= d && <Pop at={d} x={CX} y={190} r={-4}><g><rect x={-230} y={-80} width={460} height={120} rx={16} fill={PAPER} stroke={ACCENT} strokeWidth={8} /><Tx x={0} y={0} text="« difficile »" size={90} color={ACCENT} /></g></Pop>}
      </Sc>
      <S at={d} f="stamp" v={0.45} />
    </>
  );
};
const B12 = () => {
  const { t } = useShot();
  const a = t * 2.4;
  const bx = 960 + ease(t, 0.2, 3.2, -200, 200);
  return (
    <Sc z={[1, 1.05]}>
      <G x={CX} y={480} s={1.5}><Radar a={a} /></G>
      <G x={bx} y={520}><Perso who="tom" x={0} y={0} s={0.22} mouth="flat" walk={t * 8} /></G>
    </Sc>
  );
};
const B13 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1, 1.04]}>
      <Ink d="M300 600 H1620" width={7} />
      <G x={640} y={600}><Pile n={Math.round(ease(t, 0.2, 1.2, 1, 6))} /></G>
      <G x={1280} y={600}><Pile n={Math.round(ease(t, 0.2, 1.8, 1, 11))} /></G>
      <Tx x={640} y={690} text="hommes" size={64} /><Tx x={1280} y={690} text="femmes" size={64} />
      <Tx x={CX} y={790} text="Santé publique France, Baromètre santé 2021" size={36} color={GRIS} />
    </Sc>
  );
};
const B14 = () => {
  const { t, at } = useShot();
  const m = at(0, "masculins");
  const extra = Math.round(ease(t, m, m + 1.4, 0, 5));
  return (
    <>
      <Sc z={[1, 1.04]}>
        <Ink d="M300 600 H1620" width={7} />
        <G x={640} y={600}><Pile n={6} /></G>
        <G x={640} y={600 - 6 * 22}><Pile n={extra} color={ACCENT} /></G>
        <G x={1280} y={600}><Pile n={11} /></G>
        <Tx x={640} y={690} text="hommes" size={64} /><Tx x={1280} y={690} text="femmes" size={64} />
        {extra > 0 && <Tx x={330} y={380} text="+ colère, alcool, fuite" size={50} color={ACCENT} />}
        <Tx x={CX} y={790} text="Martin et coll., JAMA Psychiatry, 2013" size={36} color={GRIS} />
      </Sc>
      <S at={m} f="swish" v={0.3} />
    </>
  );
};
const B15 = () => {
  const { t, at } = useShot();
  const v = at(0, "vus");
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Tx x={CX} y={380} text="moins touchés" size={120} />
        <Ink d={`M${CX - 340} 380 L${CX + 340} 330`} p={ease(t, 0.9, 1.2)} color={ACCENT} width={14} />
        <Pop at={v - 0.4} x={CX} y={620} r={-2}><Tx x={0} y={0} text="moins vus" size={150} color={ACCENT} /></Pop>
      </Sc>
      <S at={0.9} f="scribble" v={0.35} /><S at={v - 0.4} f="stamp" v={0.4} />
    </>
  );
};
const B16 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1, 1.06]}>
      <Sol />
      <Tx x={CX} y={190} text="salle d'attente" size={70} color={GRIS} />
      {[0, 1, 2, 3, 4, 5].map((i) => <G key={i} x={420 + i * 220} y={680} s={0.9}><Chaise /></G>)}
      {[0, 2].map((i) => <Perso key={i} who="ines" x={400 + i * 220} y={420} s={0.5} sit mouth="flat" />)}
      {t > 4 && <Perso who="tom" x={400 + 5 * 220} y={420} s={0.5} sit mouth="flat" />}
      <Tx x={CX} y={900} text="Baromètre Santé publique France 2024" size={36} color={GRIS} />
    </Sc>
  );
};
const B17 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1.2, 1.4]}>
      <Perso who="tom" x={700} y={360} s={0.8} mouth="flat" brows="worried" />
      <G x={1300} y={500} s={1.8}><GaugeIcon v={ease(t, 0.2, 2, 88, 96) + Math.sin(t * 50) * 1.5} /></G>
    </Sc>
  );
};
const B18 = () => (
  <Sc z={[1, 1.03]}>
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={CX - 330 + i * 220} cy={330} r={80} fill={i < 3 ? ACCENT : PAPER} stroke={INK} strokeWidth={8} opacity={0.9} />)}
    <Tx x={CX} y={540} text="3 sur 4 sont des hommes" size={84} />
    <Tx x={CX} y={610} text="Santé publique France, bilan 2024" size={36} color={GRIS} />
    <Tx x={CX} y={740} text="3114 · gratuit · 24h/24" size={60} color={ACCENT} />
  </Sc>
);
const B19 = () => (
  <Sc z={[1, 1.05]}>
    <G x={CX} y={440} s={1.1}><Carte3114 /></G>
    <Tx x={CX} y={720} text="pas réservé aux urgences" size={70} />
  </Sc>
);
const B20 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1, 1.15]}>
      <G x={CX} y={480} s={2.6}><GaugeIcon v={97 + Math.sin(t * 55) * 2} /></G>
    </Sc>
  );
};
const B21 = () => {
  const { t, at } = useShot();
  const e = at(0, "enfant");
  return (
    <>
      <Sc z={[1, 1.12]}>
        {t < e - 0.3 ? (
          <>
            <Perso who="doc" x={620} y={330} s={0.75} mouth="flat" />
            <Perso who="ines" x={1300} y={330} s={0.75} mouth="flat" brows="worried" />
            <Sol />
          </>
        ) : (
          <G x={CX} y={480} s={1.6} r={Math.sin(t * 20) * 0.8}><Dessin kind="nuage" /></G>
        )}
      </Sc>
      <S at={e - 0.3} f="subboom" v={0.35} />
    </>
  );
};

const shots: Shot[] = [B0, B1, B2, B3, B4, B5, B6, B7, B8, B9, B10, B11, B12, B13, B14, B15, B16, B17, B18, B19, B20, B21].map((C, k) => ({
  C, i: ([4, 6, 7, 8, 15, 17].includes(k) ? "cut" : [9, 12, 18].includes(k) ? "page" : "fade") as Shot["i"],
}));
const T = (si: number, w?: string) => CARD + wt(VO, si, w);
const HUD: [number, number][] = [[T(0), 3], [T(6), -1], [T(8), 4], [T(18), -1], [T(20), 4]];
export const HActe2 = () => (
  <Chapter prefix="hommes" slug="acte2" VO={VO} shots={shots} card={["Acte 2", "Le signe n°4"]} gauge
    battery={[[0, null, 86], [3, null, 90], [17, null, 95], [18, null, -1], [20, null, 98]]}
    music="musique-hommes-acte2.mp3" musicVolume={0.08} mutes={[[15, 16], [17, 20]]}
    keywords={["alarme", "frein", "corps", "difficile", "radars", "vus", "trente-et-un", "quatorze", "sept"]}
    overlay={<CasesHud keys={HUD} />} />
);
export const HACTE2_S = chapterSeconds(VO, true);
