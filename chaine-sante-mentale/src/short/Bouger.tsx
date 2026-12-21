// Short « Dépression : bouger, ça aide » (série 4, premium calme). Script : vo/bouger.txt.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Armchair, Battery, Body, Calendar, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label } from "./vkit";
import { People, timing } from "./voshort";
import { Bubble, Cross, Moon, Shoe } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, EndShotP, Row } from "./depkit";
import VO from "../data/bouger.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

const Walker = ({ t, s = 1 }: { t: number; s?: number }) => (
  <G s={s}>
    <Body walk={t * 6} />
    <Head eyes="open" brows="relaxed" mouth="smile" />
  </G>
);

const S1 = () => {
  const t = useT();
  const tr = wt(0, "recommande") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3], [1.08, 1])}>
        <Spot y={950} r={420} shadowY={1230} />
        <G x={CX + Math.sin(t * 0.6) * 40} y={640} s={1.05}><Walker t={t} /></G>
        <G x={CX} y={1380} o={ease(t, tr)}><Label x={0} y={0} text="c'est recommandé" size={88} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="dépression : bouger aide" t={t} at={0} size={110} highlight="bouger" />
      </Screen>
      <Sfx at={tr} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const tm = wt(1, "marche") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.1], [1, 1.05])}>
        <G x={CX} y={700}><Label x={0} y={0} text="être sportif" size={110} color={GREY} /></G>
        <G x={CX} y={690}><Cross p={ease(t, 0.6, 0.35)} size={200} /></G>
        <Spot y={1080} r={380} shadowY={1300} />
        <G x={CX} y={1080} s={2 * usePop(tm, 9)}><Shoe /></G>
        <G x={CX} y={1330} o={ease(t, tm + 0.2)}><Label x={0} y={0} text="une marche rapide" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="pas besoin" t={t} size={150} />
      </Screen>
      <Sfx at={0.6} file="swish.wav" volume={0.35} />
      <Sfx at={tm} file="pop.wav" volume={0.35} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const ts = wt(2, "semaine") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1, 1.05])}>
        <G x={CX} y={680} s={usePop(0.2, 9)}><Label x={0} y={0} text="30 min" size={190} color={ACCENT} /></G>
        <Spot y={1060} r={400} shadowY={1330} />
        <G x={CX} y={1060} s={1.8 * usePop(ts, 9)}><Calendar marks={Math.floor(tween(t, [ts, ts + 1.4], [0, 3.99]))} /></G>
      </Cam>
      <Screen>
        <PTitle text="quelques fois par semaine" t={t} size={110} />
      </Screen>
      <Sfx at={0.2} file="pop2.wav" volume={0.35} />
      <Sfx at={ts} file="tick.wav" volume={0.35} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.04])}>
        <Row t={t} at={wt(3, "sommeil") - 0.3} y={620} label="le sommeil" I={() => <G s={0.8}><Moon /></G>} />
        <Row t={t} at={wt(3, "stress") - 0.3} y={900} label="le stress" I={() => <G s={0.8}><Bolt /></G>} />
        <Row t={t} at={wt(3, "humeur") - 0.3} y={1180} label="l'humeur" I={() => <G s={0.6}><Head eyes="open" brows="relaxed" mouth="smile" /></G>} />
      </Cam>
      <Screen>
        <PTitle text="ça aide" t={t} size={160} highlight="aide" />
      </Screen>
      <Sfx at={wt(3, "sommeil") - 0.3} file="ding1.wav" volume={0.35} />
      <Sfx at={wt(3, "stress") - 0.3} file="ding2.wav" volume={0.35} />
      <Sfx at={wt(3, "humeur") - 0.3} file="ding3.wav" volume={0.35} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const tc = wt(4, "controle") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1, 1.05])}>
        {[0, 1, 2, 3].map((i) => (
          <G key={i} x={220 + i * 210} y={1200 - i * 150} s={usePop(0.15 + i * 0.25, 9)}><Ink d="M-80 0 h160 v40 h-160 z" width={8} /></G>
        ))}
        <G x={850} y={630} s={0.8 * usePop(tc, 9)}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={430} y={640} o={ease(t, tc)}><Label x={0} y={0} text="+ de contrôle" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="un pas après l'autre" t={t} size={120} />
      </Screen>
      <Sfx at={tc} file="chime.wav" volume={0.3} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const tc = wt(5, "cinq") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
        <Spot y={900} r={380} shadowY={1160} />
        <G x={CX} y={900} s={1.5}><Battery level={0.15} /></G>
        <G x={CX} y={1260} s={usePop(tc, 9)}><Label x={0} y={0} text="commence par 5 min" size={96} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="épuisé ?" t={t} size={160} />
      </Screen>
      <Sfx at={0.2} file="drain.wav" volume={0.3} />
      <Sfx at={tc} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const te = wt(6, "envie") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1.08, 1])}>
        <G x={CX} y={640} s={usePop(Math.max(0.2, te - 0.5), 9)}><Bubble text="« quand j'aurai envie »" w={700} size={66} tail={0} /></G>
        <G x={CX} y={1120} s={1.1}><Armchair /></G>
        <G x={CX} y={960} s={1.1}><Head eyes="open" brows="worried" mouth="flat" /></G>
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
  const ta = wt(7, "apres") - 0.3;
  const tv = wt(7, "avant") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1, 1.05])}>
        <G x={CX} y={760} s={usePop(Math.max(0.2, tv - 0.6), 9)}><Label x={0} y={0} text="1. bouger" size={130} /></G>
        <Ink d="M540 860 V1000 M500 960 l40 40 l40 -40" width={10} p={ease(t, ta, 0.4)} />
        <G x={CX} y={1160} s={usePop(ta + 0.2, 9)}><Label x={0} y={0} text="2. l'envie" size={130} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="l'envie vient après" t={t} size={125} highlight="après" />
      </Screen>
      <Sfx at={ta + 0.2} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const ta = wt(8, "ami") - 0.3;
  const tc = wt(8, "club") - 0.3;
  const tb = wt(8, "balade") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.9], [1, 1.05])}>
        <Spot y={900} r={420} shadowY={1180} />
        <G x={CX} y={900} s={2 * usePop(0.2, 9)}><People /></G>
        <G x={240} y={1240} s={usePop(ta, 9)}><Label x={0} y={0} text="un ami" size={80} /></G>
        <G x={540} y={1300} s={usePop(tc, 9)}><Label x={0} y={0} text="un club" size={80} /></G>
        <G x={840} y={1240} s={usePop(tb, 9)}><Label x={0} y={0} text="une balade" size={80} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="à plusieurs" t={t} size={150} highlight="plusieurs" />
      </Screen>
      <Sfx at={ta} file="pop.wav" volume={0.3} />
      <Sfx at={tc} file="pop.wav" volume={0.3} />
      <Sfx at={tb} file="pop.wav" volume={0.3} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const ta = wt(9, "accompagne") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
        <Spot y={920} r={440} shadowY={1180} />
        <G x={330} y={920} s={1.5} r={-14}><Capsule /></G>
        <G x={CX} y={920} s={usePop(ta, 9)}><Label x={0} y={0} text="+" size={150} color={ACCENT} /></G>
        <G x={760} y={940} s={1.6}><Shoe /></G>
        <G x={CX} y={1290} o={ease(t, ta)}><Label x={0} y={0} text="ça ne remplace pas, ça accompagne" size={70} /></G>
      </Cam>
      <Screen>
        <PTitle text="avec le soin" t={t} size={145} />
      </Screen>
      <Sfx at={ta} file="chime.wav" volume={0.3} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "minutes") - 0.1} seed="bgr11" />;

export const BOUGER_SECONDS = VO.duration + TAIL;
export const ShortBouger = () => (
  <PremiumShort
    VO={VO}
    voice="vo-bouger.mp3"
    music="musique-bouger.mp3"
    tail={TAIL}
    keywords={["bouger", "recommande", "sportif", "marche", "trente", "semaine", "sommeil", "stress", "humeur", "controle", "epuise", "cinq", "piege", "envie", "apres", "avant", "plusieurs", "ami", "club", "balade", "accompagne"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
