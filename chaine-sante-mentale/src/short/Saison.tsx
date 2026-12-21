// Short « La dépression saisonnière » (sous-sujet dépression, série 3, premium calme). Script : vo/saison.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Body, G, Head, Zz } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bed, Label, RainCloud, SunIcon } from "./vkit";
import { timing } from "./voshort";
import { Brain, Bubble, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Candy, EndShotP, LightBox, Row, Scale, Snowflake } from "./depkit";
import VO from "../data/saison.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

/** Slow, sparse snowfall (calm: 7 flakes, slow drift). */
const Snow = ({ t, o = 1 }: { t: number; o?: number }) => (
  <g opacity={o * 0.5}>
    {[120, 300, 470, 640, 790, 930, 210].map((x, i) => (
      <G key={i} x={x + Math.sin(t * 0.8 + i) * 14} y={460 + ((t * 60 + i * 140) % 900)}><Snowflake s={0.7 + (i % 3) * 0.2} /></G>
    ))}
  </g>
);

const S1 = () => {
  const t = useT();
  const te = wt(0, "effondrer") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.08, 1])}>
        <Snow t={t} />
        <Spot y={1000} r={520} shadowY={1330} />
        <G x={CX} y={1000} s={2.6}><Head eyes="open" brows={t > te ? "worried" : "relaxed"} mouth={t > te ? "flat" : "smile"} /></G>
      </Cam>
      <Screen>
        <PTitle text="Chaque hiver…" t={t} at={0} size={150} highlight="hiver" />
      </Screen>
      <Sfx at={te} file="deflate.wav" volume={0.35} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const ts = wt(1, "saisonniere") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1, 1.05])}>
        <Snow t={t + 3} />
        <Spot y={920} r={480} shadowY={1220} />
        <G x={CX} y={1000} s={2.0}><Head eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX} y={560} s={1.2}><RainCloud t={t} /></G>
        <G x={CX} y={1330} s={usePop(ts, 9)}><Label x={0} y={0} text="saisonnière" size={110} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="une dépression" t={t} size={140} />
      </Screen>
      <Sfx at={ts} file="pop2.wav" volume={0.4} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const tl = wt(2, "lumiere") - 0.3;
  const th = wt(2, "horloge") - 0.3;
  const sun = tween(t, [tl, tl + 1], [1.6, 0.6]);
  const spin = t > th ? (t - th) * 400 : 0;
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.05])}>
        <G x={800} y={600} s={sun}><SunIcon /></G>
        <Spot y={1050} r={460} shadowY={1330} />
        <G x={CX} y={1050} s={2.1}><Brain /></G>
        <G x={CX} y={1040} o={ease(t, th)}>
          <circle r={80} fill="#F5F0E6" stroke="#222" strokeWidth={8} />
          <Ink d={`M0 0 L${Math.cos((spin * Math.PI) / 180) * 55} ${Math.sin((spin * Math.PI) / 180) * 55} M0 0 L${Math.cos((spin * Math.PI) / 360) * -35} ${Math.sin((spin * Math.PI) / 360) * -35}`} width={8} color={ACCENT} />
        </G>
      </Cam>
      <Screen>
        <PTitle text="moins de lumière" t={t} size={130} highlight="lumière" />
      </Screen>
      <Sfx at={tl} file="drain.wav" volume={0.35} />
      <Sfx at={th} file="tick.wav" volume={0.35} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const te = wt(3, "epuise") - 0.3;
  const td = wt(3, "dort") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <G x={CX} y={680} s={0.8 * usePop(te, 9)}><Battery level={0.7} /></G>
        <G x={CX} y={1100} s={1.2}><Bed /></G>
        <G x={CX - 240} y={1070} s={0.7}><Head eyes="closed" brows="worried" mouth="flat" /></G>
        {t > td && <Zz t={t - td} x={CX - 160} y={940} size={60} />}
      </Cam>
      <Screen>
        <PTitle text="épuisé" t={t} size={160} highlight="épuisé" />
      </Screen>
      <Sfx at={te} file="drain.wav" volume={0.35} />
      <Sfx at={td} file="yawn.wav" volume={0.35} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const ts = wt(4, "sucre") - 0.3;
  const tp = wt(4, "poids") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1, 1.05])}>
        <G x={CX} y={700} s={1.8 * usePop(ts, 9)}><Candy /></G>
        <G x={CX} y={1180} s={1.3} o={ease(t, tp)}><Scale tilt={tween(t, [tp, tp + 0.6], [0, -12])} /></G>
      </Cam>
      <Screen>
        <PTitle text="envie de sucre" t={t} size={140} highlight="sucre" />
      </Screen>
      <Sfx at={ts} file="pop2.wav" volume={0.4} />
      <Sfx at={tp} file="creak.wav" volume={0.35} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const ta = wt(5, "automne") - 0.3;
  const tpr = wt(5, "printemps") - 0.3;
  const seasons = [
    { l: "automne", c: GREY, at: ta }, { l: "hiver", c: GREY, at: ta + 0.5 },
    { l: "printemps", c: ACCENT, at: tpr }, { l: "été", c: ACCENT, at: tpr + 0.4 },
  ];
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.04])}>
                {seasons.map((s, i) => (
          <G key={i} x={i % 2 ? 780 : 300} y={i < 2 ? 700 : 1120} o={ease(t, s.at)}>
            <G y={-60} s={1.0}>{i < 2 ? <RainCloud t={t} /> : <SunIcon />}</G>
            <Label x={0} y={180} text={s.l} size={80} color={s.c} />
          </G>
        ))}
      </Cam>
      <Screen>
        <PTitle text="ça revient" t={t} size={150} highlight="revient" />
      </Screen>
      <Sfx at={ta} file="drone.wav" volume={0.2} />
      <Sfx at={tpr} file="chime.wav" volume={0.35} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const tb = wt(6, "blues") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1.08, 1])}>
        <Snow t={t} />
        <G x={CX} y={620} s={usePop(tb, 9)}><Bubble text="« juste le blues de l'hiver »" w={800} size={62} tail={0} /></G>
        <Spot y={1060} r={480} shadowY={1380} />
        <G x={CX} y={1060} s={2.5}><Head eyes="open" brows="worried" mouth="flat" /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={tb} file="pop.wav" volume={0.4} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const tg = wt(7, "gene") - 0.3;
  const ts = wt(7, "soigne") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.05])}>
        <Spot y={880} r={460} shadowY={1180} />
        <G x={CX} y={880} s={2.4}><Head eyes="open" brows={t > ts ? "relaxed" : "worried"} mouth={t > ts ? "smile" : "flat"} /></G>
        <G x={CX} y={1330} o={ease(t, tg)}><Label x={0} y={0} text="au quotidien ?" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça se soigne" t={t} size={150} highlight="soigne" />
      </Screen>
      <Sfx at={ts} file="chime.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const tm = wt(8, "matin") - 0.3;
  const u = ease(t, 0.1, 3);
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.04])}>
        <G x={860} y={760 - u * 220} s={1.6}><SunIcon /></G>
        <Ink d="M100 1300 H980" width={6} color={GREY} />
        <G x={260 + u * 300} y={830} s={1.1}>
          <Head eyes="open" brows="relaxed" mouth="smile" />
          <Body walk={t * 6} />
        </G>
        <G x={300} y={600} o={ease(t, tm)}><Label x={0} y={0} text="le matin" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la lumière du jour" t={t} size={125} highlight="lumière" />
      </Screen>
      <Sfx at={tm} file="chime.wav" volume={0.35} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tl = wt(9, "luminotherapie") - 0.3;
  const tm = wt(9, "medecin") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.04])}>
        <Spot y={800} r={440} shadowY={1000} />
        <G x={CX} y={780} s={1.3}><LightBox on={ease(t, tl, 0.6)} /></G>
        <Row t={t} at={tm} y={1250} label="sur conseil médical" I={() => <G s={0.6}><Doctor /></G>} />
      </Cam>
      <Screen>
        <PTitle text="la luminothérapie" t={t} size={125} highlight="luminothérapie" />
      </Screen>
      <Sfx at={tl} file="click.wav" volume={0.45} />
      <Sfx at={tm} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "pese") - 0.1} seed="sa11" />;

export const SAISON_SECONDS = VO.duration + TAIL;
export const ShortSaison = () => (
  <PremiumShort
    VO={VO}
    voice="vo-saison.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["hiver", "effondrer", "saisonniere", "lumiere", "horloge", "epuise", "sucre", "poids", "automne", "printemps", "piege", "blues", "soigne", "matin", "luminotherapie", "medecin"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
