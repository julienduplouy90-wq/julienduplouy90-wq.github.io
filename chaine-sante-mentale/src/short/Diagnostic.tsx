// Short « Bipolarité : pourquoi le diagnostic prend des années » (sous-sujet bipolarité, v3 premium calme). Script : vo/diagnostic.txt.
// Règle (retour utilisateur) : pas d'éclats ni d'apparitions rapides en arrière-plan ; mouvements amples et lents.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, RainCloud, SunIcon } from "./vkit";
import { Mark, timing } from "./voshort";
import { Bubble, Doctor, Door } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, EndShotP, wavePath } from "./depkit";
import VO from "../data/diagnostic.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.5) => tween(t, [a, a + d], [0, 1]);
// The bipolar wave used across shots: starts DOWN (depression), then up (excitation).
const WAVE = (p: number, amp = 260) => wavePath(120, 960, 980, () => amp, 1.5, -1, p);

// 1 — Often takes years to be diagnosed
const S1 = () => {
  const t = useT();
  const ta = wt(0, "annees") - 0.3;
  const year = Math.floor(tween(t, [0.3, 3.2], [2016, 2025.99]));
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1.06, 1])}>
        <Spot y={820} r={420} shadowY={1060} />
        <G x={CX} y={820} s={2}><Calendar /></G>
        <G x={CX} y={1250} o={ease(t, 0.2, 0.3)}><Label x={0} y={0} text={`${year}`} size={150} color={t > ta ? ACCENT : undefined} /></G>
      </Cam>
      <Screen>
        <PTitle text="Trouble bipolaire" t={t} at={0} size={135} highlight="bipolaire" />
      </Screen>
      <Sfx at={0.3} file="page.wav" volume={0.35} />
      <Sfx at={ta} file="tick.wav" volume={0.3} />
    </>
  );
};

// 2 — On average, nearly ten years
const S2 = () => {
  const t = useT();
  const td = wt(1, "dix") - 0.5;
  const n = Math.round(tween(t, [0.1, td + 0.4], [0, 10]));
  return (
    <>
      <Cam z={tween(t, [0, 2], [1, 1.06])}>
        <Spot y={900} r={500} shadowY={1180} />
        <G x={CX} y={900}><Label x={0} y={80} text={`≈ ${n} ans`} size={230} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="en moyenne" t={t} size={145} />
      </Screen>
      <Sfx at={0.1} file="riser.wav" volume={0.3} />
      <Sfx at={td + 0.4} file="thump.wav" volume={0.45} />
    </>
  );
};

// 3 — Because it often starts with a depression
const S3 = () => {
  const t = useT();
  const td = wt(2, "depression") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.04])}>
        <Ink d="M100 980 H980" width={5} color={GREY} />
        <Ink d={WAVE(tween(t, [td - 0.6, td + 0.6], [0, 0.34]))} width={12} color={ACCENT} />
        <G x={300} y={720} o={ease(t, td, 0.4)}><RainCloud t={t} /></G>
        <Label x={300} y={1340} text="dépression" size={76} o={ease(t, td, 0.4)} />
      </Cam>
      <Screen>
        <PTitle text="ça commence par…" t={t} size={130} />
      </Screen>
      <Sfx at={td} file="drone.wav" volume={0.22} />
    </>
  );
};

// 4 — The depression is treated… without seeing the other side
const S4 = () => {
  const t = useT();
  const tv = wt(3, "versant") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.04])}>
        <Ink d="M100 980 H980" width={5} color={GREY} />
        <Ink d={WAVE(0.34)} width={12} color={ACCENT} />
        <Ink d={WAVE(1)} width={8} color={GREY} opacity={ease(t, tv, 0.5) * 0.6} />
        <G x={300} y={1340} s={1.2 * usePop(0.2, 9)}><Capsule /></G>
        <G x={640} y={540} s={usePop(tv, 9)} r={10}><Mark text="?" size={200} /></G>
      </Cam>
      <Screen>
        <PTitle text="l'autre versant ?" t={t} size={130} highlight="versant" />
      </Screen>
      <Sfx at={0.2} file="ding1.wav" volume={0.35} />
      <Sfx at={tv} file="pop2.wav" volume={0.4} />
    </>
  );
};

// 5 — Mild excitation phases pass for being in good shape
const S5 = () => {
  const t = useT();
  const tf = wt(4, "forme") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
        <Spot y={950} r={480} shadowY={1280} />
        <G x={CX} y={950} s={2.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={CX + 300} y={640} s={1.2 * usePop(0.3, 9)}><SunIcon /></G>
        <G x={CX} y={1360} s={usePop(tf, 9)}><Label x={0} y={0} text="« la grande forme ! »" size={82} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça passe inaperçu" t={t} size={130} highlight="inaperçu" />
      </Screen>
      <Sfx at={0.3} file="chime.wav" volume={0.35} />
      <Sfx at={tf} file="pop.wav" volume={0.35} />
    </>
  );
};

