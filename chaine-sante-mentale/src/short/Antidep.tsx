// Short « Antidépresseurs : idées reçues » (sous-sujet dépression, v3 premium plein écran). Script : vo/antidep.txt.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, PillBottle, punch, RainCloud, Stamp, SunIcon, Talk } from "./vkit";
import { Burst } from "./fx";
import { timing } from "./voshort";
import { Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, Gauge, Pill, Scale, Shield } from "./depkit";
import VO from "../data/antidep.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const pp = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.15));

// 1 — Not "a drug that changes your personality"
const S1 = () => {
  const t = useT();
  const td = wt(0, "drogue") - 0.1;
  const tp = wt(0, "personnalite") - 0.1;
  const tf = tp + 0.7;
  const f = usePop(tf, 7);
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1.1, 1])} shake={t > tf && t < tf + 0.3 ? 10 : 0}>
        <Spot y={930} r={500} shadowY={1250} />
        <G x={CX} y={930} s={2.2}><PillBottle /></G>
        <G x={300} y={600} s={usePop(td, 9)} r={-8}><Label x={0} y={0} text="« drogue » ?" size={76} /></G>
        <G x={820} y={640} s={usePop(tp, 9)} r={8}><Label x={0} y={0} text="« personnalité » ?" size={70} /></G>
        {t >= tf && <G x={CX} y={1300} s={tween(f, [0, 1], [2, 1])} r={-6} o={Math.min(1, f * 3)}><Stamp text="FAUX" /></G>}
      </Cam>
      <Screen>
        <PTitle text="Les antidépresseurs" t={t} at={0} size={118} highlight="antidépresseurs" />
      </Screen>
      <Sfx at={td} file="pop2.wav" volume={0.4} />
      <Sfx at={tp} file="pop2.wav" volume={0.4} />
      <Sfx at={tf} file="stamp.wav" volume={0.6} />
    </>
  );
};

// 2 — They help the brain find a better balance
const S2 = () => {
  const t = useT();
  const te = wt(1, "equilibre") - 0.5;
  const tilt = tween(t, [te - 0.4, te + 0.6], [-18, 0]) + Math.sin(t * 4) * (t < te ? 2 : 0.5);
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.06])}>
        <Spot y={960} r={520} shadowY={1120} />
        <G x={CX} y={980} s={1.5}><Scale tilt={tilt} /></G>
        <G x={CX} y={560} s={usePop(te + 0.4, 9) * 1.2}><SunIcon /></G>
      </Cam>
      <Screen>
        <PTitle text="un meilleur équilibre" t={t} size={115} highlight="équilibre" />
      </Screen>
      <Sfx at={te - 0.4} file="creak.wav" volume={0.35} />
      <Sfx at={te + 0.4} file="chime.wav" volume={0.4} />
    </>
  );
};

// 3 — Not right away: often 2 to 4 weeks
const S3 = () => {
  const t = useT();
  const td = wt(2, "deux") - 0.1;
  const u = tween(t, [td - 0.2, td + 1.4], [0, 1]);
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        <G x={CX} y={720} s={2}><Calendar marks={Math.floor(u * 6)} /></G>
        <rect x={140} y={1100} width={800} height={90} rx={45} fill={PAPER} stroke={INK} strokeWidth={8} />
        <rect x={152} y={1112} width={776 * u} height={66} rx={33} fill={ACCENT} />
        {[1, 2, 3, 4].map((w) => (
          <Label key={w} x={140 + (w * 800) / 4 - 40} y={1270} text={`S${w}`} size={52} color={w / 4 <= u + 0.01 ? ACCENT : GREY} />
        ))}
        <G x={CX} y={1380} s={usePop(td, 9)}><Label x={0} y={0} text="2 à 4 semaines" size={86} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="pas tout de suite" t={t} size={130} />
      </Screen>
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={td - 0.2 + i * 0.4} file="tick.wav" volume={0.3} />
      ))}
      <Sfx at={td} file="pop.wav" volume={0.4} />
    </>
  );
};

