// Short « Schizophrène = dangereux ? Une idée reçue » (série 4, premium calme). Script : vo/danger.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, HAND, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, Rocket, Stamp } from "./vkit";
import { Laptop, People, timing } from "./voshort";
import { Bubble, CamIcon, Cross, Door, Doctor, Tv } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, Dot, EndShotP, House, Row } from "./depkit";
import VO from "../data/danger.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

const S1 = () => {
  const t = useT();
  const tr = wt(0, "recues") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 4], [1.08, 1])}>
        <G x={CX} y={720} s={usePop(0.3, 9)}><Bubble text="« schizophrène = dangereux »" w={820} size={66} tail={0} /></G>
        <G x={CX} y={1080} s={0.75 * usePop(tr, 7)} r={-8}><Stamp text="FAUX" /></G>
      </Cam>
      <Screen>
        <PTitle text="Une idée reçue" t={t} at={0} size={140} highlight="reçue" />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={0.35} />
      <Sfx at={tr} file="stamp.wav" volume={0.5} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const tm = wt(1, "majorite") - 0.3;
  const tv = wt(1, "violentes") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        {Array.from({ length: 20 }).map((_, i) => (
          <G key={i} x={180 + (i % 5) * 180} y={640 + Math.floor(i / 5) * 160} s={2} o={ease(t, tm + i * 0.04, 0.3)}><Dot /></G>
        ))}
        <G x={CX} y={1330} o={ease(t, tv)}><Label x={0} y={0} text="ne sont pas violentes" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la grande majorité" t={t} size={130} highlight="majorité" />
      </Screen>
      <Sfx at={tm} file="sparkle.wav" volume={0.25} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const tv = wt(2, "victimes") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <Spot y={980} r={380} shadowY={1240} />
        <G x={CX} y={980} s={1.5}><Head eyes="wide" brows="worried" mouth="wavy" sweat={1} /></G>
        <G x={CX - 300} y={900} s={1.2} o={ease(t, tv)}><Bolt /></G>
        <G x={CX + 300} y={900} s={1.2} o={ease(t, tv + 0.15)}><Bolt /></G>
        <G x={CX} y={1330} o={ease(t, tv + 0.2)}><Label x={0} y={0} text="plus souvent victimes" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="au contraire" t={t} size={150} />
      </Screen>
      <Sfx at={tv} file="subboom.wav" volume={0.35} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const tf = wt(3, "faits") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <G x={CX} y={900} s={1.7 * usePop(0.2, 9)}>
          <Tv>
            <text y={20} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={72} fill={ACCENT}>FAIT DIVERS</text>
          </Tv>
        </G>
        <G x={CX} y={1260} s={1.1 * usePop(tf, 9)}><CamIcon /></G>
      </Cam>
      <Screen>
        <PTitle text="une image faussée" t={t} size={135} highlight="faussée" />
      </Screen>
      <Sfx at={0.2} file="glitch.wav" volume={0.25} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const ti = wt(4, "isolement") - 0.3;
  const away = ease(t, 0.3, 1.8);
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
        <G x={280 - away * 100} y={900} s={1.6}><People /></G>
        <Spot x={790} y={1000} r={320} shadowY={1220} />
        <G x={790} y={1000} s={1.3}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <Ink d={`M${480 - away * 60} 760 V1240`} width={6} color={GREY} p={away} />
        <G x={CX} y={1330} o={ease(t, ti)}><Label x={0} y={0} text="l'isolement" size={96} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la peur" t={t} size={170} highlight="peur" />
      </Screen>
      <Sfx at={ti} file="drone.wav" volume={0.22} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const tc = wt(5, "consulter") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <G x={760} y={950} s={1.6}><Door open={0} /></G>
        <G x={300} y={1020} s={1.2}><Head eyes="open" brows="worried" mouth="wavy" /></G>
        <G x={760} y={600} s={0.9} o={0.5 * ease(t, tc)}><Doctor /></G>
        <G x={CX} y={1330} o={ease(t, tc)}><Label x={0} y={0} text="on n'ose plus consulter" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="et on se cache" t={t} size={145} />
      </Screen>
      <Sfx at={tc} file="creak.wav" volume={0.3} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tp = wt(6, "peur") - 0.3;
  const tm = wt(6, "main") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1.08, 1])}>
        <G x={CX} y={640} s={usePop(tp, 9)}><Bubble text="« j'ai peur de lui »" w={600} size={66} tail={0} /></G>
        <G x={300} y={1080} s={1.3}><Head eyes="wide" brows="worried" mouth="o" /></G>
        <G x={780} y={1080} s={1.3}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <Ink d="M420 1100 q120 -40 240 0" width={9} color={ACCENT} p={ease(t, tm, 0.5)} />
        <G x={CX} y={1330} o={ease(t, tm + 0.2)}><Label x={0} y={0} text="tendre la main" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={tm} file="chime.wav" volume={0.3} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        <Row t={t} at={wt(7, "vivent") - 0.3} y={620} label="vivre chez soi" I={() => <G s={0.55}><House /></G>} />
        <Row t={t} at={wt(7, "travaillent") - 0.3} y={900} label="travailler" I={() => <G s={0.45}><Laptop /></G>} />
        <Row t={t} at={wt(7, "projets") - 0.3} y={1180} label="des projets" I={() => <G s={1}><Rocket /></G>} />
      </Cam>
      <Screen>
        <PTitle text="avec un suivi" t={t} size={145} highlight="suivi" />
      </Screen>
      <Sfx at={wt(7, "vivent") - 0.3} file="ding1.wav" volume={0.35} />
      <Sfx at={wt(7, "travaillent") - 0.3} file="ding2.wav" volume={0.35} />
      <Sfx at={wt(7, "projets") - 0.3} file="ding3.wav" volume={0.35} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const tr = wt(8, "regard") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1, 1.05])}>
        <Label x={CX} y={700} text="les mots" size={120} o={ease(t, 0.2)} />
        <Ink d="M540 760 V960 M500 920 l40 40 l40 -40" width={11} color={ACCENT} p={ease(t, 0.6, 0.5)} />
        <G x={CX} y={1100} s={usePop(tr, 9)}><Label x={0} y={0} text="le regard" size={120} color={ACCENT} /></G>
        <G x={CX} y={1280} s={0.4 * usePop(tr + 0.2, 9)}><Ink d={HEART} width={10} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="changer" t={t} size={160} />
      </Screen>
      <Sfx at={tr} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tp = wt(9, "personne") - 0.3;
  const tx = wt(9, "pas") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        <G x={CX} y={720} s={usePop(tp, 9)}>
          <Label x={0} y={0} text="une personne qui vit" size={92} color={ACCENT} />
          <Label x={0} y={100} text="avec une schizophrénie" size={92} color={ACCENT} />
        </G>
        <G x={CX} y={1160} o={ease(t, tx)}><Label x={0} y={0} text="« un schizo »" size={100} /></G>
        <G x={CX} y={1130}><Cross p={ease(t, tx + 0.4, 0.35)} size={240} /></G>
      </Cam>
      <Screen>
        <PTitle text="les bons mots" t={t} size={145} />
      </Screen>
      <Sfx at={tp} file="pop.wav" volume={0.35} />
      <Sfx at={tx + 0.4} file="swish.wav" volume={0.35} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "pensais") - 0.1} seed="dan11" />;

export const DANGER_SECONDS = VO.duration + TAIL;
export const ShortDanger = () => (
  <PremiumShort
    VO={VO}
    voice="vo-danger.mp3"
    music="musique-danger.mp3"
    tail={TAIL}
    keywords={["dangereux", "recues", "majorite", "violentes", "victimes", "films", "faits", "peur", "isolement", "consulter", "piege", "main", "traitement", "suivi", "travaillent", "projets", "mots", "regard", "personne"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
