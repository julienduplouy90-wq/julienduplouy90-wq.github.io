// Short « Manie et hypomanie : se sentir trop bien » (sous-sujet bipolarité, v3 premium calme). Script : vo/manie.txt.
// Règle (retour utilisateur) : pas d'éclats ni d'apparitions rapides en arrière-plan ; les mouvements sont amples et lents.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, Clock, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bulb, Capsule, Card, Label, punch, RainCloud, Rocket } from "./vkit";
import { Mark, People, timing } from "./voshort";
import { Bubble, Doctor, Moon } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, EndShotP, Gauge, wavePath } from "./depkit";
import VO from "../data/manie.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.5) => tween(t, [a, a + d], [0, 1]);

// 1 — Not only depression
const S1 = () => {
  const t = useT();
  const td = wt(0, "depression") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.08, 1])}>
        <Spot y={1030} r={520} shadowY={1330} />
        <G x={CX} y={1030} s={2.5}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={500 - (1 - ease(t, td)) * 80} s={1.4} o={ease(t, td)}><RainCloud t={t} /></G>
        <G x={840} y={780} s={usePop(0.4, 9)} r={8}><Label x={0} y={0} text="pas que ça…" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="Trouble bipolaire" t={t} at={0} size={135} highlight="bipolaire" />
      </Screen>
      <Sfx at={td} file="drone.wav" volume={0.2} />
      <Sfx at={0.4} file="pop.wav" volume={0.35} />
    </>
  );
};

// 2 — Excitation phases: mania, or hypomania (milder)
const S2 = () => {
  const t = useT();
  const te = wt(1, "excitation") - 0.2;
  const th = wt(1, "hypomanie") - 0.2;
  const v = t < th ? tween(t, [te, te + 0.8], [0.2, 0.93]) : tween(t, [th, th + 0.8], [0.93, 0.62]);
  return (
    <>
      <Cam z={tween(t, [0, 4.4], [1, 1.06])}>
        <Spot y={1000} r={520} shadowY={1130} />
        <G x={CX} y={1050} s={1.7}><Gauge v={v + 0.015 * Math.sin(t * 5)} labels={["calme", "hypomanie", "manie"]} /></G>
        <G x={CX} y={1300} o={ease(t, th + 0.3, 0.3)}><Label x={0} y={0} text="(plus légère)" size={64} /></G>
      </Cam>
      <Screen>
        <PTitle text="l'excitation" t={t} size={150} highlight="excitation" />
      </Screen>
      <Sfx at={te} file="riser.wav" volume={0.3} />
      <Sfx at={th} file="whoosh.wav" volume={0.3} />
    </>
  );
};

// 3 — Three hours of sleep, and feeling great
const S3 = () => {
  const t = useT();
  const tt = wt(2, "trois") - 0.15;
  const tf = wt(2, "forme") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.05])}>
        <G x={300} y={620} s={usePop(tt, 9) * 1.2}><Clock time="03:00" /></G>
        <G x={810} y={600} s={1.1 * usePop(0.2, 9)}><Moon /></G>
        <Spot y={960} r={440} shadowY={1220} />
        <G x={CX} y={960} s={2.1}><Head eyes="wide" brows="relaxed" mouth={t > tf ? "smile" : "flat"} /></G>
        <G x={CX} y={1340} s={usePop(tf, 9) * 0.8}><Battery level={tween(t, [tf, tf + 0.6], [2, 4])} /></G>
      </Cam>
      <Screen>
        <PTitle text="3 h de sommeil" t={t} size={140} highlight="3 h" />
      </Screen>
      <Sfx at={tt} file="tick.wav" volume={0.35} />
      <Sfx at={tf} file="ding2.wav" volume={0.4} />
    </>
  );
};

