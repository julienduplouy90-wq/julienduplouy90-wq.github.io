// Short « Cannabis et psychose » (sous-sujet schizophrénie). Script : vo/cannabis.txt, notes : shorts/cannabis.md.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, HAND, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, punch, Stamp } from "./vkit";
import { Burst, KTitle } from "./fx";
import { Mark, People, Phone, timing, VoShort } from "./voshort";
import { Brain, Bubble, CX, EndShot, Joint, Leaf } from "./vicons";
import VO from "../data/cannabis.vo.json";

const TAIL = 2.6;
const { S, wt } = timing(VO);

/** Risk gauge 0..1 (arc + needle). */
const Gauge = ({ v }: { v: number }) => {
  const a = Math.PI * (1 - v);
  return (
    <g>
      <Ink d="M-200 0 a200 200 0 0 1 400 0" width={10} />
      <Ink d="M100 -173 a200 200 0 0 1 100 173" width={16} color={ACCENT} />
      <Ink d={`M0 0 L${Math.cos(a) * 170} ${-Math.sin(a) * 170}`} width={10} />
      <circle r={16} fill={INK} />
    </g>
  );
};

// 1 — Not "just a plant that relaxes"
const S1 = () => {
  const t = useT();
  const tj = wt(0, "detend") - 0.3;
  const st = usePop(tj + 0.5, 7);
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.1, 1])} shake={t > tj + 0.5 && t < tj + 0.75 ? 12 : 0}>
        <G x={CX} y={820} s={1.8 * usePop(0.05, 9)}><Leaf /></G>
        <Label x={CX} y={1100} text="« juste une plante »" size={70} o={draw(t, 0.3, 0.2)} />
        {t >= tj + 0.5 && <G x={CX} y={820} s={tween(st, [0, 1], [2.2, 1])} r={-12} o={Math.min(1, st * 3)}><Stamp text="FAUX" /></G>}
      </Cam>
      <Screen>
        <KTitle text="Le cannabis" t={t} at={0} y={320} size={150} highlight="cannabis" />
        <Flash t={t} at={tj + 0.5} strength={0.4} />
      </Screen>
      <Sfx at={0.05} file="pop2.wav" volume={0.4} />
      <Sfx at={tj + 0.5} file="stamp.wav" volume={0.7} />
    </>
  );
};

// 2 — In some people, it can trigger or worsen a psychosis
const S2 = () => {
  const t = useT();
  const tp = wt(1, "psychose") - 0.15;
  return (
    <>
      <Cam z={punch(t, 0.03)} shake={t > tp && t < tp + 0.4 ? 10 : 0}>
        <G x={300} y={820} s={1.0}><Joint /></G>
        <Ink d="M480 820 h120 M570 790 l30 30 l-30 30" width={10} p={draw(t, 0.6, 0.25)} />
        <G x={820} y={820} s={1.3}><Brain color={t >= tp ? ACCENT : INK} /></G>
        <Burst x={820} y={820} t={t} at={tp} r={240} color={ACCENT} n={14} seed="c2" />
        <Label x={820} y={1080} text="psychose" size={80} color={ACCENT} o={draw(t, tp, 0.15)} />
        <Label x={300} y={1080} text="chez certains" size={60} o={draw(t, 0.3, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="un déclencheur" t={t} at={0.05} y={320} size={130} />
        <Flash t={t} at={tp} strength={0.35} />
      </Screen>
      <Sfx at={0.6} file="whoosh.wav" volume={0.4} />
      <Sfx at={tp} file="subboom.wav" volume={0.5} />
      <Sfx at={tp} file="glitch.wav" volume={0.3} />
    </>
  );
};

/** Shared "risk goes up" shot: gauge rises to v at time `at`. */
const RiskShot = ({ title, label, at, from, to, icon, sfx }: { title: string; label: string; at: number; from: number; to: number; icon: React.ReactNode; sfx: string }) => {
  const t = useT();
  const v = tween(t, [at, at + 0.6], [from, to]);
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.07])}>
        <G x={CX} y={900} s={1.3}><Gauge v={v} /></G>
        <Label x={CX} y={1000} text="risque" size={60} color={GREY} />
        <G x={CX} y={590} s={usePop(0.1, 9)}>{icon}</G>
      </Cam>
      <Screen>
        <KTitle text={title} t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={at} file={sfx} volume={0.4} />
      <Sfx at={at + 0.6} file="ding1.wav" volume={0.35} />
    </>
  );
};

