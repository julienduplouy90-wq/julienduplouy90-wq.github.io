// Short « Aider un proche en dépression » (sous-sujet dépression, série 3, premium calme). Script : vo/aider.txt.
import React from "react";
import { ACCENT, Cam, circle, draw, Flash, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label } from "./vkit";
import { Mark, Phone, timing } from "./voshort";
import { Bubble, Cup, Doctor, Shoe } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Ear, EndShotP, Row } from "./depkit";
import VO from "../data/aider.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

/** Two-person scene: helper (left) and the person who is down (right). */
const Duo = ({ y = 1080, helper = "flat" as "flat" | "smile" | "o", down = "flat" as "flat" | "smile" | "wavy" }) => (
  <>
    <Spot x={300} y={y} r={340} shadowY={y + 250} />
    <Spot x={790} y={y} r={340} shadowY={y + 250} />
    <G x={300} y={y} s={1.6}><Head eyes="open" brows="relaxed" mouth={helper} /></G>
    <G x={790} y={y} s={1.6}><Head eyes="open" brows="worried" mouth={down} /></G>
  </>
);

const S1 = () => {
  const t = useT();
  const td = wt(0, "dire") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3], [1.08, 1])}>
        <Duo y={1000} helper="o" />
        <G x={300} y={640} s={usePop(td, 8)} r={10}><Mark text="?" size={240} /></G>
      </Cam>
      <Screen>
        <PTitle text="Aider un proche" t={t} at={0} size={140} highlight="proche" />
      </Screen>
      <Sfx at={td} file="pop2.wav" volume={0.4} />
    </>
  );
};

const NoBubble = ({ t, text, at, cross }: { t: number; text: string; at: number; cross: number }) => (
  <G x={CX} y={640} s={usePop(at, 9)}>
    <Bubble text={text} w={560} size={76} tail={-1} />
    <Ink d="M-300 -90 L300 70" width={16} color={ACCENT} p={draw(t, cross, 0.25)} />
  </G>
);

const S2 = () => {
  const t = useT();
  const tv = wt(1, "volonte") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 4], [1, 1.05])}>
        <NoBubble t={t} text="« Secoue-toi ! »" at={0.15} cross={0.9} />
        <Duo />
        <G x={CX} y={1380} o={ease(t, tv)}><Label x={0} y={0} text="pas un manque de volonté" size={72} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="à éviter" t={t} size={150} />
      </Screen>
      <Sfx at={0.15} file="pop.wav" volume={0.35} />
      <Sfx at={0.9} file="scribble.wav" volume={0.4} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const tc = wt(2, "culpabiliser") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <NoBubble t={t} text="« Il y a pire »" at={0.1} cross={0.8} />
        <Duo down={t > tc ? "wavy" : "flat"} />
      </Cam>
      <Screen>
        <PTitle text="ça culpabilise" t={t} size={140} highlight="culpabilise" />
      </Screen>
      <Sfx at={0.1} file="pop.wav" volume={0.35} />
      <Sfx at={0.8} file="scribble.wav" volume={0.4} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const te = wt(3, "ecouter") - 0.2;
  const tj = wt(3, "juger") - 0.2;
  const tr = wt(3, "reparer") - 0.3;
  return (
    <>
      <Cam z={punchless(t)}>
        <Row t={t} at={te} y={600} label="écouter" I={() => <G s={1.1}><Ear /></G>} />
        <Row t={t} at={tj} y={880} label="sans juger" I={() => <Ink d={`${circle(0, 0, 50)} M-30 0 h60`} width={8} />} />
        <Row t={t} at={tr} y={1160} label="sans tout réparer" I={() => <Ink d="M-50 40 l60 -60 l20 20 l-60 60 z M10 -20 l30 -30" width={8} />} />
      </Cam>
      <Screen>
        <PTitle text="ce qui aide" t={t} size={150} />
      </Screen>
      <Sfx at={te} file="ding1.wav" volume={0.4} />
      <Sfx at={tj} file="ding2.wav" volume={0.4} />
      <Sfx at={tr} file="ding3.wav" volume={0.4} />
    </>
  );
};
const punchless = (t: number) => tween(t, [0, 3.7], [1, 1.04]);

