// Short « Dépression post-partum » (sous-sujet dépression, v3 premium plein écran). Script : vo/postpartum.txt.
import React from "react";
import { ACCENT, Cam, circle, draw, Flash, GREY, Ink, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, punch, RainCloud, SunIcon } from "./vkit";
import { Burst } from "./fx";
import { timing } from "./voshort";
import { Bubble, Doctor } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Baby, Crib, EndShotP, Row, Tear } from "./depkit";
import VO from "../data/postpartum.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const pp = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.15));

/** Plume as a parent: head + bun of hair. */
const Mom = (props: React.ComponentProps<typeof Head>) => (
  <g>
    <Ink d={`${circle(0, -118, 34)}`} width={7} fill={PAPER} />
    <Head {...props} />
  </g>
);
/** Plume as a father: head + short beard line. */
const Dad = (props: React.ComponentProps<typeof Head>) => (
  <g>
    <Head {...props} />
    <Ink d="M-62 -78 l14 -26 l14 22 l14 -26 l14 22 l14 -26 l14 22 l14 -26 l14 22" width={7} />
  </g>
);

// 1 — After a birth, we expect happiness… not always
const S1 = () => {
  const t = useT();
  const tb = wt(0, "bonheur") - 0.1;
  const tt = wt(0, "toujours") - 0.3;
  const cloud = tween(t, [tt, tt + 0.4], [0, 1]);
  return (
    <>
      <Cam z={tween(t, [0, 4.8], [1.12, 1])}>
        <Spot y={1050} r={520} shadowY={1330} />
        <G x={CX} y={1100} s={1.4}><Crib /></G>
        <G x={CX} y={1020} s={1.6}><Baby /></G>
        {[[300, 700], [780, 660], [540, 560]].map(([x, y], i) => (
          <G key={i} x={x} y={y - Math.sin(t * 3 + i) * 14} s={pp(t, tb + i * 0.12) * 0.6 * (1 - cloud)}>
            <Ink d={HEART} width={8} color={ACCENT} fill={ACCENT} />
          </G>
        ))}
        <G x={CX} y={640} s={cloud * 1.5} o={cloud}><RainCloud t={t} /></G>
      </Cam>
      <Screen>
        <PTitle text="Après la naissance" t={t} at={0} size={125} highlight="naissance" />
      </Screen>
      <Sfx at={tb} file="sparkle.wav" volume={0.4} />
      <Sfx at={tt} file="deflate.wav" volume={0.45} />
    </>
  );
};

// 2 — Baby blues: a few days, frequent, passes quickly
const S2 = () => {
  const t = useT();
  const tl = wt(1, "larmes") - 0.1;
  const tv = wt(1, "vite") - 0.2;
  return (
    <>
      <Cam z={punch(t, 0.02) * tween(t, [0, 4.8], [1, 1.05])}>
        <G x={300} y={760} s={1.7}><Calendar marks={Math.min(3, Math.floor(tween(t, [tl, tl + 1.2], [0, 3.99])))} /></G>
        <G x={790} y={760} s={1.5}><Mom eyes="open" brows="worried" mouth={t > tv ? "smile" : "flat"} /></G>
        <G x={830} y={880} o={draw(t, tl, 0.15) * (t > tv ? 0 : 1)} s={1.2}><Tear /></G>
        <G x={CX} y={1230} s={usePop(tv, 9) * 1.5}><SunIcon /></G>
        <Label x={300} y={1000} text="quelques jours" size={66} o={draw(t, tl + 0.3, 0.15)} />
        <Burst x={CX} y={1230} t={t} at={tv} r={260} n={12} color={ACCENT} stars seed="p2" />
      </Cam>
      <Screen>
        <PTitle text="le baby blues" t={t} size={140} highlight="blues" />
      </Screen>
      <Sfx at={tl} file="tick.wav" volume={0.3} />
      <Sfx at={tv} file="chime.wav" volume={0.45} />
    </>
  );
};

// 3 — Postpartum depression lasts: weeks, sometimes months
const S3 = () => {
  const t = useT();
  const ts = wt(2, "semaines") - 0.1;
  const tm = wt(2, "mois") - 0.1;
  const u = tween(t, [ts, tm + 0.6], [0, 1]);
  const marks = 12;
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1.05, 1])}>
        <Spot y={880} r={420} shadowY={1130} />
        <G x={CX} y={880} s={2}><Mom eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX + 230} y={520} s={1.3}><RainCloud t={t} /></G>
        <Ink d="M120 1230 H960" width={10} color={GREY} />
        <Ink d="M120 1230 H960" width={12} color={ACCENT} p={u} />
        {Array.from({ length: marks }).map((_, i) => (
          <Ink key={i} d={`M${120 + (i * 840) / (marks - 1)} 1200 v60`} width={6} color={i / (marks - 1) <= u ? ACCENT : GREY} />
        ))}
        <G x={300} y={1340} s={usePop(ts, 9)}><Label x={0} y={0} text="semaines" size={72} /></G>
        <G x={800} y={1340} s={usePop(tm, 9)}><Label x={0} y={0} text="parfois mois" size={72} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="elle, elle dure" t={t} size={135} highlight="dure" />
      </Screen>
      <Sfx at={ts} file="pop2.wav" volume={0.35} />
      <Sfx at={tm} file="drone.wav" volume={0.25} />
    </>
  );
};

