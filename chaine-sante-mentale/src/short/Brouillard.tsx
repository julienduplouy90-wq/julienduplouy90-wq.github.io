// Short « Dépression : le brouillard dans la tête » (série 4, premium calme). Script : vo/brouillard.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Card, Label } from "./vkit";
import { Laptop, timing } from "./voshort";
import { Brain, Bubble, Cross, Doctor, Envelope } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, Gauge, Row } from "./depkit";
import VO from "../data/brouillard.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

// Nappes de brouillard : ellipses grises qui dérivent lentement.
const Fog = ({ t, o = 1, w = 1 }: { t: number; o?: number; w?: number }) => (
  <g opacity={0.55 * o}>
    {[0, 1, 2, 3].map((i) => {
      const dx = Math.sin(t * 0.5 + i * 1.7) * 30;
      return <ellipse key={i} cx={(-150 + i * 100) * w + dx} cy={-60 + (i % 2) * 70} rx={150 * w} ry={46} fill="#B9B2A6" />;
    })}
  </g>
);

const S1 = () => {
  const t = useT();
  const tt = wt(0, "tete") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1.08, 1])}>
        <Spot y={950} r={420} shadowY={1240} />
        <G x={CX} y={950} s={2}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={760}><Fog t={t} o={ease(t, tt, 1)} w={1.3} /></G>
      </Cam>
      <Screen>
        <PTitle text="le brouillard dans la tête" t={t} at={0} size={110} highlight="brouillard" />
      </Screen>
      <Sfx at={tt} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const tr = wt(1, "retenir") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.05])}>
        <Spot y={900} r={420} shadowY={1180} />
        <G x={CX} y={900} s={1.6 * usePop(0.2, 9)}>
          <Ink d="M0 -120 q-120 -30 -240 0 v240 q120 -30 240 0 q120 -30 240 0 v-240 q-120 -30 -240 0 z M0 -120 v240" width={8} fill="#F5F0E6" />
          <Ink d="M-200 -60 h150 M-200 -10 h150 M-200 40 h120 M50 -60 h150 M50 -10 h150 M50 40 h120" width={5} color={GREY} />
        </G>
        <G x={CX} y={1300} o={ease(t, tr)}><Label x={0} y={0} text="rien ne reste" size={96} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="relire 3 fois la page" t={t} size={120} />
      </Screen>
      <Sfx at={0.2} file="page.wav" volume={0.35} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.04])}>
        <Row t={t} at={wt(2, "rendez") - 0.3} y={620} label="un rendez-vous" I={() => <G s={0.6}><Card /></G>} check={false} />
        <Row t={t} at={wt(2, "course") - 0.3} y={900} label="les courses" I={() => <G s={0.7}><Ink d="M-70 -50 h140 l-20 100 h-100 z M-40 -50 q0 -50 40 -50 q40 0 40 50" width={7} /></G>} check={false} />
        <Row t={t} at={wt(2, "message") - 0.3} y={1180} label="un message" I={() => <G s={0.7}><Envelope /></G>} check={false} />
      </Cam>
      <Screen>
        <PTitle text="on oublie" t={t} size={160} highlight="oublie" />
      </Screen>
      <Sfx at={wt(2, "rendez") - 0.3} file="pop.wav" volume={0.3} />
      <Sfx at={wt(2, "course") - 0.3} file="pop.wav" volume={0.3} />
      <Sfx at={wt(2, "message") - 0.3} file="pop.wav" volume={0.3} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const td = wt(3, "detail") - 0.3;
  const sway = Math.sin(t * 2) * 8;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <Spot y={980} r={380} shadowY={1240} />
        <G x={CX} y={980} s={1.6} r={sway}><Head eyes="open" brows="worried" mouth="wavy" sweat={ease(t, td)} /></G>
        <G x={230} y={760} s={usePop(0.3, 9)}><Label x={0} y={0} text="A ?" size={120} /></G>
        <G x={850} y={760} s={usePop(0.6, 9)}><Label x={0} y={0} text="B ?" size={120} /></G>
        <G x={CX} y={1330} o={ease(t, td)}><Label x={0} y={0} text="même pour un détail" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="décider devient dur" t={t} size={125} />
      </Screen>
      <Sfx at={0.3} file="pop2.wav" volume={0.3} />
      <Sfx at={0.6} file="pop2.wav" volume={0.3} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const tp = wt(4, "penser") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.05])}>
        <Spot y={920} r={420} shadowY={1180} />
        <G x={CX} y={920} s={1.1 * usePop(0.2, 9)}><Gauge v={tween(t, [0.3, 1.6], [0.6, 0.15])} /></G>
        <G x={CX} y={1300} o={ease(t, tp)}><Label x={0} y={0} text="penser · parler · bouger" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="tout ralentit" t={t} size={150} highlight="ralentit" />
      </Screen>
      <Sfx at={0.3} file="deflate.wav" volume={0.3} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const tn = wt(5, "nul") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1, 1.05])}>
        <G x={CX} y={1000} s={1.3}><Laptop /></G>
        <G x={CX} y={660} s={1.3}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={1330} s={usePop(tn, 9)}><Label x={0} y={0} text="« je suis nul »" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="au travail" t={t} size={150} />
      </Screen>
      <Sfx at={tn} file="pop.wav" volume={0.35} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tb = wt(6, "bete") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1.08, 1])}>
        <G x={CX} y={700} s={usePop(Math.max(0.2, tb - 0.4), 9)}><Bubble text="« je deviens bête »" w={640} size={70} tail={0} /></G>
        <Spot y={1100} r={340} shadowY={1330} />
        <G x={CX} y={1100} s={1.5}><Head eyes="closed" brows="worried" mouth="wavy" /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const tr = wt(7, "ralentit") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.05])}>
        <Spot y={900} r={420} shadowY={1180} />
        <G x={CX} y={900} s={1.7 * usePop(0.2, 9)}><Brain /></G>
        <G x={CX} y={860}><Fog t={t} o={ease(t, tr, 0.8)} /></G>
        <G x={CX} y={1300} o={ease(t, tr)}><Label x={0} y={0} text="la dépression ralentit" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="pas ton intelligence" t={t} size={125} highlight="intelligence" />
      </Screen>
      <Sfx at={0.2} file="ding1.wav" volume={0.35} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const ts = wt(8, "soigne") - 0.3;
  const clear = 1 - ease(t, ts, 1.2);
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.05])}>
        <Spot x={380} y={940} r={360} shadowY={1200} />
        <G x={380} y={940} s={1.4}><Brain /></G>
        <G x={380} y={900}><Fog t={t} o={clear} w={0.8} /></G>
        <G x={790} y={940} s={1.3 * usePop(ts, 9)}><Battery level={tween(t, [ts, ts + 1.6], [0.2, 0.8])} charging /></G>
        <G x={CX} y={1320} o={ease(t, ts + 0.4)}><Label x={0} y={0} text="quand on se soigne, ça revient" size={76} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la concentration" t={t} size={130} />
      </Screen>
      <Sfx at={ts} file="chime.wav" volume={0.3} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 4], [1, 1.04])}>
        <Row t={t} at={wt(9, "listes") - 0.3} y={620} label="des listes" I={() => <G s={0.6}><Card /></G>} />
        <Row t={t} at={wt(9, "tache") - 0.3} y={900} label="une tâche à la fois" I={() => <G s={0.6}><Ink d="M-60 -60 h120 v120 h-120 z" width={8} /></G>} />
        <Row t={t} at={wt(9, "medecin") - 0.3} y={1180} label="en parler au médecin" I={() => <G s={0.5}><Doctor /></G>} />
      </Cam>
      <Screen>
        <PTitle text="en attendant" t={t} size={150} />
      </Screen>
      <Sfx at={wt(9, "listes") - 0.3} file="ding1.wav" volume={0.35} />
      <Sfx at={wt(9, "tache") - 0.3} file="ding2.wav" volume={0.35} />
      <Sfx at={wt(9, "medecin") - 0.3} file="ding3.wav" volume={0.35} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "brouillard") - 0.1} seed="brl11" />;

export const BROUILLARD_SECONDS = VO.duration + TAIL;
export const ShortBrouillard = () => (
  <PremiumShort
    VO={VO}
    voice="vo-brouillard.mp3"
    music="musique-brouillard.mp3"
    tail={TAIL}
    keywords={["brouillard", "tete", "page", "retenir", "oublie", "decider", "detail", "ralenti", "travail", "nul", "piege", "bete", "intelligence", "ralentit", "concentration", "soigne", "listes", "tache", "medecin"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
