// Short « Bipolarité : le sommeil, signal d'alarme » (sous-sujet bipolarité, v3 premium calme). Script : vo/sommeil.txt.
// Règle (retour utilisateur) : pas d'éclats ni d'apparitions rapides en arrière-plan ; mouvements amples et lents.
import React from "react";
import { ACCENT, Cam, Flash, GREY, Ink, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, Clock, G, Head, Zz } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bed, Capsule, Label, RainCloud, SunIcon } from "./vkit";
import { Laptop, Mark, timing } from "./voshort";
import { Brain, Doctor, Moon } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { Bolt, EndShotP, Row, Scale, wavePath } from "./depkit";
import VO from "../data/sommeil.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.5) => tween(t, [a, a + d], [0, 1]);

/** Bar chart of nights: hours[i] drawn one after another from `at`. */
const Nights = ({ t, at, hours, color, y = 1250, unit = 42 }: { t: number; at: number; hours: number[]; color: string; y?: number; unit?: number }) => (
  <g>
    <Ink d={`M150 ${y} H930`} width={6} color={GREY} />
    {hours.map((h, i) => {
      const x = 230 + i * 200;
      const k = ease(t, at + i * 0.35, 0.4);
      const H = h * unit * k;
      return (
        <g key={i}>
          <rect x={x - 55} y={y - H} width={110} height={H} rx={12} fill={i === hours.length - 1 ? color : PAPER} stroke={i === hours.length - 1 ? color : "#222"} strokeWidth={7} />
          <Label x={x} y={y - H - 24} text={`${h} h`} size={54} o={k} color={i === hours.length - 1 ? color : undefined} />
        </g>
      );
    })}
  </g>
);

// 1 — Sleep is an alarm signal
const S1 = () => {
  const t = useT();
  const ta = wt(0, "alarme") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.08, 1])}>
        <Spot y={1000} r={520} shadowY={1260} />
        <G x={CX} y={1050} s={1.3}><Bed /></G>
        <G x={CX - 260} y={1020} s={0.75}><Head eyes="closed" brows="none" mouth="flat" /></G>
        <Zz t={t} x={CX - 180} y={880} size={56} />
        <G x={CX + 200} y={650} s={1.3}><Moon /></G>
        <G x={CX + 330} y={560} s={usePop(ta, 8)} r={10}><Mark text="!" size={260} /></G>
      </Cam>
      <Screen>
        <PTitle text="Le sommeil" t={t} at={0} size={150} highlight="sommeil" />
      </Screen>
      <Sfx at={ta} file="ding3.wav" volume={0.45} />
    </>
  );
};

// 2 — Sleeping less and less, without tiredness → excitation phase
const S2 = () => {
  const t = useT();
  const tm = wt(1, "moins") - 0.3;
  const te = wt(1, "excitation") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 4.4], [1, 1.04])}>
        <G x={300} y={620} s={0.75}><Battery level={4} /></G>
        <Label x={300} y={760} text="pas fatigué" size={60} o={ease(t, wt(1, "fatigue") - 0.2, 0.3)} />
        <G x={790} y={640} o={ease(t, te, 0.4)}>
          <G y={-60} s={1.5}><Bolt /></G>
          <Label x={0} y={110} text="excitation ?" size={70} color={ACCENT} />
        </G>
        <Nights t={t} at={tm} hours={[8, 6, 4, 3]} color={ACCENT} />
      </Cam>
      <Screen>
        <PTitle text="de moins en moins" t={t} size={125} highlight="moins" />
      </Screen>
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={tm + i * 0.35} file="tick.wav" volume={0.25} />
      ))}
      <Sfx at={te} file="riser.wav" volume={0.3} />
    </>
  );
};

// 3 — Sleeping much more, unable to get up → depressive phase
const S3 = () => {
  const t = useT();
  const tb = wt(2, "beaucoup") - 0.3;
  const td = wt(2, "depressive") - 0.4;
  return (
    <>
      <Cam z={tween(t, [0, 4.7], [1, 1.04])}>
        <G x={CX - 60} y={640} s={0.9}><Bed /></G>
        <G x={CX - 240} y={625} s={0.5}><Head eyes="closed" brows="worried" mouth="flat" /></G>
        <G x={870} y={470} s={0.9} o={ease(t, td, 0.5)}><RainCloud t={t} /></G>
        <Label x={800} y={810} text="dépression ?" size={66} o={ease(t, td, 0.4)} />
        <Nights t={t} at={tb} hours={[8, 10, 12, 14]} color={GREY} y={1340} unit={30} />
      </Cam>
      <Screen>
        <PTitle text="ou beaucoup plus" t={t} size={130} highlight="plus" />
      </Screen>
      <Sfx at={tb} file="yawn.wav" volume={0.35} />
      <Sfx at={td} file="drone.wav" volume={0.2} />
    </>
  );
};

