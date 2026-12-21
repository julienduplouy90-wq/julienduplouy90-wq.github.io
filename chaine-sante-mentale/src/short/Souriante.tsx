// Short « La dépression souriante » (sous-sujet dépression, série 3, premium calme). Script : vo/souriante.txt.
import React from "react";
import { ACCENT, Cam, Flash, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, RainCloud } from "./vkit";
import { Laptop, People, timing } from "./voshort";
import { Bubble, Doctor, Moon } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, Mask } from "./depkit";
import VO from "../data/souriante.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

/** Plume behind a smiling mask; `lift` 0 = on the face, 1 = raised off. */
const Masked = ({ lift = 0, face = "flat" as "flat" | "wavy" }) => (
  <g>
    <Head eyes="open" brows="worried" mouth={face} />
    <G y={-lift * 190} r={-lift * 14}><Mask /></G>
  </g>
);

const S1 = () => {
  const t = useT();
  const ts = wt(0, "sourire") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.08, 1])}>
        <Spot y={980} r={540} shadowY={1350} />
        <G x={CX} y={980} s={2.8}><Masked lift={tween(t, [ts, ts + 0.6], [0.35, 0])} /></G>
      </Cam>
      <Screen>
        <PTitle text="Sourire… et souffrir" t={t} at={0} size={125} highlight="souffrir" />
      </Screen>
      <Sfx at={ts} file="pop.wav" volume={0.35} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const tw = wt(1, "travail") - 0.2;
  const ta = wt(1, "amis") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.05])}>
        <G x={290} y={700} s={usePop(tw, 9) * 0.9}><Laptop /></G>
        <G x={800} y={700} s={usePop(ta, 9) * 1.4}><People /></G>
        <Spot y={1150} r={360} shadowY={1350} />
        <G x={CX} y={1130} s={1.7}><Masked /></G>
      </Cam>
      <Screen>
        <PTitle text="tout a l'air normal" t={t} size={120} highlight="normal" />
      </Screen>
      <Sfx at={tw} file="pop2.wav" volume={0.35} />
      <Sfx at={ta} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const tv = wt(2, "va") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <G x={CX} y={540} s={usePop(tv, 9) * 1.2}><Bubble text="« ça va ! »" w={420} size={84} tail={0} /></G>
        <Spot y={1040} r={480} shadowY={1370} />
        <G x={CX} y={1090} s={2.4}><Masked /></G>
      </Cam>
      <Screen>
        <PTitle text="par réflexe" t={t} size={150} highlight="réflexe" />
      </Screen>
      <Sfx at={tv} file="pop.wav" volume={0.4} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const ti = wt(3, "interieur") - 0.3;
  const lvl = tween(t, [ti, ti + 2], [4, 0.6]);
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.05])}>
        <Spot x={330} y={900} r={380} shadowY={1180} />
        <G x={330} y={900} s={1.9}><Masked lift={ease(t, ti, 0.6) * 0.9} face="wavy" /></G>
        <G x={810} y={900} s={0.9} o={ease(t, ti)}><Battery level={lvl} /></G>
        <G x={810} y={1080} o={ease(t, ti + 0.4)}><Label x={0} y={0} text="faire semblant" size={66} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="à l'intérieur" t={t} size={145} highlight="intérieur" />
      </Screen>
      <Sfx at={ti} file="drain.wav" volume={0.4} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const te = wt(4, "effondre") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <G x={830} y={560} s={1.1}><Moon /></G>
        <Spot y={1000} r={460} shadowY={1320} />
        <G x={CX} y={1000} s={2.4}><Head eyes="open" brows="worried" mouth="wavy" /></G>
        <G x={CX} y={640} s={1.3} o={ease(t, te, 0.6)}><RainCloud t={t} /></G>
        <G x={300 - ease(t, 0, 0.6) * 40} y={1290} s={0.8} r={-80 * ease(t, 0, 0.6)}><Mask /></G>
      </Cam>
      <Screen>
        <PTitle text="le soir, seul" t={t} size={145} highlight="seul" />
      </Screen>
      <Sfx at={0.1} file="whoosh.wav" volume={0.3} />
      <Sfx at={te} file="drone.wav" volume={0.22} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const ts = wt(5, "souriante") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <Spot y={880} r={480} shadowY={1180} />
        <G x={CX} y={880} s={2.5}><Masked /></G>
        <G x={CX} y={1320} s={usePop(ts, 9)}><Label x={0} y={0} text="« souriante »" size={110} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la dépression" t={t} size={145} />
      </Screen>
      <Sfx at={ts} file="pop2.wav" volume={0.4} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tb = wt(6, "bien", 1) - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.08, 1])}>
        <G x={CX} y={620} s={usePop(0.3, 9)}><Bubble text="« il a l'air bien… »" w={640} size={70} tail={1} /></G>
        <Spot x={330} y={1060} r={380} shadowY={1330} />
        <G x={330} y={1060} s={1.8}><Masked /></G>
        <G x={800} y={1040} s={1.8}><Head eyes="closed" brows="relaxed" mouth="smile" /></G>
        <G x={CX} y={1360} o={ease(t, tb)}><Label x={0} y={0} text="≠ il va bien" size={86} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={0.3} file="pop.wav" volume={0.35} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const te = wt(7, "energie") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1, 1.05])}>
        <Spot y={820} r={420} shadowY={1060} />
        <G x={CX} y={820 + ease(t, te, 0.8) * 40} s={1.9}><Mask /></G>
        <G x={CX} y={1240} s={0.9} o={ease(t, te)}><Battery level={tween(t, [te, te + 1.2], [3, 0.5])} /></G>
      </Cam>
      <Screen>
        <PTitle text="un masque épuisant" t={t} size={125} highlight="épuisant" />
      </Screen>
      <Sfx at={te} file="drain.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const td = wt(8, "deux") - 0.2;
  const tv = wt(8, "vraiment") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1, 1.04])}>
        <G x={380} y={540} s={usePop(td, 9)}><Bubble text="« ça va ? »" w={380} size={70} tail={-1} /></G>
        <G x={600} y={720} s={usePop(tv, 9)}><Bubble text="« et vraiment, ça va ? »" w={700} size={66} tail={-1} color={ACCENT} /></G>
        <Spot x={290} y={1170} r={320} shadowY={1380} />
        <G x={290} y={1210} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={790} y={1210} s={1.4}><Masked lift={ease(t, tv + 0.5, 0.8) * 0.45} /></G>
      </Cam>
      <Screen>
        <PTitle text="demander deux fois" t={t} size={125} highlight="deux fois" />
      </Screen>
      <Sfx at={td} file="pop.wav" volume={0.35} />
      <Sfx at={tv} file="chime.wav" volume={0.4} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tm = wt(9, "medecin") - 0.3;
  const tk = wt(9, "masque") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        <Spot x={300} y={950} r={360} shadowY={1200} />
        <Spot x={790} y={950} r={360} shadowY={1200} />
        <G x={300} y={950} s={1.7}><Masked lift={ease(t, tk, 0.9)} /></G>
        <G x={790} y={950} s={1.6 * usePop(tm, 9)}><Doctor /></G>
      </Cam>
      <Screen>
        <PTitle text="enlever le masque" t={t} size={125} highlight="masque" />
      </Screen>
      <Sfx at={tm} file="ding2.wav" volume={0.4} />
      <Sfx at={tk} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "temps") - 0.1} seed="so11" />;

export const SOURIANTE_SECONDS = VO.duration + TAIL;
export const ShortSouriante = () => (
  <PremiumShort
    VO={VO}
    voice="vo-souriante.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["sourire", "normal", "reflexe", "interieur", "semblant", "effondre", "souriante", "piege", "bien", "masque", "energie", "vraiment", "medecin"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
