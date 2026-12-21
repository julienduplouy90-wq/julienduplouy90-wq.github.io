// Short « Schizophrénie : les symptômes négatifs » (série 4, premium calme). Script : vo/negatifs.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, G, HEART, Head, Lamp } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bulb, Label, Talk } from "./vkit";
import { People, timing } from "./voshort";
import { Brain, Bubble, Cross, Shoe, Waves } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, Row } from "./depkit";
import VO from "../data/negatifs.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

const S1 = () => {
  const t = useT();
  const tm = wt(0, "manque") - 0.3;
  const fade = 1 - ease(t, tm, 0.8);
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1.08, 1])}>
        <Spot x={380} y={980} r={380} shadowY={1240} />
        <G x={380} y={980} s={1.6}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={380} y={980} o={0.3 + 0.7 * fade}><Waves t={t} side={1} p={1} /></G>
        <Ink d="M820 880 a110 110 0 1 0 0.1 0" width={8} color={GREY} p={ease(t, tm, 0.8)} />
        <G x={820} y={1180} o={ease(t, tm + 0.3)}><Label x={0} y={0} text="ce qui manque" size={74} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="Schizophrénie : l'invisible" t={t} at={0} size={108} highlight="l'invisible" />
      </Screen>
      <Sfx at={tm} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const te = wt(1, "eteint") - 0.3;
  const on = 1 - ease(t, te, 0.6);
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
        <G x={CX} y={980} s={1.5}><Lamp on={on} /></G>
        <G x={CX} y={1330} o={ease(t, te + 0.2)}><Label x={0} y={0} text="quelque chose s'éteint" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="les symptômes « négatifs »" t={t} size={100} highlight="négatifs" />
      </Screen>
      <Sfx at={te} file="click.wav" volume={0.45} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.04])}>
        <Row t={t} at={wt(2, "energie") - 0.3} y={680} label="moins d'énergie" I={() => <G s={0.55}><Battery level={0.4} /></G>} check={false} />
        <Row t={t} at={wt(2, "envie") - 0.3} y={1020} label="moins d'envie" I={() => <G s={0.9}><Ink d={HEART} width={9} color={GREY} /></G>} check={false} />
      </Cam>
      <Screen>
        <PTitle text="moins de…" t={t} size={160} />
      </Screen>
      <Sfx at={wt(2, "energie") - 0.3} file="drain.wav" volume={0.3} />
      <Sfx at={wt(2, "envie") - 0.3} file="pop.wav" volume={0.3} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const tm = wt(3, "mots") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1, 1.06])}>
        <Spot y={1000} r={420} shadowY={1290} />
        <G x={CX - 90} y={1020} s={2.1}><Head eyes="open" brows="none" mouth="flat" alive={false} /></G>
        <G x={CX + 250} y={660} s={usePop(tm, 9)}><Bubble text="…" w={240} size={110} tail={-1} /></G>
      </Cam>
      <Screen>
        <PTitle text="visage figé, peu de mots" t={t} size={105} highlight="mots" />
      </Screen>
      <Sfx at={tm} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const tr = wt(4, "replie") - 0.3;
  const away = ease(t, 0.3, 1.6);
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <G x={300 - away * 120} y={900} s={1.6} o={1 - away * 0.6}><People /></G>
        <Spot x={780} y={1000} r={330} shadowY={1220} />
        <G x={780} y={1000} s={1.3}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={1330} o={ease(t, tr)}><Label x={0} y={0} text="on se replie" size={90} /></G>
      </Cam>
      <Screen>
        <PTitle text="moins de liens" t={t} size={145} />
      </Screen>
      <Sfx at={0.3} file="whoosh.wav" volume={0.25} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const td = wt(5, "difficiles") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.05])}>
        <Spot y={850} r={440} shadowY={1100} />
        <G x={CX} y={850} s={2.2}><Calendar marks={Math.floor(tween(t, [0.2, td + 0.4], [0, 6.99]))} /></G>
        <G x={CX} y={1320} s={usePop(td, 9)}><Label x={0} y={0} text="les plus durs au quotidien" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="tous les jours" t={t} size={145} />
      </Screen>
      <Sfx at={td} file="ding2.wav" volume={0.35} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tp = wt(6, "paresse") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1.08, 1])}>
        <G x={CX} y={640} s={usePop(tp, 9)}><Bubble text="« il est juste paresseux »" w={760} size={62} tail={0} /></G>
        <Spot y={1080} r={360} shadowY={1310} />
        <G x={CX} y={1080} s={1.5}><Head eyes="open" brows="worried" mouth="wavy" /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={tp} file="pop.wav" volume={0.4} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const tv = wt(7, "volonte") - 0.3;
  const tm = wt(7, "maladie") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
        <Label x={CX} y={630} text="paresse" size={120} />
        <G x={CX} y={600}><Cross p={ease(t, tv, 0.35)} size={200} /></G>
        <Spot y={1080} r={380} shadowY={1300} />
        <G x={CX} y={1040} s={1.2 * usePop(tm, 9)}><Brain /></G>
        <G x={CX} y={1330} o={ease(t, tm + 0.2)}><Label x={0} y={0} text="un symptôme de la maladie" size={80} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="pas un manque de volonté" t={t} size={105} highlight="volonté" />
      </Screen>
      <Sfx at={tv} file="swish.wav" volume={0.35} />
      <Sfx at={tm} file="ding1.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.9], [1, 1.04])}>
        <Row t={t} at={wt(8, "remediation") - 0.3} y={620} label="remédiation cognitive" I={() => <G s={0.7}><Bulb /></G>} />
        <Row t={t} at={wt(8, "activite") - 0.3} y={900} label="activité" I={() => <G s={0.8}><Shoe /></G>} />
        <Row t={t} at={wt(8, "accompagnement") - 0.3} y={1180} label="accompagnement" I={() => <G s={0.55}><Talk /></G>} />
      </Cam>
      <Screen>
        <PTitle text="ce qui aide" t={t} size={150} highlight="aide" />
      </Screen>
      <Sfx at={wt(8, "remediation") - 0.3} file="ding1.wav" volume={0.35} />
      <Sfx at={wt(8, "activite") - 0.3} file="ding2.wav" volume={0.35} />
      <Sfx at={wt(8, "accompagnement") - 0.3} file="ding3.wav" volume={0.35} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tp = wt(9, "patience") - 0.3;
  const te = wt(9, "entourage") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <Spot y={1000} r={460} shadowY={1250} />
        <G x={CX - 200} y={1000} s={1.25}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={CX + 200} y={1000} s={1.25}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={760} s={0.8 * usePop(tp, 9)}><Ink d={HEART} width={10} color={ACCENT} /></G>
        <G x={CX} y={1330} o={ease(t, te)}><Label x={0} y={0} text="la patience de l'entourage" size={80} /></G>
      </Cam>
      <Screen>
        <PTitle text="la patience" t={t} size={150} highlight="patience" />
      </Screen>
      <Sfx at={tp} file="chime.wav" volume={0.3} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "connaissais") - 0.1} seed="neg11" />;

export const NEGATIFS_SECONDS = VO.duration + TAIL;
export const ShortNegatifs = () => (
  <PremiumShort
    VO={VO}
    voice="vo-negatifs.mp3"
    music="musique-negatifs.mp3"
    tail={TAIL}
    keywords={["schizophrenie", "voix", "manque", "negatifs", "eteint", "energie", "envie", "emotions", "mots", "replie", "difficiles", "piege", "paresse", "volonte", "maladie", "remediation", "patience", "entourage"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