// 4 — Racing ideas, talking very fast, can't sit still
const S4 = () => {
  const t = useT();
  const ti = wt(3, "idees") - 0.2;
  const tv = wt(3, "vite") - 0.2;
  const orbit = (k: number) => t * 1.6 + (k * Math.PI * 2) / 3;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1, 1.06])}>
        <Spot y={920} r={480} shadowY={1250} />
        <G x={CX + Math.sin(t * 7) * (t > tv ? 8 : 0)} y={920} s={2.2}><Head eyes="wide" brows="relaxed" mouth={t > tv ? "o" : "smile"} /></G>
        {[0, 1, 2].map((k) => (
          <G key={k} x={CX + Math.cos(orbit(k)) * 360} y={880 + Math.sin(orbit(k)) * 300} s={ease(t, ti + k * 0.25, 0.4)}>
            <Bulb />
          </G>
        ))}
        {[0, 1, 2].map((k) => (
          <Ink key={k} d={`M${760 + k * 30} ${900 + (k - 1) * 60} h${70 + k * 20}`} width={9} color={ACCENT} p={ease(t, tv + k * 0.1, 0.25)} />
        ))}
      </Cam>
      <Screen>
        <PTitle text="ça va trop vite" t={t} size={140} highlight="vite" />
      </Screen>
      <Sfx at={ti} file="sparkle.wav" volume={0.25} />
      <Sfx at={tv} file="whip.wav" volume={0.35} />
    </>
  );
};

// 5 — Ten projects at once
const S5 = () => {
  const t = useT();
  const td = wt(4, "dix") - 0.2;
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        <Spot y={950} r={460} shadowY={1260} />
        <G x={CX} y={950 - ease(t, 0.1, 1.6) * 80} s={3} r={20}><Rocket /></G>
        <G x={CX} y={1330} s={usePop(td, 9)}><Label x={0} y={0} text="× 10 projets" size={110} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="dix projets" t={t} size={150} highlight="dix" />
      </Screen>
      <Sfx at={0.1} file="whoosh.wav" volume={0.35} />
      <Sfx at={td} file="pop2.wav" volume={0.4} />
    </>
  );
};

// 6 — Spending without counting, taking risks
const S6 = () => {
  const t = useT();
  const td = wt(5, "depense") - 0.2;
  const tr = wt(5, "risques") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1, 1.05])}>
        <Spot y={760} r={420} shadowY={960} />
        <G x={CX} y={760} s={2.1 * usePop(td, 9)} r={-6}><Card /></G>
        {[0, 1, 2, 3].map((k) => {
          const u = ((t - td) * 0.5 + k / 4) % 1;
          return t > td ? <Label key={k} x={CX - 260 + k * 170} y={640 - u * 260} text="€" size={90} color={ACCENT} o={Math.sin(u * Math.PI)} /> : null;
        })}
        <G x={CX} y={1200} s={usePop(tr, 9) * 2.4}><Bolt /></G>
      </Cam>
      <Screen>
        <PTitle text="sans compter" t={t} size={145} highlight="compter" />
      </Screen>
      <Sfx at={td} file="pop2.wav" volume={0.4} />
      <Sfx at={tr} file="whip.wav" volume={0.35} />
    </>
  );
};

// 7 — The trap: feeling so good that you don't see the problem
const S7 = () => {
  const t = useT();
  const tb = wt(6, "bien") - 0.2;
  const tp = wt(6, "probleme") - 0.2;
  const q = usePop(tp, 8);
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1.08, 1])}>
        <G x={CX} y={600} s={usePop(tb, 9)}><Bubble text="Je vais super bien !" w={680} size={70} tail={0} /></G>
        <Spot y={1060} r={480} shadowY={1380} />
        <G x={CX} y={1060} s={2.6}><Head eyes="closed" brows="relaxed" mouth="smile" /></G>
        {q > 0 && <G x={880} y={1120} s={q} r={12}><Mark text="?" size={240} /></G>}
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={tb} file="pop.wav" volume={0.35} />
      <Sfx at={tp} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 8 — Loved ones often notice the change first