// 4 — An all-nighter or jet lag can destabilise mood
const S4 = () => {
  const t = useT();
  const tn = wt(3, "blanche") - 0.3;
  const tdh = wt(3, "decalage") - 0.3;
  const tds = wt(3, "destabiliser") - 0.3;
  const tilt = tween(t, [tds, tds + 0.8], [0, -16]) + Math.sin(t * 3) * (t > tds ? 2 : 0);
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
        <G x={290} y={640} o={ease(t, tn, 0.3)}>
          <G y={-40} s={0.8}><Moon /></G>
          <G x={60} y={60} s={0.6}><Head eyes="wide" brows="worried" mouth="flat" /></G>
          <Label x={0} y={210} text="nuit blanche" size={62} />
        </G>
        <G x={790} y={640} o={ease(t, tdh, 0.3)}>
          <G s={0.9}><Clock time={`${String(Math.floor(3 + (t * 3) % 9)).padStart(2, "0")}:00`} /></G>
          <Label x={0} y={210} text="décalage horaire" size={62} />
        </G>
        <G x={CX} y={1200} s={1.2} o={ease(t, tds - 0.2, 0.3)}><Scale tilt={tilt} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça déstabilise" t={t} size={140} highlight="déstabilise" />
      </Screen>
      <Sfx at={tn} file="pop.wav" volume={0.35} />
      <Sfx at={tdh} file="tick.wav" volume={0.3} />
      <Sfx at={tds} file="creak.wav" volume={0.35} />
    </>
  );
};

// 5 — The brain needs a regular rhythm
const S5 = () => {
  const t = useT();
  const tr = wt(4, "rythme") - 0.3;
  const d = wavePath(120, 960, 1250, () => 70, 6, 1, ease(t, tr, 1.2));
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1, 1.05])}>
        <Spot y={820} r={460} shadowY={1060} />
        <G x={CX} y={820} s={2.2 * (1 + 0.03 * Math.sin(t * Math.PI * 2))}><Brain /></G>
        <Ink d={d} width={11} color={ACCENT} />
      </Cam>
      <Screen>
        <PTitle text="un rythme régulier" t={t} size={125} highlight="régulier" />
      </Screen>
      <Sfx at={tr} file="pulse.wav" volume={0.35} />
    </>
  );
};

// 6 — Bed and wake at fixed times, even at the weekend
const S6 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.04])}>
        <Row t={t} at={wt(5, "coucher") - 0.2} y={600} label="coucher : même heure" I={() => <G s={0.8}><Moon /></G>} check={false} />
        <Row t={t} at={wt(5, "lever") - 0.2} y={880} label="lever : même heure" I={() => <SunIcon />} check={false} />
        <Row t={t} at={wt(5, "week") - 0.3} y={1160} label="même le week-end" I={() => <G s={0.55}><Calendar /></G>} color={"#E4572E"} />
      </Cam>
      <Screen>
        <PTitle text="des heures fixes" t={t} size={135} highlight="fixes" />
      </Screen>
      <Sfx at={wt(5, "coucher") - 0.2} file="ding1.wav" volume={0.35} />
      <Sfx at={wt(5, "lever") - 0.2} file="ding2.wav" volume={0.35} />
      <Sfx at={wt(5, "week") - 0.3} file="ding3.wav" volume={0.4} />
    </>
  );
};

// 7 — The trap: sacrificing nights when all is well
const S7 = () => {
  const t = useT();
  const ts = wt(6, "sacrifier") - 0.3;
  const tb = wt(6, "bien") - 0.3;
  const lvl = tween(t, [tb, tb + 1.2], [4, 0.8]);
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1.08, 1])}>
        <G x={CX + 300} y={560} s={1.1}><Moon /></G>
        <Spot y={1000} r={480} shadowY={1300} />
        <G x={CX} y={1120} s={1.3 * usePop(ts, 9)}><Laptop /></G>
        <G x={CX} y={900} s={1.4}><Head eyes="wide" brows="relaxed" mouth="smile" /></G>
        <G x={CX - 280} y={600} s={0.7} o={ease(t, tb, 0.3)}><Battery level={lvl} /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ts} file="type.wav" volume={0.3} />
      <Sfx at={tb} file="drain.wav" volume={0.4} />
    </>
  );
};