const S5 = () => {
  const t = useT();
  const tl = wt(4, "la") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 1.8], [1, 1.05])}>
        <G x={CX} y={640} s={usePop(tl, 9) * 1.2}><Bubble text="« Je suis là. »" w={520} size={90} tail={-1} color={ACCENT} /></G>
        <Duo helper="smile" />
        <G x={CX} y={1100} s={0.5 * ease(t, tl + 0.2, 0.5)}><Ink d={HEART} width={9} color={ACCENT} fill={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="simplement" t={t} size={150} />
      </Screen>
      <Sfx at={tl} file="chime.wav" volume={0.45} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        <Row t={t} at={wt(5, "repas") - 0.2} y={600} label="un repas" I={() => <Cup />} />
        <Row t={t} at={wt(5, "balade") - 0.2} y={880} label="une balade" I={() => <Shoe />} />
        <Row t={t} at={wt(5, "rendez") - 0.2} y={1160} label="un rendez-vous" I={() => <G s={0.55}><Calendar /></G>} />
      </Cam>
      <Screen>
        <PTitle text="une aide concrète" t={t} size={125} highlight="concrète" />
      </Screen>
      <Sfx at={wt(5, "repas") - 0.2} file="ding1.wav" volume={0.4} />
      <Sfx at={wt(5, "balade") - 0.2} file="ding2.wav" volume={0.4} />
      <Sfx at={wt(5, "rendez") - 0.2} file="ding3.wav" volume={0.4} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const ts = wt(6, "seul") - 0.4;
  const sink = ease(t, ts, 0.8);
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1.08, 1])}>
        <Spot y={1060} r={480} shadowY={1360} />
        <G x={CX} y={680 + sink * 60}>
          <Ink d={`${circle(0, 0, 200)} M-80 -60 q40 -30 70 10 M60 60 q30 -20 50 10`} width={10} fill="#d9d0c0" />
        </G>
        <G x={CX} y={1100 + sink * 40} s={1.9}><Head eyes="open" brows="worried" mouth="wavy" sweat={1} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ts} file="brick.wav" volume={0.4} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const tc = wt(7, "consulter") - 0.3;
  const ta = wt(7, "accompagner") - 0.4;
  const walk = ease(t, ta, 1.2);
  return (
    <>
      <Cam z={tween(t, [0, 3.1], [1, 1.04])}>
        <G x={860} y={880} s={1.4 * usePop(tc, 9)}><Doctor /></G>
        <G x={150 + walk * 200} y={1190} s={1.25}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={440 + walk * 200} y={1190} s={1.25}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <Ink d="M280 1330 H700 M670 1300 l30 30 l-30 30" width={8} color={ACCENT} p={ease(t, ta, 0.5)} />
      </Cam>
      <Screen>
        <PTitle text="l'accompagner" t={t} size={150} highlight="accompagner" />
      </Screen>
      <Sfx at={tc} file="ding2.wav" volume={0.4} />
      <Sfx at={ta} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 1.6], [1, 1.05])}>
        <Spot y={880} r={440} shadowY={1150} />
        <G x={CX} y={880} s={2.2}><Head eyes="closed" brows="relaxed" mouth="smile" /></G>
        <G x={CX} y={1300} s={0.8}><Battery level={tween(t, [0.2, 1.4], [1, 4])} charging /></G>
      </Cam>
      <Screen>
        <PTitle text="et toi aussi" t={t} size={150} highlight="toi" />
      </Screen>
      <Sfx at={0.2} file="chime.wav" volume={0.35} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tn = wt(9, "3114") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 4.3], [1, 1.04])}>
        <Spot y={900} r={460} shadowY={1180} />
        <G x={CX} y={900} s={1.6 * usePop(tn, 9)}>
          <Phone>
            <text y={0} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={90} fill={ACCENT}>3114</text>
            <text y={60} textAnchor="middle" fontFamily="sans-serif" fontSize={28} fill="#222">24h/24 · gratuit</text>
          </Phone>
        </G>
        <G x={CX} y={1330} o={ease(t, tn + 0.6)}><Label x={0} y={0} text="aussi pour les proches" size={80} /></G>
      </Cam>
      <Screen>
        <PTitle text="si tu es inquiet" t={t} size={135} highlight="inquiet" />
      </Screen>
      <Sfx at={tn} file="ding3.wav" volume={0.45} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "proche") - 0.1} seed="ai11" />;

export const AIDER_SECONDS = VO.duration + TAIL;
export const ShortAider = () => (
  <PremiumShort
    VO={VO}
    voice="vo-aider.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["proche", "secoue-toi", "volonte", "pire", "culpabiliser", "ecouter", "juger", "repas", "balade", "rendez-vous", "piege", "seul", "consulter", "accompagner", "toi", "3114"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