// 4 — Exhaustion, tears, anxiety, feeling like a bad mother
const S4 = () => {
  const t = useT();
  const items = [
    { w: "epuisement", x: 230, y: 620, I: () => <G s={0.7}><Battery level={0.6} /></G> },
    { w: "larmes", x: 850, y: 620, I: () => <G s={1.6}><Tear /></G> },
    { w: "angoisse", x: 230, y: 1160, I: () => <Ink d="M-90 0 l25 -40 l25 70 l25 -90 l25 110 l25 -50" width={8} color={ACCENT} /> },
  ].map((it) => ({ ...it, at: wt(3, it.w) - 0.1 }));
  const tm = wt(3, "mauvaise") - 0.15;
  return (
    <>
      <Cam z={punch(t, 0.03)} shake={t > tm ? 3 : 0}>
        <Spot y={890} r={420} shadowY={1130} />
        <G x={CX} y={890} s={2.1}><Mom eyes="wide" brows="worried" mouth="wavy" sweat={t > wt(3, "angoisse") ? 1 : 0} /></G>
        {items.map((it, i) => (
          <G key={i} x={it.x} y={it.y} s={usePopSafeScale(t, it.at)}><it.I /></G>
        ))}
        <G x={810} y={1170} s={usePop(tm, 8)} r={6}><Bubble text="mauvaise mère ?" w={420} size={56} tail={-1} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="épuisée, angoissée" t={t} size={120} />
      </Screen>
      {items.map((it) => (
        <Sfx key={it.w} at={it.at} file="pop.wav" volume={0.35} />
      ))}
      <Sfx at={tm} file="whisper.wav" volume={0.4} />
    </>
  );
};
const usePopSafeScale = (t: number, at: number) => {
  const u = pp(t, at);
  return u === 0 ? 0 : 1 + 0.25 * Math.sin(Math.min(1, u) * Math.PI);
};

// 5 — Hard to feel close to the baby
const S5 = () => {
  const t = useT();
  const tp = wt(4, "proche") - 0.2;
  const gap = tween(t, [tp - 0.3, tp + 0.7], [160, 330]);
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.06])}>
        <Spot y={900} r={540} shadowY={1240} />
        <G x={CX - gap} y={900} s={1.8}><Mom eyes="open" brows="worried" mouth="flat" look={[14, 0]} /></G>
        <G x={CX + gap} y={960} s={1.5}><Baby /></G>
        <Ink d={`M${CX - gap + 190} 900 H${CX + gap - 120}`} width={8} color={GREY} />
        <Ink d={`M${CX - 40} 860 l40 40 l-30 20 l40 40`} width={10} color={ACCENT} p={draw(t, tp + 0.3, 0.2)} />
        <G x={CX} y={1300} o={draw(t, tp, 0.2)}><Label x={0} y={0} text="loin, même tout près" size={74} /></G>
      </Cam>
      <Screen>
        <PTitle text="du mal à être proche" t={t} size={112} highlight="proche" />
      </Screen>
      <Sfx at={tp - 0.3} file="whoosh.wav" volume={0.35} />
      <Sfx at={tp + 0.3} file="glitch.wav" volume={0.25} />
    </>
  );
};

// 6 — About one mother in six
const S6 = () => {
  const t = useT();
  const ts = wt(5, "six") - 0.25;
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 260 + (i % 3) * 280;
          const y = 720 + Math.floor(i / 3) * 360;
          const red = i === 4 && t > ts;
          return (
            <G key={i} x={x} y={y} s={pp(t, 0.15 + i * 0.12) * (red ? 1.15 + 0.05 * Math.sin(t * 8) : 1) * 1.05}>
              <Mom eyes="open" brows={red ? "worried" : "relaxed"} mouth={red ? "flat" : "smile"} alive={false} />
              {red && <Ink d={circle(0, -10, 150)} width={10} color={ACCENT} />}
            </G>
          );
        })}
        <G x={CX} y={1330} s={usePop(ts, 8) * 1.1}><Label x={0} y={0} text="1 sur 6" size={130} color={ACCENT} /></G>
        <Burst x={CX} y={1330} t={t} at={ts} r={260} n={12} color={ACCENT} seed="p6" />
      </Cam>
      <Screen>
        <PTitle text="une mère sur six" t={t} size={130} highlight="six" />
      </Screen>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} at={0.15 + i * 0.12} file="pop2.wav" volume={0.22} />
      ))}
      <Sfx at={ts} file="subboom.wav" volume={0.45} />
    </>
  );
};