// 3 — Risk rises when you start young
const S3 = () => (
  <RiskShot title="commencer jeune" label="à l'adolescence" at={wt(2, "monte") - 0.1} from={0.1} to={0.45} sfx="riser.wav"
    icon={<G s={0.8}><Head eyes="open" brows="none" mouth="flat" alive={false} /></G>} />
);
// 4 — Higher with daily use
const S4 = () => (
  <RiskShot title="tous les jours" label="consommation quotidienne" at={wt(3, "quotidienne") - 0.3} from={0.45} to={0.68} sfx="riser.wav"
    icon={<G s={0.8}><Calendar marks={6} /></G>} />
);
// 5 — And with very strong, high-THC cannabis
const S5 = () => {
  const thc = wt(4, "THC") - 0.1;
  return (
    <RiskShot title="très fort" label="très chargé en THC" at={thc} from={0.68} to={0.92} sfx="pulse.wav"
      icon={<g><G s={0.7}><Leaf color={ACCENT} /></G><text x={150} y={20} fontFamily={HAND} fontWeight={700} fontSize={90} fill={ACCENT}>THC</text></g>} />
  );
};

// 6 — The brain is under construction until about 25
const S6 = () => {
  const t = useT();
  const tv = wt(5, "vingt") - 0.1;
  const p = tween(t, [0.2, 2.6], [0.2, 0.85]);
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={CX} y={760} s={1.8}><Brain /></G>
        <rect x={190} y={1040} width={700} height={50} rx={25} fill={PAPER} stroke={INK} strokeWidth={7} />
        <rect x={190} y={1040} width={700 * p} height={50} rx={25} fill={ACCENT} />
        <G x={760} y={560} s={0.6} r={-15}><Ink d="M-60 40 l90 -90 l30 30 l-90 90 z M30 -50 l40 -40" width={10} /></G>
        <G x={CX} y={1150} s={usePop(tv, 8)}>{t >= tv && <Label x={0} y={0} text="≈ 25 ans" size={76} color={ACCENT} />}</G>
      </Cam>
      <Screen>
        <KTitle text="en construction" t={t} at={0.05} y={320} size={130} />
      </Screen>
      {[0.3, 0.9, 1.5].map((a) => (
        <Sfx key={a} at={a} file="type.wav" volume={0.35} />
      ))}
      <Sfx at={tv} file="ding2.wav" volume={0.4} />
    </>
  );
};

// 7 — The trap: "my mate smokes every day and he's fine"
const S7 = () => {
  const t = useT();
  const tb = wt(6, "bien") - 0.25;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1.05, 1])} shake={t < 0.3 ? 10 : 0}>
        <G x={300} y={980} s={1.2}><Head eyes="open" brows="relaxed" mouth="smile" look={[14, 0]} /></G>
        <G x={460} y={640} s={usePop(0.6, 8)} r={-4}>{t >= 0.6 && <Bubble text="mon pote fume…" w={480} tail={-1} />}</G>
        <G x={790} y={1000} s={0.9}><Head eyes="open" brows="relaxed" mouth="smile" look={[-10, 0]} /></G>
        <G x={760} y={800} s={usePop(tb, 8)} r={5}>{t >= tb && <Bubble text="il va bien" w={330} tail={1} />}</G>
      </Cam>
      <Screen>
        <KTitle text="LE PIÈGE" t={t} at={0} y={320} size={170} color={ACCENT} />
        <Flash t={t} at={0} strength={0.5} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={0.6} file="pop2.wav" volume={0.4} />
      <Sfx at={tb} file="pop.wav" volume={0.4} />
    </>
  );
};