// 4 — Side effects at first, often temporary
const S4 = () => {
  const t = useT();
  const te = wt(3, "effets") - 0.1;
  const tp = wt(3, "passagers") - 0.1;
  const fade = tween(t, [tp, tp + 0.8], [1, 0.15]);
  const fx = [[220, 640], [860, 620], [200, 1150], [880, 1170]];
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.06])}>
        <Spot y={900} r={460} shadowY={1240} />
        <G x={CX} y={900} s={2.4}><Head eyes="open" brows={t > tp + 0.5 ? "relaxed" : "worried"} mouth={t > tp + 0.5 ? "smile" : "wavy"} /></G>
        {fx.map(([x, y], i) => (
          <G key={i} x={x} y={y} s={pp(t, te + i * 0.12) * (1 + 0.1 * Math.sin(t * 9 + i))} o={fade}>
            <Ink d="M-50 0 q12 -40 25 0 t25 0 t25 0 t25 0" width={9} color={ACCENT} />
          </G>
        ))}
        <G x={CX} y={1340} s={usePop(tp, 9)}><Label x={0} y={0} text="souvent passagers" size={82} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="effets secondaires" t={t} size={120} />
      </Screen>
      <Sfx at={te} file="glitch.wav" volume={0.3} />
      <Sfx at={tp + 0.5} file="puff.wav" volume={0.4} />
    </>
  );
};

// 5 — The trap: stopping as soon as you feel better
const S5 = () => {
  const t = useT();
  const tm = wt(4, "mieux") - 0.2;
  const back = tween(t, [tm + 0.5, tm + 1.0], [0, 1]);
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1.1, 1])} shake={t < 0.3 ? 12 : 0}>
        <Spot y={1000} r={460} shadowY={1330} />
        <G x={CX} y={1000} s={2.4}><Head eyes="open" brows={back > 0.5 ? "worried" : "relaxed"} mouth={back > 0.5 ? "flat" : "smile"} /></G>
        <G x={290} y={600} s={usePop(tm - 0.3, 9) * 1.2} r={-10}>
          <PillBottle />
          <Ink d="M-120 -140 L120 160 M120 -140 L-120 160" width={16} color={ACCENT} p={draw(t, tm, 0.2)} />
        </G>
        <G x={780} y={640 - (1 - back) * 600} s={1.3} o={back}><RainCloud t={t} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.55} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={tm} file="whip.wav" volume={0.4} />
      <Sfx at={tm + 0.5} file="drone.wav" volume={0.3} />
    </>
  );
};

// 6 — Continue several months after improvement, to avoid relapse
const S6 = () => {
  const t = useT();
  const tm = wt(5, "mois") - 0.1;
  const tr = wt(5, "rechute") - 0.2;
  const u = tween(t, [0.2, tm + 1], [0, 1]);
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1, 1.05])}>
        <Ink d="M120 800 H960" width={10} color={GREY} />
        <Ink d="M120 800 H960" width={12} color={ACCENT} p={u} />
        <G x={230} y={800} s={usePop(0.2, 9) * 1.4}><Ink d="M0 -40 l14 28 l30 4 l-22 22 l6 30 l-28 -14 l-28 14 l6 -30 l-22 -22 l30 -4 z" width={7} color={ACCENT} fill={ACCENT} /></G>
        <Label x={260} y={920} text="ça va mieux" size={70} />
        <Label x={680} y={710} text="plusieurs mois" size={84} color={ACCENT} o={draw(t, tm, 0.15)} />
        <Spot y={1150} r={340} shadowY={1350} />
        <G x={CX} y={1150} s={usePop(tr, 9) * 1.4}><Shield /></G>
        <Label x={CX} y={1400} text="contre la rechute" size={66} o={draw(t, tr + 0.2, 0.15)} />
        <Burst x={CX} y={1150} t={t} at={tr} r={260} n={12} color={ACCENT} stars seed="a6" />
      </Cam>
      <Screen>
        <PTitle text="on continue" t={t} size={145} highlight="continue" />
      </Screen>
      <Sfx at={0.2} file="pop.wav" volume={0.35} />
      <Sfx at={tr} file="brick.wav" volume={0.45} />
    </>
  );
};

// 7 — Never stop abruptly alone: taper down with your doctor
const S7 = () => {
  const t = useT();
  const tc = wt(6, "coup") - 0.2;
  const td = wt(6, "diminue") - 0.2;
  const steps = "M560 640 h80 v90 h80 v90 h80 v90 h80 v90 h80";
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        <G o={draw(t, tc - 0.3, 0.15)}>
          <Ink d="M120 640 H360 V1130" width={10} />
          <Label x={240} y={1220} text="d'un coup" size={64} color={GREY} />
          <Ink d="M120 560 L420 860 M420 560 L120 860" width={16} color={ACCENT} p={draw(t, tc + 0.2, 0.2)} />
        </G>
        <Ink d={steps} width={10} color={ACCENT} p={draw(t, td, 0.8)} />
        <Label x={780} y={1220} text="petit à petit" size={64} color={ACCENT} o={draw(t, td + 0.3, 0.15)} />
        <G x={CX} y={1370} s={usePop(td + 0.4, 9) * 0.8}><Doctor /></G>
      </Cam>
      <Screen>
        <PTitle text="jamais d'un coup" t={t} size={130} highlight="jamais" />
      </Screen>
      <Sfx at={tc + 0.2} file="scribble.wav" volume={0.4} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={td + i * 0.2} file={`ding${(i % 3) + 1}.wav`} volume={0.3} />
      ))}
    </>
  );
};