// 8 — Many keep a mood and sleep diary
const S8 = () => {
  const t = useT();
  const ta = wt(7, "agenda") - 0.3;
  const th = wt(7, "humeur") - 0.3;
  const tsl = wt(7, "sommeil") - 0.3;
  const mood = wavePath(220, 880, 820, () => 90, 1.5, 1, ease(t, th, 0.9));
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.04])}>
        <G o={ease(t, ta, 0.4)}>
          <rect x={150} y={520} width={780} height={880} rx={24} fill={PAPER} stroke="#222" strokeWidth={8} />
          <Ink d="M150 600 H930 M200 520 v-30 M880 520 v-30" width={7} />
        </G>
        <Label x={250} y={690} text="humeur" size={52} anchor="start" o={ease(t, th, 0.3)} />
        <Ink d={mood} width={10} color={ACCENT} />
        <Label x={250} y={1010} text="sommeil" size={52} anchor="start" o={ease(t, tsl, 0.3)} />
        {[7, 8, 7, 6, 8, 7, 8].map((h, i) => {
          const k = ease(t, tsl + i * 0.12, 0.3);
          return <rect key={i} x={240 + i * 95} y={1340 - h * 30 * k} width={60} height={h * 30 * k} rx={8} fill={PAPER} stroke="#222" strokeWidth={6} />;
        })}
      </Cam>
      <Screen>
        <PTitle text="un agenda" t={t} size={150} highlight="agenda" />
      </Screen>
      <Sfx at={ta} file="page.wav" volume={0.4} />
      <Sfx at={th} file="scribble.wav" volume={0.35} />
    </>
  );
};

// 9 — Spot changes early, with your doctor
const S9 = () => {
  const t = useT();
  const tr = wt(8, "reperer") - 0.3;
  const tm = wt(8, "medecin") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <G x={380} y={880} s={0.9}>
          <rect x={-200} y={-240} width={400} height={480} rx={20} fill={PAPER} stroke="#222" strokeWidth={8} />
          <Ink d={wavePath(-160, 160, -40, () => 60, 1.5, 1)} width={8} color={ACCENT} />
          <Ink d="M-160 120 H160" width={5} color={GREY} />
        </G>
        <G x={480 + ease(t, tr, 0.6) * 30} y={860} o={ease(t, tr, 0.3)}>
          <Ink d="M0 0 a70 70 0 1 0 0.1 0 M50 50 l70 70" width={12} color={ACCENT} />
        </G>
        <Spot x={820} y={900} r={320} shadowY={1120} />
        <G x={820} y={900} s={1.5 * usePop(tm, 9)}><Doctor /></G>
        <G x={CX} y={1320} o={ease(t, tr + 0.2, 0.3)}><Label x={0} y={0} text="repérer tôt" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="avec son médecin" t={t} size={125} highlight="médecin" />
      </Screen>
      <Sfx at={tr} file="whoosh.wav" volume={0.3} />
      <Sfx at={tm} file="ding2.wav" volume={0.4} />
    </>
  );
};

// 10 — With treatment, rhythm is part of what helps stay stable
const S10 = () => {
  const t = useT();
  const tt = wt(9, "traitement") - 0.2;
  const tr = wt(9, "rythme") - 0.2;
  const ts = wt(9, "stable") - 0.3;
  const d = wavePath(120, 960, 1150, (u) => 130 * Math.max(0, 1 - u * 1.8), 2.5, 1, ease(t, ts - 0.4, 0.9));
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        <Row t={t} at={tt} y={620} label="le traitement" I={() => <Capsule />} />
        <Row t={t} at={tr} y={900} label="un rythme régulier" I={() => <G s={0.8}><Moon /></G>} />
        <Ink d={d} width={12} color={ACCENT} />
        <G x={CX} y={1330} o={ease(t, ts + 0.3, 0.3)}><Label x={0} y={0} text="rester stable" size={76} /></G>
      </Cam>
      <Screen>
        <PTitle text="ce qui aide" t={t} size={150} />
      </Screen>
      <Sfx at={tt + 0.05} file="ding1.wav" volume={0.4} />
      <Sfx at={tr + 0.05} file="ding2.wav" volume={0.4} />
      <Sfx at={ts} file="chime.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "autant") - 0.1} seed="s11" />;

export const SOMMEIL_SECONDS = VO.duration + TAIL;
export const ShortSommeil = () => (
  <PremiumShort
    VO={VO}
    voice="vo-sommeil.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["sommeil", "alarme", "moins", "excitation", "plus", "depressive", "blanche", "decalage", "destabiliser", "rythme", "regulier", "fixes", "week-end", "piege", "nuits", "agenda", "humeur", "medecin", "traitement", "stable"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);

