// Short « Bipolarité : le traitement de fond » (série 4, premium calme). Script : vo/traitement.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, Talk } from "./vkit";
import { timing } from "./voshort";
import { Bubble, Cross, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, Gauge, Shield, Tear, wavePath } from "./depkit";
import VO from "../data/traitement.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

const S1 = () => {
  const t = useT();
  const tc = wt(0, "cle") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.08, 1])}>
        <Spot y={920} r={440} shadowY={1200} />
        <G x={CX} y={920} s={2.6 * usePop(0.3, 8)} r={-18}><Capsule /></G>
        <G x={CX} y={1320} o={ease(t, tc)}><Label x={0} y={0} text="la clé" size={110} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="Bipolaire : le traitement de fond" t={t} at={0} size={84} highlight="de fond" />
      </Screen>
      <Sfx at={0.3} file="pop2.wav" volume={0.35} />
      <Sfx at={tc} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const ts = wt(1, "stabilisateur") - 0.3;
  const k = ease(t, 0.4, 2.4);
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
        <Ink d={wavePath(120, 960, 950, (u) => 230 * (1 - k * Math.min(1, u * 1.6)), 3)} width={10} color={ACCENT} />
        <Ink d="M120 950 H960" width={4} color={GREY} />
        <G x={CX} y={1320} o={ease(t, ts)}><Label x={0} y={0} text="stabilisateur de l'humeur" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="un régulateur" t={t} size={150} highlight="régulateur" />
      </Screen>
      <Sfx at={0.4} file="swish.wav" volume={0.3} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const th = wt(2, "haut") - 0.3;
  const tb = wt(2, "bas") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.05])}>
        <Spot y={950} r={420} shadowY={1240} />
        <G x={CX} y={950} s={1.6 * usePop(0.3, 9)}><Shield /></G>
        <Ink d="M820 860 V600 M780 640 l40 -40 l40 40" width={10} p={ease(t, th, 0.4)} />
        <G x={820} y={730}><Cross p={ease(t, th + 0.3, 0.3)} size={70} /></G>
        <Ink d="M260 1040 V1300 M220 1260 l40 40 l40 -40" width={10} p={ease(t, tb, 0.4)} />
        <G x={260} y={1170}><Cross p={ease(t, tb + 0.3, 0.3)} size={70} /></G>
      </Cam>
      <Screen>
        <PTitle text="éviter les rechutes" t={t} size={130} highlight="rechutes" />
      </Screen>
      <Sfx at={th + 0.3} file="swish.wav" volume={0.3} />
      <Sfx at={tb + 0.3} file="swish.wav" volume={0.3} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const tp = wt(3, "protege") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.05])}>
        <Spot x={380} y={1000} r={360} shadowY={1240} />
        <G x={380} y={1000} s={1.5}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={790} y={880} s={1.3} r={-14}><Capsule /></G>
        <G x={790} y={1100} s={1.1 * usePop(tp, 9)}><Shield /></G>
        <G x={CX} y={1340} o={ease(t, tp)}><Label x={0} y={0} text="c'est là qu'il protège" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="même quand ça va" t={t} size={135} />
      </Screen>
      <Sfx at={tp} file="chime.wav" volume={0.3} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const ts = wt(4, "sang") - 0.3;
  const td = wt(4, "dose") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.05])}>
        <G x={300} y={900} s={3 * usePop(ts, 9)}><Tear /></G>
        <Label x={300} y={1120} text="prise de sang" size={70} o={ease(t, ts + 0.2)} />
        <G x={780} y={950} s={1.4 * usePop(td, 9)}><Gauge v={tween(t, [td, td + 1.2], [0.2, 0.5])} /></G>
        <Label x={780} y={1120} text="la bonne dose" size={70} color={ACCENT} o={ease(t, td + 0.2)} />
      </Cam>
      <Screen>
        <PTitle text="un suivi régulier" t={t} size={135} highlight="suivi" />
      </Screen>
      <Sfx at={ts} file="pop.wav" volume={0.35} />
      <Sfx at={td} file="tick.wav" volume={0.35} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const tt = wt(5, "temps") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <Spot y={860} r={440} shadowY={1110} />
        <G x={CX} y={860} s={2.2}><Calendar marks={Math.floor(tween(t, [0.1, 2], [0, 6.99]))} /></G>
        <G x={CX} y={1320} s={usePop(tt, 9)}><Label x={0} y={0} text="ça peut prendre du temps" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="trouver le bon" t={t} size={145} />
      </Screen>
      <Sfx at={tt} file="tick.wav" volume={0.35} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const ta = wt(6, "arreter") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1.08, 1])}>
        <G x={CX} y={640} s={usePop(ta, 9)}><Bubble text="« je vais bien, j'arrête »" w={720} size={64} tail={0} /></G>
        <G x={360} y={1080} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={780} y={1060} s={1.4} r={-14}><Capsule /></G>
        <G x={780} y={1060}><Cross p={ease(t, ta + 0.4, 0.35)} size={150} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ta + 0.4} file="swish.wav" volume={0.35} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const tb = wt(7, "brutalement") - 0.4;
  const k = ease(t, tb, 0.6);
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.05])}>
        <Ink d={wavePath(120, 960, 950, (u) => (u < 0.45 ? 20 : 20 + 250 * k * Math.min(1, (u - 0.45) * 4)), 3)} width={10} color={ACCENT} />
        <Ink d="M120 950 H960" width={4} color={GREY} />
        <G x={CX} y={1330} o={ease(t, tb + 0.3)}><Label x={0} y={0} text="parfois brutalement" size={88} /></G>
      </Cam>
      <Screen>
        <PTitle text="la rechute" t={t} size={160} highlight="rechute" />
      </Screen>
      <Sfx at={tb} file="riser.wav" volume={0.35} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const tp = wt(8, "psychiatre") - 0.3;
  const to = wt(8, "options") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 4.6], [1, 1.05])}>
        <Spot x={330} y={950} r={380} shadowY={1220} />
        <G x={330} y={950} s={1.7 * usePop(tp, 9)}><Doctor /></G>
        <G x={790} y={900} s={1.1 * usePop(tp + 0.3, 9)}><Talk /></G>
        <G x={CX} y={1330} o={ease(t, to)}><Label x={0} y={0} text="il existe d'autres options" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="des effets gênants ?" t={t} size={130} />
      </Screen>
      <Sfx at={tp} file="ding1.wav" volume={0.4} />
      <Sfx at={to} file="ding3.wav" volume={0.4} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tr = wt(9, "rythme") - 0.3;
  const ts = wt(9, "stable") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.05])}>
        <Ink d={wavePath(120, 960, 760, () => 30, 3)} width={9} color={ACCENT} p={ease(t, tr, 1.2)} />
        <Spot y={1080} r={360} shadowY={1300} />
        <G x={CX} y={1080} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={CX} y={600} o={ease(t, tr)}><Label x={0} y={0} text="rythme régulier · suivi" size={80} /></G>
        <G x={CX} y={1340} o={ease(t, ts)}><Label x={0} y={0} text="rester stable" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="au quotidien" t={t} size={145} />
      </Screen>
      <Sfx at={ts} file="chime.wav" volume={0.3} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "fallait") - 0.1} seed="trt11" />;

export const TRAITEMENT_SECONDS = VO.duration + TAIL;
export const ShortTraitement = () => (
  <PremiumShort
    VO={VO}
    voice="vo-traitement.mp3"
    music="musique-traitement.mp3"
    tail={TAIL}
    keywords={["bipolaire", "traitement", "fond", "cle", "regulateur", "stabilisateur", "rechutes", "protege", "sang", "dose", "temps", "piege", "arreter", "rechute", "brutalement", "psychiatre", "options", "rythme", "stable"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
