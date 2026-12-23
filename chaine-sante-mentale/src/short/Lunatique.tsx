// Short « "Je suis un peu bipolaire" : ce que ce n'est pas » (sous-sujet bipolarité, v3 premium calme). Script : vo/lunatique.txt.
// Règle (retour utilisateur) : pas d'éclats ni d'apparitions rapides en arrière-plan ; mouvements amples et lents.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, RainCloud, SunIcon } from "./vkit";
import { timing } from "./voshort";
import { Brain, Bubble, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, Dot, EndShotP, Row, wavePath, Zip } from "./depkit";
import VO from "../data/lunatique.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.5) => tween(t, [a, a + d], [0, 1]);

// 1 — "I'm a bit bipolar": said about mood swings
const S1 = () => {
  const t = useT();
  const tb = wt(0, "bipolaire") - 0.3;
  const th = wt(0, "humeur") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1.08, 1])}>
        <G x={CX} y={620} s={usePop(0.15, 9)}><Bubble text="« je suis un peu bipolaire »" w={820} size={64} tail={0} /></G>
        <Spot y={1050} r={480} shadowY={1370} />
        <G x={CX} y={1050} s={2.5}><Head eyes="open" brows={t > th ? "worried" : "relaxed"} mouth={t > th ? "flat" : "smile"} /></G>
      </Cam>
      <Screen>
        <PTitle text="« Un peu bipolaire » ?" t={t} at={0} size={120} highlight="bipolaire" />
      </Screen>
      <Sfx at={0.15} file="pop.wav" volume={0.4} />
      <Sfx at={tb} file="whisper.wav" volume={0.3} />
    </>
  );
};

// 2 — Not changing mood during the day
const S2 = () => {
  const t = useT();
  const tj = wt(1, "journee") - 0.3;
  const d = wavePath(150, 930, 900, () => 70, 7, 1, ease(t, 0.2, 1.4));
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.05])}>
        <G x={150} y={640} s={0.9}><SunIcon /></G>
        <G x={930} y={640} s={0.9}><Ink d="M10 -60 a60 60 0 1 0 45 98 a48 48 0 1 1 -45 -98 z" width={7} /></G>
        <Ink d="M150 1040 H930" width={6} color={GREY} />
        <Label x={CX} y={1120} text="une journée" size={66} color={GREY} />
        <Ink d={d} width={9} />
        <Ink d="M160 700 L920 1100 M920 700 L160 1100" width={18} color={ACCENT} p={draw(t, tj + 0.3, 0.3)} />
      </Cam>
      <Screen>
        <PTitle text="pas des sautes d'humeur" t={t} size={108} highlight="humeur" />
      </Screen>
      <Sfx at={tj + 0.3} file="scribble.wav" volume={0.4} />
    </>
  );
};

// 3 — Real episodes: depression on one side, excitation on the other
const S3 = () => {
  const t = useT();
  const td = wt(2, "depression") - 0.3;
  const te = wt(2, "excitation") - 0.3;
  const p = tween(t, [td - 0.6, te + 0.6], [0, 1]);
  const d = wavePath(120, 960, 900, () => 240, 1, -1, p);
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1, 1.04])}>
        <Ink d="M100 900 H980" width={5} color={GREY} />
        <Ink d={d} width={12} color={ACCENT} />
        <G x={330} y={1250} o={ease(t, td, 0.4)}><Label x={0} y={0} text="dépression" size={76} /></G>
        <G x={780} y={1170} s={0.9} o={ease(t, td, 0.4)}><RainCloud t={t} /></G>
        <G x={740} y={590} o={ease(t, te, 0.4)}><Label x={0} y={0} text="excitation" size={76} color={ACCENT} /></G>
        <G x={950} y={540} s={1.2} o={ease(t, te, 0.4)}><Bolt /></G>
      </Cam>
      <Screen>
        <PTitle text="de vrais épisodes" t={t} size={125} highlight="épisodes" />
      </Screen>
      <Sfx at={td} file="drone.wav" volume={0.2} />
      <Sfx at={te} file="riser.wav" volume={0.3} />
    </>
  );
};

// 4 — They last days, weeks, sometimes more
const S4 = () => {
  const t = useT();
  const ws = [wt(3, "jours"), wt(3, "semaines"), wt(3, "plus")].map((x) => x - 0.2);
  const labels = ["des jours", "des semaines", "parfois plus"];
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <Spot y={760} r={400} shadowY={980} />
        <G x={CX} y={760} s={2}><Calendar marks={Math.min(6, Math.floor(tween(t, [ws[0], ws[2] + 0.5], [0, 6.99])))} /></G>
        {labels.map((l, i) => (
          <G key={l} x={CX} y={1100 + i * 120} o={ease(t, ws[i], 0.3)}>
            <Label x={0} y={0} text={l} size={80} color={i === 2 ? ACCENT : undefined} />
          </G>
        ))}
      </Cam>
      <Screen>
        <PTitle text="ça dure" t={t} size={150} highlight="dure" />
      </Screen>
      {ws.map((w) => (
        <Sfx key={w} at={w} file="tick.wav" volume={0.3} />
      ))}
    </>
  );
};

