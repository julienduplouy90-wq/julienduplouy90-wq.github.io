// Short « Aller voir un psy » (sous-sujet dépression, série 3, premium calme). Script : vo/psy.txt.
import React from "react";
import { ACCENT, Cam, Flash, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, HEART, Head, Tangle } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bulb, Capsule, Card, Label, Talk } from "./vkit";
import { timing } from "./voshort";
import { Bubble, Cross, Door, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Ear, EndShotP, Row } from "./depkit";
import VO from "../data/psy.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

const S1 = () => {
  const t = useT();
  const tf = wt(0, "fou") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1.08, 1])}>
        <G x={CX} y={680} s={usePop(0.3, 9)}><Bubble text="« être fou » ?" w={620} size={80} tail={0} /></G>
        <G x={CX} y={680} o={ease(t, tf)}><Cross p={ease(t, tf, 0.35)} size={300} /></G>
        <Spot y={1120} r={340} shadowY={1330} />
        <G x={CX} y={1130} s={1.4}><Head eyes="open" brows="worried" mouth="o" /></G>
      </Cam>
      <Screen>
        <PTitle text="Aller voir un psy ?" t={t} at={0} size={120} highlight="psy" />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={0.35} />
      <Sfx at={tf} file="swish.wav" volume={0.35} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const tr = wt(1, "recommand") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.05])}>
        <Spot y={920} r={440} shadowY={1200} />
        <G x={CX - 170} y={960} s={1.1}><Head eyes="open" brows="relaxed" mouth="flat" /></G>
        <G x={CX + 170} y={960} s={1.1}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={CX} y={700} s={1.2 * usePop(0.5, 9)}><Talk /></G>
        <G x={CX} y={1320} o={ease(t, tr)}><Label x={0} y={0} text="un traitement recommandé" size={80} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="la psychothérapie" t={t} size={130} highlight="psychothérapie" />
      </Screen>
      <Sfx at={0.5} file="pop2.wav" volume={0.35} />
      <Sfx at={tr} file="ding1.wav" volume={0.4} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const tc = wt(2, "comprendre") - 0.3;
  const tg = wt(2, "changer") - 0.3;
  const untangle = ease(t, tg, 1);
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
        <Spot y={950} r={420} shadowY={1250} />
        <G x={CX} y={1050} s={1.4}><Head eyes="open" brows={untangle > 0.5 ? "relaxed" : "worried"} mouth={untangle > 0.7 ? "smile" : "flat"} /></G>
        <G x={CX} y={720} s={0.9} o={1 - untangle}><Tangle /></G>
        <G x={CX} y={720} o={untangle}><Ink d="M-220 0 q110 -60 220 0 t220 0" width={9} color={ACCENT} p={untangle} /></G>
        <G x={CX - 300} y={720} s={0.9 * usePop(tc, 9)}><Bulb /></G>
        <Label x={CX - 230} y={1330} text="comprendre" size={74} o={ease(t, tc)} />
        <Label x={CX + 230} y={1330} text="changer" size={74} color={ACCENT} o={ease(t, tg)} />
      </Cam>
      <Screen>
        <PTitle text="le psychologue" t={t} size={140} highlight="psychologue" />
      </Screen>
      <Sfx at={tc} file="pop.wav" volume={0.35} />
      <Sfx at={tg} file="chime.wav" volume={0.3} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const tm = wt(3, "medecin") - 0.3;
  const tp = wt(3, "prescrire") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.9], [1, 1.05])}>
        <Spot x={340} y={950} r={380} shadowY={1220} />
        <G x={340} y={950} s={1.7 * usePop(tm, 9)}><Doctor /></G>
        <G x={790} y={860} s={1.3 * usePop(tp, 9)} r={-8}><Card /></G>
        <G x={790} y={1080} s={1.1 * usePop(tp + 0.25, 9)} r={-20}><Capsule /></G>
        <Label x={790} y={1300} text="peut prescrire" size={70} color={ACCENT} o={ease(t, tp + 0.3)} />
      </Cam>
      <Screen>
        <PTitle text="le psychiatre" t={t} size={140} highlight="psychiatre" />
      </Screen>
      <Sfx at={tm} file="ding2.wav" volume={0.4} />
      <Sfx at={tp} file="pop2.wav" volume={0.35} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const tp = wt(4, "preuves") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
        <Row t={t} at={0.3} y={620} label="pensées" I={() => <G s={0.7}><Bulb /></G>} check={false} />
        <Row t={t} at={0.9} y={880} label="émotions" I={() => <G s={0.9}><Ink d={HEART} width={9} color={ACCENT} /></G>} check={false} />
        <Row t={t} at={1.5} y={1140} label="actions" I={() => <G s={0.6}><Head eyes="open" brows="relaxed" mouth="smile" /></G>} check={false} />
        <G x={CX} y={1330} s={usePop(tp, 9)}><Label x={0} y={0} text="ont fait leurs preuves" size={80} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="les TCC" t={t} size={170} highlight="TCC" />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={0.3} />
      <Sfx at={0.9} file="pop.wav" volume={0.3} />
      <Sfx at={1.5} file="pop.wav" volume={0.3} />
      <Sfx at={tp} file="ding3.wav" volume={0.4} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const ts = wt(5, "seances") - 0.4;
  const n = 6;
  return (
    <>
      <Cam z={tween(t, [0, 3.0], [1, 1.05])}>
        {Array.from({ length: n }).map((_, i) => {
          const at = ts + i * 0.3;
          const x = 190 + i * 140;
          const y = 1000 - i * 70;
          return (
            <G key={i} x={x} y={y} s={0.62 * usePop(at, 10)}>
              <Head eyes="open" brows={i < 3 ? "worried" : "relaxed"} mouth={i < 2 ? "flat" : i < 4 ? "flat" : "smile"} alive={false} />
            </G>
          );
        })}
        <Ink d="M160 1120 L900 700" width={6} color={ACCENT} p={ease(t, ts, 1.8)} />
        <Label x={CX} y={1300} text="petit à petit" size={84} o={ease(t, ts + 1.6)} />
      </Cam>
      <Screen>
        <PTitle text="plusieurs séances" t={t} size={130} highlight="séances" />
      </Screen>
      <Sfx at={ts} file="pop2.wav" volume={0.3} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const ta = wt(6, "abandonner") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.08, 1])}>
        <G x={CX + 200} y={950} s={1.6}><Door open={tween(t, [ta, ta + 0.8], [0, 0.8])} /></G>
        <G x={CX - 220 - tween(t, [ta, ta + 1.4], [0, 50])} y={1030} s={1.1}><Head eyes="open" brows="worried" mouth="wavy" /></G>
        <G x={CX} y={630} s={usePop(ta, 9)}><Bubble text="« pas le bon psy ? j'arrête tout »" w={820} size={58} tail={0} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ta} file="creak.wav" volume={0.4} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const tl = wt(7, "lien") - 0.3;
  const tc = wt(7, "changer") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
        <Spot y={980} r={440} shadowY={1240} />
        <G x={CX - 220} y={980} s={1.1}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={CX + 220} y={980} s={1.1}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={CX} y={980} s={0.5 * usePop(tl, 9)}><Ink d={HEART} width={10} color={ACCENT} /></G>
        <Ink d={`M${CX - 110} 980 H${CX - 50} M${CX + 50} 980 H${CX + 110}`} width={6} p={ease(t, tl)} />
        <G x={CX + 260} y={700} s={1.2 * usePop(tc, 9)}><Ear /></G>
        <G x={CX} y={1320} o={ease(t, tc)}><Label x={0} y={0} text="tu peux en changer" size={84} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="le lien compte" t={t} size={140} highlight="lien" />
      </Screen>
      <Sfx at={tl} file="chime.wav" volume={0.3} />
      <Sfx at={tc} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const td = wt(8, "douze") - 0.3;
  const tp = wt(8, "prises") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.05])}>
        <Spot y={860} r={460} shadowY={1120} />
        <G x={CX} y={760} s={usePop(td, 8)}><Label x={0} y={0} text="12" size={330} color={ACCENT} /></G>
        <Label x={CX} y={970} text="séances / an" size={90} o={ease(t, td + 0.2)} />
        <G x={CX} y={1150} s={1.2 * usePop(tp, 9)}><Card /></G>
        <Label x={CX} y={1320} text="prises en charge" size={70} o={ease(t, tp + 0.2)} />
      </Cam>
      <Screen>
        <PTitle text="Mon soutien psy" t={t} size={130} highlight="psy" />
      </Screen>
      <Sfx at={td} file="stamp.wav" volume={0.4} />
      <Sfx at={tp} file="ding3.wav" volume={0.4} />
    </>
  );
};

