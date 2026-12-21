// Short « Dépression chez les personnes âgées » (série 4, premium calme). Script : vo/seniors.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, Head, ThoughtBubble } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label } from "./vkit";
import { Phone, timing } from "./voshort";
import { Bubble, Check, Cross, Cup, Doctor, Moon } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, House, Row } from "./depkit";
import VO from "../data/seniors.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

type Eyes = "closed" | "open" | "wide";
type Brows = "none" | "worried" | "relaxed";
type Mouth = "none" | "smile" | "wavy" | "o" | "yawn" | "flat";
// Plume âgé : lunettes rondes et mèches grises.
const Ancien = ({ eyes = "open", brows = "worried", mouth = "flat" }: { eyes?: Eyes; brows?: Brows; mouth?: Mouth }) => (
  <g>
    <Head eyes={eyes} brows={brows} mouth={mouth} />
    <Ink d="M-96 -20 q-26 -6 -18 -34 q-22 -10 -6 -34 M96 -20 q26 -6 18 -34 q22 -10 6 -34 M-40 -100 q20 -14 40 -4 q20 -14 40 0" width={7} color={GREY} />
    <Ink d="M-62 -10 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 M6 -10 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 M-6 -12 h12" width={5} />
  </g>
);

const S1 = () => {
  const t = useT();
  const ti = wt(0, "inapercue") - 0.3;
  const o = 1 - 0.6 * ease(t, ti, 1);
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.08, 1])}>
        <Spot y={960} r={420} shadowY={1240} />
        <G x={CX} y={960} s={2} o={o}><Ancien /></G>
        <G x={CX} y={1330} o={ease(t, ti)}><Label x={0} y={0} text="passe souvent inaperçue" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="dépression après 65 ans" t={t} at={0} size={110} highlight="65 ans" />
      </Screen>
      <Sfx at={ti} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1, 1.05])}>
        <G x={CX} y={700} s={usePop(0.2, 9)}><Bubble text="« c'est la vieillesse »" w={680} size={70} tail={0} /></G>
        <G x={CX} y={1120} s={1.5}><Ancien brows="relaxed" mouth="flat" /></G>
      </Cam>
      <Screen>
        <PTitle text="on la confond" t={t} size={150} />
      </Screen>
      <Sfx at={0.2} file="pop.wav" volume={0.35} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.9], [1, 1.04])}>
        <Row t={t} at={wt(2, "fatigue") - 0.3} y={620} label="fatigue" I={() => <G s={0.6}><Head eyes="closed" brows="worried" mouth="yawn" /></G>} check={false} />
        <Row t={t} at={wt(2, "douleurs") - 0.3} y={900} label="douleurs" I={() => <G s={0.8}><Ink d="M-40 -60 l30 50 h-30 l40 70" width={10} color={ACCENT} /></G>} check={false} />
        <Row t={t} at={wt(2, "sommeil") - 0.3} y={1180} label="mauvais sommeil" I={() => <G s={0.8}><Moon /></G>} check={false} />
      </Cam>
      <Screen>
        <PTitle text="elle se cache" t={t} size={150} highlight="cache" />
      </Screen>
      <Sfx at={wt(2, "fatigue") - 0.3} file="pop.wav" volume={0.3} />
      <Sfx at={wt(2, "douleurs") - 0.3} file="pop.wav" volume={0.3} />
      <Sfx at={wt(2, "sommeil") - 0.3} file="pop.wav" volume={0.3} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const tm = wt(3, "memoire") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <Spot x={420} y={1040} r={360} shadowY={1300} />
        <G x={420} y={1040} s={1.5}><Ancien /></G>
        <G x={700} y={720} s={1.05}><ThoughtBubble p={ease(t, 0.2, 0.5)} /></G>
        <G x={700} y={700} s={usePop(tm, 9)}><Label x={0} y={0} text="?" size={140} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="ou la mémoire" t={t} size={150} highlight="mémoire" />
      </Screen>
      <Sfx at={tm} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const ts = wt(4, "solitude") - 0.3;
  const td = wt(4, "deuil") - 0.3;
  const ta = wt(4, "autonomie") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.05])}>
        <Spot y={900} r={360} shadowY={1150} />
        <G x={CX} y={900} s={1.4}><House /></G>
        <G x={240} y={660} s={usePop(ts, 9)}><Label x={0} y={0} text="solitude" size={84} /></G>
        <G x={840} y={660} s={usePop(td, 9)}><Label x={0} y={0} text="deuil" size={84} /></G>
        <G x={CX} y={1300} s={usePop(ta, 9)}><Label x={0} y={0} text="perte d'autonomie" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="les causes" t={t} size={150} />
      </Screen>
      <Sfx at={ts} file="ding1.wav" volume={0.3} />
      <Sfx at={td} file="ding2.wav" volume={0.3} />
      <Sfx at={ta} file="ding3.wav" volume={0.3} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const tn = wt(5, "normale") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.05])}>
        <G x={CX} y={760} s={usePop(0.2, 9)}><Label x={0} y={0} text="triste tout le temps" size={100} /></G>
        <G x={CX} y={960} s={usePop(tn, 9)}><Label x={0} y={0} text="≠" size={170} color={ACCENT} /></G>
        <G x={CX} y={1160} s={usePop(tn + 0.2, 9)}><Label x={0} y={0} text="normal avec l'âge" size={100} /></G>
      </Cam>
      <Screen>
        <PTitle text="à retenir" t={t} size={150} />
      </Screen>
      <Sfx at={tn} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tn = wt(6, "normal") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.08, 1])}>
        <G x={CX} y={660} s={usePop(Math.max(0.2, tn - 0.6), 9)}><Bubble text="« à son âge, c'est normal »" w={760} size={62} tail={0} /></G>
        <Spot y={1100} r={340} shadowY={1330} />
        <G x={CX} y={1100} s={1.5}><Ancien eyes="closed" brows="worried" mouth="wavy" /></G>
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
  const ts = wt(7, "soigne") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2], [1, 1.05])}>
        <Spot x={420} y={980} r={380} shadowY={1250} />
        <G x={420} y={980} s={1.6}><Ancien brows="relaxed" mouth="smile" /></G>
        <G x={800} y={960} s={1.5}><Check p={ease(t, ts, 0.4)} /></G>
        <G x={CX} y={1330} o={ease(t, ts)}><Label x={0} y={0} text="ça se soigne" size={96} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="à tout âge" t={t} size={160} highlight="tout âge" />
      </Screen>
      <Sfx at={ts} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1, 1.04])}>
        <Row t={t} at={wt(8, "appel") - 0.3} y={620} label="un appel" I={() => <G s={0.4}><Phone /></G>} />
        <Row t={t} at={wt(8, "visite") - 0.3} y={900} label="une visite" I={() => <G s={0.6}><House /></G>} />
        <Row t={t} at={wt(8, "activite") - 0.3} y={1180} label="une activité ensemble" I={() => <G s={0.7}><Cup /></G>} />
      </Cam>
      <Screen>
        <PTitle text="garder le lien" t={t} size={145} highlight="lien" />
      </Screen>
      <Sfx at={wt(8, "appel") - 0.3} file="ding1.wav" volume={0.35} />
      <Sfx at={wt(8, "visite") - 0.3} file="ding2.wav" volume={0.35} />
      <Sfx at={wt(8, "activite") - 0.3} file="ding3.wav" volume={0.35} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tm = wt(9, "medecin") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 1.8], [1, 1.05])}>
        <Spot y={980} r={440} shadowY={1250} />
        <G x={350} y={980} s={1.5}><Ancien brows="relaxed" mouth="flat" /></G>
        <G x={750} y={980} s={1.5 * usePop(Math.max(0.1, tm - 0.3), 9)}><Doctor /></G>
      </Cam>
      <Screen>
        <PTitle text="en parler au médecin" t={t} size={125} highlight="médecin" />
      </Screen>
      <Sfx at={Math.max(0.1, tm - 0.3)} file="chime.wav" volume={0.3} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "grands") - 0.1} seed="snr11" />;

export const SENIORS_SECONDS = VO.duration + TAIL;
export const ShortSeniors = () => (
  <PremiumShort
    VO={VO}
    voice="vo-seniors.mp3"
    music="musique-seniors.mp3"
    tail={TAIL}
    keywords={["agees", "inapercue", "vieillesse", "fatigue", "douleurs", "sommeil", "memoire", "solitude", "deuil", "autonomie", "triste", "normale", "piege", "normal", "soigne", "lien", "appel", "visite", "activite", "medecin"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
