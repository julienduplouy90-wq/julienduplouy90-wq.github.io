// Short « Burn-out ou dépression ? » (sous-sujet dépression, série 3, premium calme). Script : vo/burnout.txt.
import React from "react";
import { ACCENT, Cam, Flash, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bed, Card, Label, SunIcon } from "./vkit";
import { Laptop, People, timing } from "./voshort";
import { Bubble, ChartDown, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, House, Row } from "./depkit";
import VO from "../data/burnout.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

const S1 = () => {
  const t = useT();
  const tc = wt(0, "confond") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1.08, 1])}>
        <G x={290} y={700} s={usePop(0.2, 9)}><Label x={0} y={0} text="burn-out" size={96} /></G>
        <G x={790} y={700} s={usePop(0.6, 9)}><Label x={0} y={0} text="dépression" size={96} color={ACCENT} /></G>
        <G x={CX} y={690} s={usePop(tc, 9)}><Label x={0} y={0} text="?" size={120} color={ACCENT} /></G>
        <Spot y={1060} r={360} shadowY={1300} />
        <G x={CX} y={1080} s={1.6}><Head eyes="open" brows="worried" mouth="o" /></G>
      </Cam>
      <Screen>
        <PTitle text="Burn-out ou dépression ?" t={t} at={0} size={110} highlight="ou" />
      </Screen>
      <Sfx at={0.2} file="pop.wav" volume={0.3} />
      <Sfx at={0.6} file="pop.wav" volume={0.3} />
      <Sfx at={tc} file="pop2.wav" volume={0.3} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const tw = wt(1, "travail") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.05])}>
        <Spot y={950} r={440} shadowY={1240} />
        <G x={CX} y={990} s={1.5}><Laptop /></G>
        <G x={CX - 120} y={650} s={1.2}><Head eyes="open" brows="worried" mouth="flat" sweat={1} /></G>
        <G x={CX + 230} y={610} s={0.9}><Battery level={tween(t, [0.3, 2.4], [3, 0.4])} /></G>
        <G x={CX} y={1340} o={ease(t, tw)}><Label x={0} y={0} text="lié au travail" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="le burn-out" t={t} size={150} highlight="burn-out" />
      </Screen>
      <Sfx at={0.3} file="drain.wav" volume={0.35} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.04])}>
        <Row t={t} at={wt(2, "vide") - 0.2} y={600} label="vidé" I={() => <G s={0.5}><Battery level={0.4} /></G>} check={false} />
        <Row t={t} at={wt(2, "cynique") - 0.2} y={880} label="cynique" I={() => <G s={0.6}><Head eyes="open" brows="none" mouth="wavy" alive={false} /></G>} check={false} />
        <Row t={t} at={wt(2, "efficace") - 0.3} y={1160} label="moins efficace" I={() => <G s={0.5}><ChartDown /></G>} check={false} color={ACCENT} />
      </Cam>
      <Screen>
        <PTitle text="épuisement pro" t={t} size={140} />
      </Screen>
      <Sfx at={wt(2, "vide") - 0.2} file="pop.wav" volume={0.35} />
      <Sfx at={wt(2, "cynique") - 0.2} file="pop.wav" volume={0.35} />
      <Sfx at={wt(2, "efficace") - 0.3} file="deflate.wav" volume={0.35} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const td = wt(3, "domaines") - 0.4;
  const icons = [
    { x: 220, y: 600, I: () => <G s={0.6}><Laptop /></G> },
    { x: 860, y: 600, I: () => <G s={0.55}><House /></G> },
    { x: 220, y: 1260, I: () => <People /> },
    { x: 860, y: 1260, I: () => <G s={0.9}><Ink d={HEART} width={9} /></G> },
  ];
  return (
    <>
      <Cam z={tween(t, [0, 3.1], [1, 1.04])}>
        <G x={CX} y={930} s={1.6}><Head eyes="open" brows="worried" mouth="flat" /></G>
        {icons.map((ic, i) => (
          <G key={i} x={ic.x} y={ic.y} s={1.1} o={0.3 + 0.7 * ease(t, td + i * 0.15)}>
            <ic.I />
          </G>
        ))}
      </Cam>
      <Screen>
        <PTitle text="la dépression : partout" t={t} size={115} highlight="partout" />
      </Screen>
      <Sfx at={td} file="drone.wav" volume={0.22} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const tw = wt(4, "week") - 0.3;
  const tv = wt(4, "vacances") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.04])}>
        <G x={300} y={780} s={1.4 * usePop(tw, 9)}><Calendar /></G>
        <Label x={300} y={1010} text="week-end" size={70} o={ease(t, tw)} />
        <G x={790} y={780} s={1.6 * usePop(tv, 9)}><SunIcon /></G>
        <Label x={790} y={1010} text="vacances" size={70} o={ease(t, tv)} />
        <G x={CX} y={1250} o={ease(t, tv + 0.4)}><Label x={0} y={0} text="plus de plaisir" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="même au repos" t={t} size={145} />
      </Screen>
      <Sfx at={tw} file="pop2.wav" volume={0.35} />
      <Sfx at={tv} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const tm = wt(5, "mener") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <Label x={CX} y={700} text="burn-out" size={110} />
        <Ink d="M540 760 V1060 M500 1020 l40 40 l40 -40" width={12} color={ACCENT} p={ease(t, tm, 0.6)} />
        <G x={CX} y={1200} o={ease(t, tm + 0.4)}><Label x={0} y={0} text="dépression" size={110} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="s'il dure…" t={t} size={150} />
      </Screen>
      <Sfx at={tm} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tr = wt(6, "repos") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1.08, 1])}>
        <G x={CX} y={620} s={usePop(tr, 9)}><Bubble text="« quelques jours de repos »" w={780} size={62} tail={0} /></G>
        <G x={CX} y={1080} s={1.2}><Bed /></G>
        <G x={CX - 240} y={1050} s={0.7}><Head eyes="open" brows="worried" mouth="flat" /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={tr} file="pop.wav" volume={0.4} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const td = wt(7, "deux") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.05])}>
        <Spot y={820} r={440} shadowY={1060} />
        <G x={CX} y={820} s={2.3}><Calendar marks={Math.floor(tween(t, [0.2, td + 0.5], [0, 6.99]))} /></G>
        <G x={CX} y={1300} s={usePop(td, 9)}><Label x={0} y={0} text="+ de 2 semaines" size={100} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="en parler" t={t} size={150} highlight="parler" />
      </Screen>
      <Sfx at={td} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const tp = wt(8, "point") - 0.3;
  const ta = wt(8, "arreter") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <Spot x={330} y={950} r={380} shadowY={1200} />
        <G x={330} y={950} s={1.7 * usePop(tp, 9)}><Doctor /></G>
        <G x={800} y={950} s={1.6 * usePop(ta, 9)} r={-6}><Card /></G>
        <Label x={800} y={1150} text="arrêt si besoin" size={68} color={ACCENT} o={ease(t, ta + 0.2)} />
      </Cam>
      <Screen>
        <PTitle text="ton médecin" t={t} size={150} highlight="médecin" />
      </Screen>
      <Sfx at={tp} file="ding1.wav" volume={0.4} />
      <Sfx at={ta} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tm = wt(9, "medecine") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <Spot y={900} r={440} shadowY={1180} />
        <G x={CX - 170} y={900} s={1.6 * usePop(tm, 9)}><Doctor /></G>
        <G x={CX + 220} y={980} s={0.9 * usePop(tm + 0.2, 9)}><Laptop /></G>
        <G x={CX} y={1330} o={ease(t, tm + 0.3)}><Label x={0} y={0} text="médecine du travail" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="au travail aussi" t={t} size={145} />
      </Screen>
      <Sfx at={tm} file="ding3.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "difference") - 0.1} seed="bo11" />;

export const BURNOUT_SECONDS = VO.duration + TAIL;
export const ShortBurnout = () => (
  <PremiumShort
    VO={VO}
    voice="vo-burnout.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["burn-out", "depression", "travail", "vide", "cynique", "efficace", "domaines", "plaisir", "vacances", "piege", "repos", "semaines", "medecin", "arreter", "medecine"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
