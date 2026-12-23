// Short « La dépression chez les hommes » (sous-sujet dépression, v3 premium plein écran). Script : vo/hommes.txt.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Body, Clock, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, SunIcon, Talk } from "./vkit";
import { Burst } from "./fx";
import { Laptop, timing } from "./voshort";
import { Bubble, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, Bottle, EndShotP, Gauge, Row, Steam, Tear, Zip } from "./depkit";
import VO from "../data/hommes.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);

// 1 — Not always sadness
const S1 = () => {
  const t = useT();
  const tt = wt(0, "tristesse") - 0.1;
  const x = usePop(tt + 0.25, 8);
  return (
    <>
      <Cam z={tween(t, [0, 4.5], [1.12, 1])}>
        <Spot y={900} r={560} shadowY={1320} />
        <G x={CX} y={900} s={3}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX + 110} y={1010 + tween(t, [tt, tt + 1.2], [0, 140])} s={1.6} o={draw(t, tt - 0.4, 0.2)}><Tear /></G>
        {x > 0 && <G x={CX} y={900} s={x}><Ink d="M-330 -330 L330 330 M330 -330 L-330 330" width={24} color={ACCENT} p={draw(t, tt + 0.25, 0.25)} /></G>}
        <G x={860} y={560} s={usePop(tt + 0.45, 8)} r={12}><Label x={0} y={0} text="pas toujours" size={70} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="Chez les hommes" t={t} at={0} size={130} highlight="hommes" />
      </Screen>
      <Sfx at={tt - 0.4} file="pop.wav" volume={0.35} />
      <Sfx at={tt + 0.25} file="whip.wav" volume={0.45} />
    </>
  );
};

// 2 — Anger, irritability
const S2 = () => {
  const t = useT();
  const tc = wt(1, "colere") - 0.1;
  const ti = wt(1, "irritabilite") - 0.1;
  const angry = t >= tc;
  return (
    <>
      <Cam z={punch(t, 0.03)} shake={angry ? 5 : 0}>
        <Spot y={900} r={520} shadowY={1300} />
        <G x={CX} y={900} s={2.8}>
          <Head eyes="wide" brows="none" mouth={angry ? "wavy" : "flat"} blush={angry ? 1 : 0} />
          {angry && <Ink d="M-70 -66 L-16 -48 M16 -48 L70 -66" width={9} />}
        </G>
        {angry && <G x={CX} y={590} s={2}><Steam t={t} /></G>}
        {[[220, 620, -14], [860, 640, 18], [200, 1180, 10], [880, 1160, -12]].map(([x, y, r], i) => (
          <G key={i} x={x} y={y} r={r + Math.sin(t * 20 + i) * 6} s={usePopSafe(t, tc + i * 0.12) * 1.5}><Bolt /></G>
        ))}
        <G x={CX} y={1300} s={usePop(ti, 8)}><Label x={0} y={0} text="irritabilité" size={80} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la colère" t={t} size={150} highlight="colère" />
        <Flash t={t} at={tc} strength={0.3} />
      </Screen>
      <Sfx at={tc} file="boom.wav" volume={0.4} />
      <Sfx at={tc + 0.1} file="puff.wav" volume={0.4} />
      <Sfx at={ti} file="glitch.wav" volume={0.3} />
    </>
  );
};
const usePopSafe = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.15));

// 3 — Refuge in work, never stopping
const S3 = () => {
  const t = useT();
  const ta = wt(2, "arreter") - 0.2;
  const hh = Math.floor(t * 6) % 12;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.08])} shake={2}>
        <G x={CX} y={650} s={1.2}><Clock time={`${String(8 + hh).padStart(2, "0")}:${String((t * 300) % 60 | 0).padStart(2, "0")}`} red={t > ta} /></G>
        <Spot y={1080} r={460} shadowY={1330} />
        <G x={CX} y={1100} s={1.5}><Laptop /></G>
        <G x={CX} y={930} s={1.2}><Head eyes="wide" brows="worried" mouth="flat" sweat={1} /></G>
        {[0, 1, 2, 3, 4].map((i) => (
          <G key={i} x={150 + (i % 2) * 780} y={900 + i * 90 - ((t * 200 + i * 80) % 300)} o={0.6}>
            <Ink d="M-50 -60 h100 v120 h-100 z M-30 -30 h60 M-30 0 h60 M-30 30 h40" width={6} fill={PAPER} />
          </G>
        ))}
      </Cam>
      <Screen>
        <PTitle text="sans s'arrêter" t={t} size={135} highlight="arrêter" />
      </Screen>
      {[0.2, 0.7, 1.2, 1.7, 2.2].map((a) => (
        <Sfx key={a} at={a} file="type.wav" volume={0.25} />
      ))}
      <Sfx at={0.05} file="tick.wav" volume={0.3} />
    </>
  );
};