// 7 — Fathers too
const S7 = () => {
  const t = useT();
  const tp = wt(6, "peres") - 0.15;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1.08, 1])}>
        <Spot y={900} r={500} shadowY={1300} />
        <G x={CX} y={900} s={2.6 * usePop(tp, 9)}><Dad eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX + 310} y={620} s={usePop(tp + 0.3, 8) * 1.2}><RainCloud t={t} /></G>
      </Cam>
      <Screen>
        <PTitle text="les pères aussi" t={t} size={145} highlight="pères" />
      </Screen>
      <Sfx at={tp} file="whip.wav" volume={0.45} />
    </>
  );
};

// 8 — The trap: shame and silence, "should be happy"
const S8 = () => {
  const t = useT();
  const th = wt(7, "honte") - 0.1;
  const ty = wt(7, "heureuse") - 0.2;
  const mask = usePop(th, 8);
  return (
    <>
      <Cam z={tween(t, [0, 4], [1.1, 1])} shake={t < 0.3 ? 12 : 0}>
        <Spot y={950} r={480} shadowY={1300} />
        <G x={CX} y={950} s={2.6}>
          <Mom eyes="open" brows="worried" mouth="wavy" />
          {mask > 0 && (
            <G x={(1 - mask) * -200} s={mask}>
              <Ink d="M-110 -70 q110 -50 220 0 q20 110 -110 160 q-130 -50 -110 -160 z M-60 -20 h30 M30 -20 h30 M-50 30 q50 45 100 0" width={7} fill={PAPER} />
            </G>
          )}
        </G>
        <G x={CX} y={560} s={usePop(ty, 9)}><Bubble text="« je devrais être heureuse »" w={800} size={60} tail={0} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.55} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={th} file="whisper.wav" volume={0.4} />
      <Sfx at={ty} file="pop.wav" volume={0.4} />
    </>
  );
};

// 9 — Not a lack of love: an illness, and it can be treated
const S9 = () => {
  const t = useT();
  const ta = wt(8, "amour") - 0.1;
  const tm = wt(8, "maladie") - 0.1;
  const ts = wt(8, "soigne") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        <G y={600} o={draw(t, ta, 0.15)}>
          <G x={200} s={0.7}><Ink d={HEART} width={9} color={ACCENT} fill={ACCENT} /></G>
          <Label x={330} y={24} text="manque d'amour" size={76} anchor="start" color={INK_GREY} />
          <Ink d="M300 0 L900 20" width={12} color={ACCENT} p={draw(t, ta + 0.4, 0.2)} />
        </G>
        <Row t={t} at={tm} y={880} label="une maladie" I={() => <Ink d={`${circle(0, 0, 60)} M-24 0 h48 M0 -24 v48`} width={8} color={ACCENT} />} />
        <Row t={t} at={ts} y={1160} label="ça se soigne" I={() => <SunIcon />} />
      </Cam>
      <Screen>
        <PTitle text="pas ta faute" t={t} size={145} highlight="faute" />
      </Screen>
      <Sfx at={ta + 0.4} file="scribble.wav" volume={0.4} />
      <Sfx at={tm + 0.05} file="ding1.wav" volume={0.4} />
      <Sfx at={ts + 0.05} file="ding3.wav" volume={0.45} />
    </>
  );
};
const INK_GREY = GREY;

// 10 — Talk to your midwife, doctor, or the PMI
const S10 = () => {
  const t = useT();
  const people = [
    { w: "sage", label: "sage-femme", x: 230 },
    { w: "medecin", label: "médecin", x: 540 },
    { w: "pmi", label: "PMI", x: 850 },
  ].map((p) => ({ ...p, at: wt(9, p.w) - 0.1 }));
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
        <Spot y={1180} r={380} shadowY={1380} />
        {people.map((p, i) => (
          <G key={i}>
            <G x={p.x} y={720} s={usePopSafeScale(t, p.at) * 1.05}><Doctor /></G>
            <Label x={p.x} y={900} text={p.label} size={70} color={i === 2 ? ACCENT : undefined} o={draw(t, p.at + 0.1, 0.15)} />
          </G>
        ))}
        <G x={CX} y={1230} s={1.5}><Mom eyes="open" brows="relaxed" mouth={t > people[2].at ? "smile" : "flat"} /></G>
      </Cam>
      <Screen>
        <PTitle text="parles-en" t={t} size={150} highlight="parles-en" />
      </Screen>
      {people.map((p, i) => (
        <Sfx key={p.w} at={p.at} file={`ding${i + 1}.wav`} volume={0.4} />
      ))}
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "parents") - 0.1} seed="p11" />;

export const POSTPARTUM_SECONDS = VO.duration + TAIL;
export const ShortPostpartum = () => (
  <PremiumShort
    VO={VO}
    voice="vo-postpartum.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["naissance", "bonheur", "blues", "vite", "post-partum", "dure", "mois", "epuisement", "larmes", "angoisse", "mauvaise", "proche", "six", "peres", "piege", "honte", "heureuse", "amour", "maladie", "soigne", "sage-femme", "medecin", "pmi", "parents"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "bottom" }, { C: S8, r: "circle" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);