// 8 — We don't all have the same fragility, and nobody knows in advance
const S8 = () => {
  const t = useT();
  const tq = wt(7, "avance") - 0.2;
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        {[0, 1, 2, 3, 4].map((i) => {
          const fragile = i === 3;
          return (
            <G key={i} x={160 + i * 190} y={820} s={0.65} o={draw(t, 0.1 + i * 0.08, 0.12)}>
              <Head eyes="open" brows="relaxed" mouth="flat" alive={false} />
              {t >= tq && <G y={-170} s={1.2}><Mark text="?" size={110} color={fragile && t > tq + 1 ? ACCENT : GREY} /></G>}
            </G>
          );
        })}
        <Label x={CX} y={1080} text="qui est fragile ?" size={76} color={ACCENT} o={draw(t, tq, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="pas tous égaux" t={t} at={0.05} y={320} size={135} />
      </Screen>
      <Sfx at={tq} file="glitch.wav" volume={0.25} />
    </>
  );
};

// 9 — Higher risk if a family member lives with a psychosis
const S9 = () => {
  const t = useT();
  const tf = wt(8, "famille") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.06])}>
        <Ink d="M540 560 V640 M300 640 H780 M300 640 V700 M780 640 V700 M540 640 V700" width={7} p={draw(t, 0.2, 0.4)} />
        <G x={CX} y={500} s={0.6}><People /></G>
        {[300, 540, 780].map((x, i) => (
          <G key={x} x={x} y={820} s={0.7}>
            <Head eyes="open" brows={i === 2 ? "worried" : "relaxed"} mouth="flat" alive={false} />
          </G>
        ))}
        <G x={780} y={650} s={usePop(tf, 8)}>{t >= tf && <Ink d="M-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0" width={8} color={ACCENT} />}</G>
        <Label x={CX} y={1080} text="un proche concerné → plus de risque" size={56} color={ACCENT} o={draw(t, tf + 0.3, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="la famille" t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={tf} file="pulse.wav" volume={0.4} />
    </>
  );
};

// 10 — Drogues Info Service, free and anonymous
const S10 = () => {
  const t = useT();
  const tn = wt(9, "Drogues") - 0.1;
  const tg = wt(9, "Gratuit") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 8.5], [1, 1.06])}>
        <G x={210} y={840} s={0.9 * usePop(0.1, 9)}>
          <Phone>
            <Ink d="M-50 -40 q0 -40 40 -40 M-50 -40 q0 120 100 120 q40 0 40 -40" width={8} color={ACCENT} />
          </Phone>
        </G>
        <G x={680} y={700} s={usePop(tn, 9)}>
          {t >= tn && (
            <>
              <rect x={-260} y={-100} width={520} height={250} rx={26} fill={PAPER} stroke={ACCENT} strokeWidth={9} />
              <text y={-30} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={56} fill={INK}>Drogues Info Service</text>
              <text y={60} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={70} fill={ACCENT}>0 800 23 13 13</text>
              <text y={120} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={46} fill={INK} opacity={draw(t, tg, 0.2)}>gratuit · anonyme</text>
            </>
          )}
        </G>
        <G x={700} y={1050} s={0.8}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
      </Cam>
      <Screen>
        <KTitle text="réduire ou arrêter" t={t} at={0.05} y={320} size={125} />
      </Screen>
      <Sfx at={0.1} file="pop.wav" volume={0.4} />
      <Sfx at={tn} file="ding2.wav" volume={0.45} />
      <Sfx at={tg} file="sparkle.wav" volume={0.35} />
    </>
  );
};

const S11 = () => <EndShot duration={VO.duration} start={S[10].start} tq={wt(10, "risque") - 0.1} seed="c11" />;

export const CANNABIS_SECONDS = VO.duration + TAIL;
export const ShortCannabis = () => (
  <VoShort
    VO={VO}
    voice="vo-cannabis.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["cannabis", "psychose", "declencher", "aggraver", "jeune", "adolescence", "quotidienne", "THC", "construction", "piege", "fragilite", "famille", "gratuit", "anonyme", "risque"]}
    shots={[
      { C: S1, e: "none" }, { C: S2, e: "whipL" }, { C: S3, e: "drop" }, { C: S4, e: "punch" }, { C: S5, e: "punch" }, { C: S6, e: "zoom" },
      { C: S7, e: "punch" }, { C: S8, e: "whipR" }, { C: S9, e: "drop" }, { C: S10, e: "zoom" }, { C: S11, e: "zoom" },
    ]}
  />
);