// 4 — Drinking, risks, driving too fast
const S4 = () => {
  const t = useT();
  const tb = wt(3, "boire") - 0.1;
  const tr = wt(3, "risques") - 0.1;
  const tv = wt(3, "vite") - 0.3;
  const v = tween(t, [tv, tv + 0.6], [0.2, 0.97]);
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={250} y={640} s={usePop(tb, 9) * 1.2} r={-8}><Bottle /></G>
        <G x={800} y={620} s={usePop(tr, 9) * 2} r={10 + Math.sin(t * 18) * 5}><Bolt /></G>
        <Label x={250} y={860} text="boire plus" size={64} o={draw(t, tb, 0.15)} />
        <Label x={800} y={860} text="risques" size={64} color={ACCENT} o={draw(t, tr, 0.15)} />
        <G x={CX} y={1250} s={1.3 * usePop(tv - 0.2, 9)}><Gauge v={v} labels={["lent", "", "trop vite"]} /></G>
        {[0, 1, 2, 3].map((i) => (
          <Ink key={i} d={`M${-200 + ((t * 1600 + i * 300) % 1500)} ${1060 + i * 30} h160`} width={6} color={GREY} opacity={t > tv ? 0.7 : 0} />
        ))}
      </Cam>
      <Screen>
        <PTitle text="prendre des risques" t={t} size={115} highlight="risques" />
      </Screen>
      <Sfx at={tb} file="pop2.wav" volume={0.4} />
      <Sfx at={tr} file="whip.wav" volume={0.4} />
      <Sfx at={tv} file="riser.wav" volume={0.3} />
      <Sfx at={tv + 0.5} file="whoosh.wav" volume={0.45} />
    </>
  );
};

// 5 — Back, head, belly… never the mood
const S5 = () => {
  const t = useT();
  const zones = [
    { w: "tete", x: CX + 150, y: 560, lx: 860, ly: 470, label: "tête" },
    { w: "dos", x: CX - 80, y: 880, lx: 210, ly: 880, label: "dos" },
    { w: "ventre", x: CX + 40, y: 1010, lx: 870, ly: 1060, label: "ventre" },
  ].map((z) => ({ ...z, at: wt(4, z.w) - 0.1 }));
  const tm = wt(4, "moral") - 0.15;
  return (
    <>
      <Cam z={tween(t, [0, 4], [1, 1.06])}>
        <Spot y={900} r={500} shadowY={1330} />
        <G x={CX} y={600} s={1.5}><Head eyes="open" brows="worried" mouth="wavy" /></G>
        <G x={CX} y={600} s={1.5}><Body /></G>
        {zones.map((z, i) => (
          <G key={i} o={draw(t, z.at, 0.1)}>
            <G x={z.x} y={z.y} s={1 + 0.15 * Math.sin(t * 14)}>
              <Ink d="M-60 0 l20 -24 l20 24 l20 -24 l20 24 l20 -24" width={9} color={ACCENT} />
            </G>
            <Label x={z.lx} y={z.ly} text={z.label} size={70} color={ACCENT} />
          </G>
        ))}
        <G x={800} y={1240} s={usePop(tm, 8)} r={-4}>
          <Label x={0} y={0} text="le moral ?" size={84} />
          <Ink d="M-200 -20 L200 6" width={12} color={ACCENT} p={draw(t, tm + 0.3, 0.2)} />
        </G>
      </Cam>
      <Screen>
        <PTitle text="mal partout" t={t} size={140} />
      </Screen>
      {zones.map((z) => (
        <Sfx key={z.w} at={z.at} file="thump.wav" volume={0.4} />
      ))}
      <Sfx at={tm + 0.3} file="scribble.wav" volume={0.4} />
    </>
  );
};

// 6 — The trap: "a man doesn't complain"
const S6 = () => {
  const t = useT();
  const tp = wt(5, "plaint") - 0.3;
  const z = usePop(tp + 0.3, 8);
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1.1, 1])} shake={t < 0.3 ? 12 : 0}>
        <G x={CX} y={620} s={usePop(0.35, 9)}><Bubble text="« un homme, ça ne se plaint pas »" w={880} size={62} tail={0} /></G>
        <Spot y={1060} r={460} shadowY={1380} />
        <G x={CX} y={1060} s={2.6}>
          <Head eyes="open" brows="worried" mouth="flat" />
          {z > 0 && <G y={44} s={z * 1.3}><Zip /></G>}
        </G>
        <Burst x={CX} y={1180} t={t} at={tp + 0.3} r={260} n={10} color={ACCENT} seed="h6" />
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.55} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={0.35} file="pop.wav" volume={0.4} />
      <Sfx at={tp + 0.3} file="click.wav" volume={0.55} />
    </>
  );
};

// 7 — Men consult less, and later
const S7 = () => {
  const t = useT();
  const tm = wt(6, "moins") - 0.1;
  const tt = wt(6, "tard") - 0.1;
  const u = tween(t, [0.3, 3], [0, 0.45]);
  const path = "M160 1330 C 500 1300, 900 1200, 700 1000 S 200 800, 520 640";
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
        <Ink d={path} width={12} color={GREY} />
        <Ink d={path} width={12} color={ACCENT} p={u} />
        <G x={540} y={560} s={0.9}><Doctor /></G>
        <G x={200 + u * 900} y={1260 - u * 200} s={0.65}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={250} y={760} s={usePop(tm, 9)} r={-6}><Label x={0} y={0} text="moins" size={90} color={ACCENT} /></G>
        <G x={850} y={820} s={usePop(tt, 9)} r={8}><Label x={0} y={0} text="plus tard" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="ils consultent…" t={t} size={130} />
      </Screen>
      <Sfx at={tm} file="pop2.wav" volume={0.4} />
      <Sfx at={tt} file="pop2.wav" volume={0.4} />
      <Sfx at={0.3} file="creak.wav" volume={0.25} />
    </>
  );
};