// 6 — And we rarely see a doctor when we feel good
const S6 = () => {
  const t = useT();
  const tr = wt(5, "rarement") - 0.3;
  const away = ease(t, tr, 1.4);
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.04])}>
        <Spot x={300} y={950} r={380} shadowY={1150} />
        <G x={300} y={950} s={1.4}><Door open={0} /></G>
        <G x={300} y={690} s={0.6}><Doctor /></G>
        <G x={620 + away * 260} y={1000} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" look={[20, 0]} /></G>
      </Cam>
      <Screen>
        <PTitle text="on ne consulte pas" t={t} size={125} />
      </Screen>
      <Sfx at={tr} file="whoosh.wav" volume={0.3} />
    </>
  );
};

// 7 — The trap: treating only the depression, without an adapted long-term treatment
const S7 = () => {
  const t = useT();
  const ts = wt(6, "seulement") - 0.3;
  const tf = wt(6, "fond") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1.08, 1])}>
        <Ink d="M100 980 H980" width={5} color={GREY} />
        <Ink d={WAVE(1)} width={12} color={ACCENT} />
        <G x={260} y={660} s={1.2 * usePop(ts, 9)}><Capsule /></G>
        <Label x={260} y={770} text="dépression" size={56} o={ease(t, ts, 0.3)} />
        <Ink d="M260 810 V1150 M235 1120 l25 30 l25 -30" width={7} color={GREY} p={ease(t, ts + 0.2, 0.4)} />
        <G x={720} y={560} s={1.4 * usePop(tf, 9)}><Bolt /></G>
        <G x={720} y={720} o={ease(t, tf + 0.2, 0.3)}><Label x={0} y={0} text="et l'excitation ?" size={64} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ts} file="ding1.wav" volume={0.35} />
      <Sfx at={tf} file="whip.wav" volume={0.35} />
    </>
  );
};

// 8 — Telling your doctor about times you were "too energetic" matters
const S8 = () => {
  const t = useT();
  const tf = wt(7, "forme") - 0.5;
  return (
    <>
      <Cam z={tween(t, [0, 3.9], [1, 1.05])}>
        <Spot x={290} y={1020} r={340} shadowY={1240} />
        <Spot x={800} y={1020} r={340} shadowY={1240} />
        <G x={290} y={1020} s={1.6}><Head eyes="open" brows="relaxed" mouth="o" /></G>
        <G x={800} y={1020} s={1.6}><Doctor /></G>
        <G x={CX} y={640} s={usePop(tf, 9)}><Bubble text="« j'étais trop en forme »" w={760} size={62} tail={-1} /></G>
      </Cam>
      <Screen>
        <PTitle text="dis-le au médecin" t={t} size={125} highlight="médecin" />
      </Screen>
      <Sfx at={tf} file="pop.wav" volume={0.4} />
    </>
  );
};

// 9 — Can refer you to a psychiatrist, or an expert centre
const S9 = () => {
  const t = useT();
  const tp = wt(8, "psychiatre") - 0.3;
  const te = wt(8, "expert") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.04])}>
        <G x={CX} y={600} s={1.2}><Doctor /></G>
        <Ink d="M480 760 L300 960" width={10} color={ACCENT} p={ease(t, tp - 0.2, 0.4)} />
        <Ink d="M600 760 L780 960" width={10} color={ACCENT} p={ease(t, te - 0.2, 0.4)} />
        <G x={290} y={1130} s={1.3 * usePop(tp, 9)}><Doctor /></G>
        <Label x={290} y={1350} text="psychiatre" size={68} o={ease(t, tp, 0.3)} />
        <G x={790} y={1140} s={usePop(te, 9)}>
          <Ink d="M-150 120 V-60 L0 -150 L150 -60 V120 z M-50 120 v-80 h100 v80 M-110 -20 h50 v40 h-50 z M60 -20 h50 v40 h-50 z" width={8} fill={PAPER} />
        </G>
        <Label x={790} y={1350} text="centre expert" size={68} color={ACCENT} o={ease(t, te, 0.3)} />
      </Cam>
      <Screen>
        <PTitle text="être orienté" t={t} size={140} highlight="orienté" />
      </Screen>
      <Sfx at={tp} file="ding1.wav" volume={0.4} />
      <Sfx at={te} file="ding2.wav" volume={0.4} />
    </>
  );
};

// 10 — The earlier the diagnosis, the better the mood can be stabilised
const S10 = () => {
  const t = useT();
  const ts = wt(9, "stabiliser") - 0.4;
  const calm = ease(t, ts - 0.4, 1.2);
  const d = wavePath(120, 960, 1100, (u) => 200 * (1 - calm * Math.min(1, u * 1.6)), 2, -1);
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1, 1.04])}>
        <Ink d="M100 1100 H980" width={5} color={GREY} />
        <Ink d={d} width={12} color={ACCENT} />
        <G x={CX} y={640} s={1.6}><Head eyes="open" brows="relaxed" mouth={calm > 0.6 ? "smile" : "flat"} /></G>
      </Cam>
      <Screen>
        <PTitle text="plus tôt, plus stable" t={t} size={120} highlight="stable" />
      </Screen>
      <Sfx at={ts} file="chime.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "temps") - 0.1} seed="g11" />;

export const DIAGNOSTIC_SECONDS = VO.duration + TAIL;
export const ShortDiagnostic = () => (
  <PremiumShort
    VO={VO}
    voice="vo-diagnostic.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["annees", "dix", "depression", "versant", "excitation", "forme", "rarement", "piege", "seulement", "fond", "medecin", "psychiatre", "expert", "tot", "stabiliser"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