const S8 = () => {
  const t = useT();
  const tp = wt(7, "proches") - 0.2;
  const tc = wt(7, "changement") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <Spot x={300} y={1000} r={380} shadowY={1240} />
        <G x={300} y={1000} s={2.2 * usePop(tp, 9)}><People /></G>
        <G x={790} y={1000} s={1.6}><Head eyes="wide" brows="relaxed" mouth="smile" /></G>
        <G x={330} y={690} s={usePop(tc, 9)}><Bubble text="Tu as changé…" w={430} size={60} tail={-1} /></G>
      </Cam>
      <Screen>
        <PTitle text="les proches le voient" t={t} size={115} highlight="proches" />
      </Screen>
      <Sfx at={tp} file="pop.wav" volume={0.35} />
      <Sfx at={tc} file="whisper.wav" volume={0.35} />
    </>
  );
};

// 9 — These phases last days, sometimes weeks
const S9 = () => {
  const t = useT();
  const tj = wt(8, "jours") - 0.2;
  const ts = wt(8, "semaines") - 0.2;
  const marks = Math.min(6, Math.floor(tween(t, [tj, ts + 0.8], [0, 6.99])));
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1, 1.05])}>
        <Spot y={880} r={460} shadowY={1160} />
        <G x={CX} y={880} s={2.3}><Calendar marks={marks} /></G>
        <G x={300} y={1320} o={ease(t, tj, 0.3)}><Label x={0} y={0} text="des jours" size={76} /></G>
        <G x={790} y={1320} o={ease(t, ts, 0.3)}><Label x={0} y={0} text="des semaines" size={76} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça dure" t={t} size={150} highlight="dure" />
      </Screen>
      <Sfx at={tj} file="tick.wav" volume={0.3} />
      <Sfx at={ts} file="tick.wav" volume={0.3} />
    </>
  );
};

// 10 — A psychiatrist can diagnose; treatment helps stabilise mood
const S10 = () => {
  const t = useT();
  const tp = wt(9, "psychiatre") - 0.2;
  const tt = wt(9, "traitement") - 0.2;
  const ts = wt(9, "stabiliser") - 0.3;
  const calm = tween(t, [ts, ts + 1.2], [0, 1]);
  const d = wavePath(120, 960, 1150, (u) => 150 * (1 - calm * Math.min(1, u * 1.6)), 2.5, 1);
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1, 1.04])}>
        <Spot x={300} y={760} r={340} shadowY={960} />
        <G x={300} y={760} s={1.5 * usePop(tp, 9)}><Doctor /></G>
        <G x={790} y={760} s={1.7 * usePop(tt, 9)}><Capsule /></G>
        <Ink d={d} width={11} color={calm > 0.5 ? ACCENT : GREY} p={ease(t, 0.2, 1)} />
        <G x={CX} y={1330} o={ease(t, ts + 0.6, 0.3)}><Label x={0} y={0} text="humeur plus stable" size={70} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça se soigne" t={t} size={145} highlight="soigne" />
      </Screen>
      <Sfx at={tp} file="ding1.wav" volume={0.4} />
      <Sfx at={tt} file="ding2.wav" volume={0.4} />
      <Sfx at={ts} file="chime.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "signe") - 0.1} seed="m11" />;

export const MANIE_SECONDS = VO.duration + TAIL;
export const ShortManie = () => (
  <PremiumShort
    VO={VO}
    voice="vo-manie.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["bipolaire", "depression", "excitation", "manie", "hypomanie", "trois", "forme", "idees", "vite", "dix", "depense", "risques", "piege", "probleme", "proches", "changement", "semaines", "psychiatre", "traitement", "stabiliser"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "bottom" }, { C: S6, r: "top" },
      { C: S7, r: "circle" }, { C: S8, r: "corner" }, { C: S9, r: "bottom" }, { C: S10, r: "diag" }, { C: S11, r: "circle" },
    ]}
  />
);