// 8 — Asking for help is courage, not weakness
const S8 = () => {
  const t = useT();
  const tc = wt(7, "courage") - 0.1;
  const tf = wt(7, "faiblesse") - 0.1;
  const c = usePop(tc, 8);
  return (
    <>
      <Cam z={punch(t, 0.02) * tween(t, [0, 4], [1, 1.05])}>
        <Spot y={780} r={480} shadowY={1060} />
        <G x={CX} y={780} s={2.3}><Head eyes="open" brows="relaxed" mouth={t > tc ? "smile" : "flat"} /></G>
        <G x={CX} y={1130} s={c * 1.1}>
          <rect x={-280} y={-80} width={560} height={140} rx={24} fill={PAPER} stroke={ACCENT} strokeWidth={10} />
          <Label x={0} y={30} text="courage" size={100} color={ACCENT} />
        </G>
        <G x={CX} y={1320} o={draw(t, tf, 0.15)}>
          <Label x={0} y={0} text="faiblesse" size={74} color={GREY} />
          <Ink d="M-180 -20 L180 6" width={12} color={INK} p={draw(t, tf + 0.3, 0.2)} />
        </G>
        <Burst x={CX} y={1130} t={t} at={tc} r={340} n={14} color={ACCENT} stars seed="h8" />
      </Cam>
      <Screen>
        <PTitle text="demander de l'aide" t={t} size={115} highlight="aide" />
      </Screen>
      <Sfx at={tc} file="sparkle.wav" volume={0.4} />
      <Sfx at={tc} file="subboom.wav" volume={0.35} />
      <Sfx at={tf + 0.3} file="scribble.wav" volume={0.4} />
    </>
  );
};

// 9 — Talking to a doctor is already starting to get better
const S9 = () => {
  const t = useT();
  const tm = wt(8, "mieux") - 0.3;
  const sunP = usePop(tm, 9);
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.06])}>
        <Spot x={300} y={860} r={360} shadowY={1150} />
        <Spot x={790} y={860} r={360} shadowY={1150} />
        <G x={290} y={860} s={1.6}><Head eyes="open" brows="worried" mouth={t > tm ? "smile" : "flat"} /></G>
        <G x={790} y={860} s={1.6}><Doctor /></G>
        <G x={CX} y={590} s={usePop(0.3, 9) * 1.2}><Talk /></G>
        <Ink d={`M150 1330 ${Array.from({ length: 8 }).map((_, k) => `L${150 + (k + 1) * 100} ${1330 - (k + 1) * 22 - (k % 2) * 30}`).join(" ")}`} width={12} color={ACCENT} p={draw(t, tm - 0.4, 0.8)} />
        <G x={950} y={1100} s={sunP}><SunIcon /></G>
      </Cam>
      <Screen>
        <PTitle text="en parler" t={t} size={150} highlight="parler" />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={0.4} />
      <Sfx at={tm} file="chime.wav" volume={0.45} />
    </>
  );
};

// 10 — It can be treated: psychotherapy, sometimes treatment
const S10 = () => {
  const t = useT();
  const tp = wt(9, "psychotherapie") - 0.1;
  const tt = wt(9, "traitement") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        <Spot y={1180} r={360} />
        <Row t={t} at={tp} y={620} label="psychothérapie" I={() => <Talk />} />
        <Row t={t} at={tt} y={900} label="parfois un traitement" I={() => <Capsule />} />
        <G x={CX} y={1200} s={usePop(tt + 0.5, 9) * 1.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <Burst x={CX} y={1200} t={t} at={tt + 0.5} r={260} n={12} color={ACCENT} stars seed="h10" />
      </Cam>
      <Screen>
        <PTitle text="ça se soigne" t={t} size={140} highlight="soigne" />
      </Screen>
      <Sfx at={tp + 0.05} file="ding1.wav" volume={0.4} />
      <Sfx at={tt + 0.05} file="ding2.wav" volume={0.4} />
      <Sfx at={tt + 0.5} file="sparkle.wav" volume={0.35} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "reconnait") - 0.1} seed="h11" />;

export const HOMMES_SECONDS = VO.duration + TAIL;
export const ShortHommes = () => (
  <PremiumShort
    VO={VO}
    voice="vo-hommes.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["hommes", "tristesse", "colere", "irritabilite", "travail", "arreter", "boire", "risques", "vite", "moral", "piege", "plaint", "moins", "tard", "courage", "faiblesse", "medecin", "mieux", "soigne"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "circle" },
      { C: S7, r: "bottom" }, { C: S8, r: "corner" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