// 8 — Not always needed: depends on intensity
const S8 = () => {
  const t = useT();
  const ti = wt(7, "intensite") - 0.4;
  const v = tween(t, [ti - 0.2, ti + 1.2], [0.1, 0.85]) + 0.04 * Math.sin(t * 6);
  return (
    <>
      <Cam z={tween(t, [0, 4], [1, 1.06])}>
        <Spot y={950} r={520} shadowY={1200} />
        <G x={CX} y={1000} s={1.8}><Gauge v={v} labels={["légère", "", "sévère"]} /></G>
        <G x={CX} y={1320} s={usePop(ti, 9)}><Label x={0} y={0} text="selon l'intensité" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="pas toujours utiles" t={t} size={120} />
      </Screen>
      <Sfx at={ti - 0.2} file="riser.wav" volume={0.25} />
      <Sfx at={ti} file="pop2.wav" volume={0.4} />
    </>
  );
};

// 9 — Often work better with psychotherapy
const S9 = () => {
  const t = useT();
  const tp = wt(8, "psychotherapie") - 0.2;
  const m = tween(t, [tp, tp + 0.5], [0, 1]);
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <Spot y={880} r={520} shadowY={1180} />
        <G x={tween(m, [0, 1], [220, 360])} y={880} s={2.2}><Pill /></G>
        <G x={tween(m, [0, 1], [820, 720])} y={880} s={1.5 * pp(t, tp - 0.3)}><Talk /></G>
        <Label x={CX} y={900} text="+" size={150} color={ACCENT} o={m} />
        <G x={CX} y={1300} s={usePop(tp + 0.5, 8) * 1.2}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <Burst x={CX} y={880} t={t} at={tp + 0.5} r={360} n={14} color={ACCENT} stars seed="a9" />
      </Cam>
      <Screen>
        <PTitle text="mieux, ensemble" t={t} size={135} highlight="ensemble" />
      </Screen>
      <Sfx at={tp} file="whoosh.wav" volume={0.35} />
      <Sfx at={tp + 0.5} file="sparkle.wav" volume={0.4} />
    </>
  );
};

// 10 — A question? Your doctor or pharmacist
const S10 = () => {
  const t = useT();
  const tm = wt(9, "medecin") - 0.1;
  const tp = wt(9, "pharmacien") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 4.5], [1, 1.05])}>
        <Spot x={300} y={950} r={360} shadowY={1180} />
        <Spot x={780} y={950} r={360} shadowY={1180} />
        <G x={CX} y={590} s={usePop(0.2, 8)}><Label x={0} y={0} text="?" size={220} color={ACCENT} /></G>
        <G x={300} y={950} s={usePop(tm, 9) * 1.5}><Doctor /></G>
        <G x={780} y={950} s={usePop(tp, 9) * 1.5}>
          <Head eyes="open" brows="relaxed" mouth="smile" alive={false} />
          <Ink d="M-30 -150 h60 M0 -180 v60" width={12} color="#3a9a5b" />
        </G>
        <Label x={300} y={1260} text="médecin" size={74} o={draw(t, tm + 0.1, 0.15)} />
        <Label x={780} y={1260} text="pharmacien" size={74} o={draw(t, tp + 0.1, 0.15)} />
      </Cam>
      <Screen>
        <PTitle text="un doute ?" t={t} size={150} highlight="doute" />
      </Screen>
      <Sfx at={0.2} file="pop.wav" volume={0.4} />
      <Sfx at={tm} file="ding1.wav" volume={0.4} />
      <Sfx at={tp} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "personnalite") - 0.1} seed="a11" />;

export const ANTIDEP_SECONDS = VO.duration + TAIL;
export const ShortAntidep = () => (
  <PremiumShort
    VO={VO}
    voice="vo-antidep.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["drogue", "personnalite", "equilibre", "semaines", "effets", "passagers", "piege", "arreter", "mieux", "mois", "rechute", "coup", "diminue", "medecin", "intensite", "psychotherapie", "pharmacien"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "circle" }, { C: S6, r: "top" },
      { C: S7, r: "corner" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