const S10 = () => {
  const t = useT();
  const to = wt(9, "orienter") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 1.9], [1, 1.05])}>
        <Spot x={330} y={950} r={380} shadowY={1220} />
        <G x={330} y={950} s={1.7 * usePop(0.1, 9)}><Doctor /></G>
        <Ink d="M500 950 H760 M720 910 l40 40 l-40 40" width={10} color={ACCENT} p={ease(t, to, 0.5)} />
        <G x={870} y={950} s={0.9 * usePop(to + 0.3, 9)}><Talk /></G>
        <G x={CX} y={1320} o={ease(t, to + 0.3)}><Label x={0} y={0} text="il peut t'orienter" size={84} /></G>
      </Cam>
      <Screen>
        <PTitle text="ton médecin" t={t} size={150} highlight="médecin" />
      </Screen>
      <Sfx at={0.1} file="ding1.wav" volume={0.4} />
      <Sfx at={to} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "consulter") - 0.1} seed="psy11" />;

export const PSY_SECONDS = VO.duration + TAIL;
export const ShortPsy = () => (
  <PremiumShort
    VO={VO}
    voice="vo-psy.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["psy", "fou", "psychotherapie", "recommandes", "psychologue", "comprendre", "changer", "psychiatre", "medecin", "prescrire", "preuves", "seances", "piege", "abandonner", "lien", "douze", "orienter"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