// 5 — Between two episodes, one can be completely fine
const S5 = () => {
  const t = useT();
  const tb = wt(4, "bien") - 0.3;
  const d = wavePath(100, 980, 1260, (u) => (u > 0.32 && u < 0.68 ? 0 : 120), 2, -1, ease(t, 0, 0.8));
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <Spot y={820} r={440} shadowY={1060} />
        <G x={CX} y={820} s={2.3}><Head eyes="open" brows="relaxed" mouth={t > tb - 0.4 ? "smile" : "flat"} /></G>
        <G x={CX + 250} y={600} s={usePop(tb, 9) * 1.2}><SunIcon /></G>
        <Ink d={d} width={10} color={GREY} />
        <Ink d="M380 1260 H700" width={14} color={ACCENT} p={ease(t, tb, 0.4)} />
      </Cam>
      <Screen>
        <PTitle text="entre deux : ça va" t={t} size={125} highlight="ça va" />
      </Screen>
      <Sfx at={tb} file="chime.wav" volume={0.4} />
    </>
  );
};

// 6 — About 1 to 2 people in 100
const S6 = () => {
  const t = useT();
  const td = wt(5, "deux") - 0.3;
  const red = [34, 77];
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1.04, 1])}>
        {new Array(100).fill(0).map((_, i) => {
          const x = 150 + (i % 10) * 87;
          const y = 520 + Math.floor(i / 10) * 82;
          const isRed = red.includes(i) && t > td;
          return (
            <G key={i} x={x} y={y} s={(isRed ? 1.7 : 1) * 0.95} o={ease(t, 0.05 + (Math.floor(i / 10) * 0.05), 0.4)}>
              <Dot color={isRed ? ACCENT : undefined} />
            </G>
          );
        })}
        <G x={CX} y={1390} o={ease(t, td, 0.3)}><Label x={0} y={0} text="1 à 2 sur 100" size={100} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="1 à 2 % des gens" t={t} size={130} highlight="%" />
      </Screen>
      <Sfx at={td} file="pop2.wav" volume={0.4} />
    </>
  );
};

// 7 — The trap: using the word lightly makes the illness invisible
const S7 = () => {
  const t = useT();
  const ti = wt(6, "invisible") - 0.3;
  const fade = tween(t, [ti, ti + 0.9], [1, 0.12]);
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1.08, 1])}>
        <G x={CX} y={620} o={ease(t, 0.3, 0.3)}><Label x={0} y={0} text="« t'es bipolaire ou quoi ? »" size={70} /></G>
        <Spot y={1060} r={480} shadowY={1380} />
        <G x={CX} y={1060} s={2.6} o={fade}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={1350} o={ease(t, ti + 0.4, 0.4)}><Label x={0} y={0} text="invisible" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ti} file="deflate.wav" volume={0.4} />
    </>
  );
};

// 8 — And it can stop someone from daring to talk about it
const S8 = () => {
  const t = useT();
  const tp = wt(7, "parler") - 0.3;
  const z = usePop(tp, 8);
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.06])}>
        <Spot y={920} r={500} shadowY={1260} />
        <G x={CX} y={920} s={2.7}>
          <Head eyes="open" brows="worried" mouth="flat" />
          {z > 0 && <G y={44} s={z * 1.3}><Zip /></G>}
        </G>
      </Cam>
      <Screen>
        <PTitle text="on n'ose plus en parler" t={t} size={110} highlight="parler" />
      </Screen>
      <Sfx at={tp} file="click.wav" volume={0.5} />
    </>
  );
};

// 9 — An illness, not a character trait
const S9 = () => {
  const t = useT();
  const tm = wt(8, "maladie") - 0.2;
  const tc = wt(8, "caractere") - 0.3;
  return (
    <>
      <Cam z={punch(t, 0.015)}>
        <Spot y={760} r={460} shadowY={1020} />
        <G x={CX} y={760} s={2.2 * usePop(tm, 9)}><Brain color={ACCENT} /></G>
        <G x={CX} y={1200} o={ease(t, tc, 0.3)}>
          <Label x={0} y={0} text="trait de caractère" size={80} color={GREY} />
          <Ink d="M-330 -24 L330 6" width={14} color={ACCENT} p={draw(t, tc + 0.4, 0.25)} />
        </G>
      </Cam>
      <Screen>
        <PTitle text="une maladie" t={t} size={150} highlight="maladie" />
      </Screen>
      <Sfx at={tm} file="thump.wav" volume={0.4} />
      <Sfx at={tc + 0.4} file="scribble.wav" volume={0.4} />
    </>
  );
};

// 10 — With treatment and follow-up, a stable life is possible
const S10 = () => {
  const t = useT();
  const tt = wt(9, "traitement") - 0.2;
  const tsv = wt(9, "suivi") - 0.2;
  const ts = wt(9, "stable") - 0.3;
  const d = wavePath(120, 960, 1150, (u) => 140 * Math.max(0, 1 - u * 1.8), 2.5, 1, ease(t, ts - 0.4, 0.9));
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.04])}>
        <Row t={t} at={tt} y={620} label="un traitement" I={() => <Capsule />} />
        <Row t={t} at={tsv} y={880} label="un suivi" I={() => <G s={0.7}><Doctor /></G>} />
        <Ink d={d} width={12} color={ACCENT} />
        <G x={CX} y={1330} o={ease(t, ts + 0.3, 0.3)}><Label x={0} y={0} text="une vie stable" size={76} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça se soigne" t={t} size={145} highlight="soigne" />
      </Screen>
      <Sfx at={tt + 0.05} file="ding1.wav" volume={0.4} />
      <Sfx at={tsv + 0.05} file="ding2.wav" volume={0.4} />
      <Sfx at={ts} file="chime.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "bipolaire") - 0.1} seed="l11" />;

export const LUNATIQUE_SECONDS = VO.duration + TAIL;
export const ShortLunatique = () => (
  <PremiumShort
    VO={VO}
    voice="vo-lunatique.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["bipolaire", "humeur", "journee", "episodes", "depression", "excitation", "semaines", "bien", "cent", "piege", "invisible", "parler", "maladie", "caractere", "traitement", "suivi", "stable"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
