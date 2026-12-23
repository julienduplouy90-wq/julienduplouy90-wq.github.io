// Short « Les idées délirantes » (sous-sujet schizophrénie). Script : vo/delire.txt, notes : shorts/delire.md.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, HAND, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, RainCloud, SunIcon, Talk } from "./vkit";
import { Burst, KTitle } from "./fx";
import { Mark, timing, VoShort } from "./voshort";
import { Bubble, CamIcon, Check, Cross, CX, EndShot, PopRow, Shoe, Tv, Waves } from "./vicons";
import VO from "../data/delire.vo.json";

const TAIL = 2.6;
const { S, wt } = timing(VO);

const Wall = ({ rows = 4, w = 120, h = 60 }: { rows?: number; w?: number; h?: number }) => (
  <g>
    {Array.from({ length: rows }).map((_, r) =>
      [0, 1].map((c) => <rect key={`${r}${c}`} x={(r % 2 ? -w : -w * 0.5) + c * w - (r % 2 ? 0 : w * 0.5) + w * 0.5 - w} y={-r * h} width={w} height={h} fill={PAPER} stroke={INK} strokeWidth={6} />),
    )}
  </g>
);

// 1 — Not a lie, not a whim
const S1 = () => {
  const t = useT();
  const tm = wt(0, "mensonge") - 0.1;
  const tc = wt(0, "caprice") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1.08, 1])}>
        <G x={CX} y={960} s={1.4}><Head eyes="open" brows="worried" mouth="flat" /></G>
        {[{ at: tm, x: 290, text: "mensonge" }, { at: tc, x: 790, text: "caprice" }].map((w) => (
          <g key={w.text} opacity={draw(t, w.at, 0.12)}>
            <Label x={w.x} y={680} text={w.text} size={84} />
            <Ink d={`M${w.x - 160} 640 L${w.x + 160} 670`} width={14} color={ACCENT} p={draw(t, w.at + 0.35, 0.15)} />
          </g>
        ))}
      </Cam>
      <Screen>
        <KTitle text="Une idée délirante" t={t} at={0} y={320} size={120} highlight="délirante" />
      </Screen>
      <Sfx at={tm + 0.35} file="scribble.wav" volume={0.45} />
      <Sfx at={tc + 0.35} file="scribble.wav" volume={0.45} />
    </>
  );
};

// 2 — A total conviction that resists all evidence
const S2 = () => {
  const t = useT();
  const tp = wt(1, "preuves") - 0.4;
  const arrows = [0, 1, 2];
  return (
    <>
      <Cam z={punch(t, 0.03)} shake={t > tp && t < tp + 0.8 ? 5 : 0}>
        <G x={220} y={840} s={1.2}><Head eyes="open" brows="none" mouth="flat" look={[16, 0]} /></G>
        <G x={560} y={1060} s={usePop(0.2, 9)}><Wall rows={6} /></G>
        {arrows.map((i) => {
          const a = tp + i * 0.25;
          const u = tween(t, [a, a + 0.3, a + 0.6], [0, 1, 0.6]);
          return (
            <G key={i} x={980 - u * 330} y={640 + i * 140} o={t > a ? 1 : 0}>
              <Ink d="M0 0 h120 M0 0 l30 -24 M0 0 l30 24" width={8} color={ACCENT} />
              <text x={60} y={-20} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={40} fill={ACCENT}>preuve</text>
            </G>
          );
        })}
      </Cam>
      <Screen>
        <KTitle text="conviction totale" t={t} at={0.05} y={320} size={125} />
      </Screen>
      <Sfx at={0.2} file="brick.wav" volume={0.45} />
      {arrows.map((i) => (
        <Sfx key={i} at={tp + i * 0.25 + 0.3} file="thump.wav" volume={0.4} />
      ))}
    </>
  );
};

// 3 — Sure of being watched, followed, listened to
const S3 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.07])}>
        <PopRow
          y={640}
          labelY={160}
          items={[
            { at: wt(2, "surveille") - 0.1, x: 210, label: "surveillé", I: () => <CamIcon /> },
            { at: wt(2, "suivi") - 0.1, x: 540, label: "suivi", I: () => <g><G x={-40} y={20} r={-10}><Shoe /></G><G x={50} y={-30} r={-10} s={0.8}><Shoe /></G></g> },
            { at: wt(2, "ecoute") - 0.1, x: 860, label: "écouté", I: () => <G s={0.8}><Waves t={t} color={ACCENT} /></G> },
          ]}
        />
        <G x={CX} y={1030} s={1.1}><Head eyes="wide" brows="worried" mouth="wavy" sweat={1} look={[Math.sin(t * 6) * 18, 0]} /></G>
      </Cam>
      <Screen>
        <KTitle text="sûr d'être…" t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={wt(2, "surveille") - 0.1} file="creak.wav" volume={0.4} />
      <Sfx at={wt(2, "suivi") - 0.1} file="pop2.wav" volume={0.4} />
      <Sfx at={wt(2, "ecoute") - 0.1} file="whisper.wav" volume={0.4} />
    </>
  );
};

// 4 — Or that the TV sends messages just for you
const S4 = () => {
  const t = useT();
  const tm = wt(3, "messages") - 0.15;
  return (
    <>
      <Cam z={tween(t, [0, 2.5], [1, 1.1])}>
        <G x={CX} y={700} s={1.4 * usePop(0.05, 9)}>
          <Tv>{t >= tm && <text y={30} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={66} fill={ACCENT} opacity={0.7 + 0.3 * Math.sin(t * 25)}>c'est pour toi</text>}</Tv>
        </G>
        <G x={CX} y={1080} s={0.9}><Head eyes="wide" brows="worried" mouth="o" look={[0, -10]} /></G>
      </Cam>
      <Screen>
        <KTitle text="un message caché" t={t} at={0.05} y={320} size={125} />
      </Screen>
      <Sfx at={0.05} file="click.wav" volume={0.45} />
      <Sfx at={tm} file="glitch.wav" volume={0.35} />
    </>
  );
};

// 5 — As obvious as 2 + 2 = 4
const S5 = () => {
  const t = useT();
  const tq = wt(4, "quatre") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.035)}>
        <text x={CX} y={820} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={260} fill={INK} opacity={draw(t, wt(4, "deux") - 0.1, 0.2)}>
          2 + 2 = {t >= tq ? "4" : ""}
        </text>
        <G x={CX} y={1030} s={usePop(tq + 0.1, 8) * 1.4}>{t >= tq + 0.1 && <Check p={1} />}</G>
        <Burst x={780} y={740} t={t} at={tq} r={150} stars color={ACCENT} seed="d5" />
      </Cam>
      <Screen>
        <KTitle text="évident" t={t} at={0.05} y={320} size={160} />
      </Screen>
      <Sfx at={tq} file="ding3.wav" volume={0.45} />
    </>
  );
};

// 6 — The trap: trying to convince them at all costs
const S6 = () => {
  const t = useT();
  const bs = [
    { at: 0.6, x: 330, y: 560, text: "c'est faux !" },
    { at: 1.3, x: 380, y: 760, text: "prouve-le !" },
    { at: 2.0, x: 320, y: 960, text: "réfléchis !" },
  ];
  const pops = bs.map((b) => usePop(b.at, 8));
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.05, 1])} shake={t < 0.3 ? 10 : 2}>
        {bs.map((b, i) => (
          <G key={i} x={b.x} y={b.y} s={pops[i]} r={-4 + i * 3}>{t >= b.at && <Bubble text={b.text} w={360} tail={-1} color={i === 0 ? ACCENT : INK} />}</G>
        ))}
        <G x={170} y={1120} s={0.8}><Head eyes="open" brows="none" mouth="o" /></G>
        <G x={830} y={900} s={1.2}><Head eyes="open" brows="worried" mouth="wavy" sweat={t > 1.5 ? 1 : 0} look={[-12, 4]} /></G>
      </Cam>
      <Screen>
        <KTitle text="LE PIÈGE" t={t} at={0} y={320} size={170} color={ACCENT} />
        <Flash t={t} at={0} strength={0.5} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      {bs.map((b) => (
        <Sfx key={b.at} at={b.at} file="pop2.wav" volume={0.4} />
      ))}
    </>
  );
};

// 7 — The more you argue, the more alone they feel
const S7 = () => {
  const t = useT();
  const u = tween(t, [0.2, 2.8], [0, 1]);
  return (
    <>
      <Cam z={tween(t, [0, 3.1], [1, 0.94])}>
        <G x={260 - u * 60} y={880} s={1.1}><Head eyes="open" brows="none" mouth="o" /></G>
        <G x={CX} y={1080}>
          {Array.from({ length: Math.ceil(u * 7) }).map((_, r) => (
            <rect key={r} x={-60} y={-r * 64} width={120} height={60} fill={PAPER} stroke={INK} strokeWidth={6} />
          ))}
        </G>
        <G x={820 + u * 60} y={880} s={1.1 - u * 0.4}><Head eyes="open" brows="worried" mouth="wavy" look={[10, 8]} /></G>
        <Label x={820 + u * 60} y={1100} text="seule" size={66} color={ACCENT} o={draw(t, 1.6, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="le mur monte" t={t} at={0.05} y={320} size={140} />
      </Screen>
      {[0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map((a) => (
        <Sfx key={a} at={a} file="brick.wav" volume={0.3} />
      ))}
    </>
  );
};

// 8 — What helps: don't debate, listen to what they feel
const S8 = () => {
  const t = useT();
  const td = wt(7, "debattre") - 0.1;
  const te = wt(7, "ecouter") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.06])}>
        <Label x={CX} y={620} text="débattre" size={96} o={draw(t, td, 0.12)} />
        <G x={CX} y={590}><Cross p={draw(t, td + 0.3, 0.2)} size={200} /></G>
        <G x={330} y={950} s={1.1}><Head eyes="open" brows="relaxed" mouth="smile" look={[12, 0]} /></G>
        <G x={CX} y={900} s={usePop(te, 8) * 0.8}>{t >= te && <Ink d={HEART} width={8} color={ACCENT} fill={ACCENT} />}</G>
        <G x={760} y={950} s={1.1}><Head eyes="open" brows="worried" mouth="flat" look={[-12, 0]} /></G>
        <Label x={CX} y={1140} text="écouter" size={74} color={ACCENT} o={draw(t, te, 0.15)} />
      </Cam>
      <Screen>
        <KTitle text="ce qui aide" t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={td + 0.3} file="scribble.wav" volume={0.45} />
      <Sfx at={te} file="heartbeat.wav" volume={0.4} />
    </>
  );
};

// 9 — Say "that seems to scare you" rather than "that's false"
const S9 = () => {
  const t = useT();
  const tp = wt(8, "peur") - 0.1;
  const tf = wt(8, "faux") - 0.25;
  const a = usePop(0.15, 9);
  const b = usePop(tf, 9);
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={CX} y={640} s={a}><Bubble text="ça a l'air de te faire peur" w={760} size={60} tail={0} /></G>
        <G x={CX + 400} y={640} s={usePop(tp, 8)}>{t >= tp && <Check p={draw(t, tp, 0.2)} />}</G>
        <G x={CX} y={980} s={b}>{t >= tf && <Bubble text="c'est faux" w={380} size={60} tail={0} color={GREY} />}</G>
        <G x={CX} y={980}>{t >= tf && <Cross p={draw(t, tf + 0.25, 0.15)} size={200} />}</G>
      </Cam>
      <Screen>
        <KTitle text="dire plutôt" t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={0.15} file="pop2.wav" volume={0.45} />
      <Sfx at={tp} file="ding1.wav" volume={0.45} />
      <Sfx at={tf + 0.25} file="scribble.wav" volume={0.45} />
    </>
  );
};

// 10 — With treatment and follow-up, these ideas can calm down
const S10 = () => {
  const t = useT();
  const ta = wt(9, "apaiser") - 0.2;
  const calm = t >= ta;
  return (
    <>
      <Cam z={tween(t, [0, 3.1], [1, 1.06])}>
        <PopRow
          y={620}
          labelY={130}
          items={[
            { at: wt(9, "traitement") - 0.1, x: 260, label: "traitement", I: () => <Capsule /> },
            { at: wt(9, "suivi") - 0.1, x: 820, label: "suivi", I: () => <Talk /> },
          ]}
        />
        <G x={CX} y={680} s={0.9}>{calm ? <SunIcon /> : <RainCloud t={t} dark />}</G>
        <G x={CX} y={1010} s={1.2}><Head eyes="open" brows="relaxed" mouth={calm ? "smile" : "flat"} /></G>
        <Burst x={CX} y={680} t={t} at={ta} r={170} stars color={ACCENT} seed="d10" />
      </Cam>
      <Screen>
        <KTitle text="ça peut s'apaiser" t={t} at={0.05} y={320} size={125} highlight="apaiser" />
      </Screen>
      <Sfx at={wt(9, "traitement") - 0.1} file="ding1.wav" volume={0.4} />
      <Sfx at={wt(9, "suivi") - 0.1} file="ding2.wav" volume={0.4} />
      <Sfx at={ta} file="chime.wav" volume={0.45} />
    </>
  );
};

const S11 = () => <EndShot duration={VO.duration} start={S[10].start} tq={wt(10, "convaincre") - 0.1} seed="d11" />;

export const DELIRE_SECONDS = VO.duration + TAIL;
export const ShortDelire = () => (
  <VoShort
    VO={VO}
    voice="vo-delire.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["mensonge", "caprice", "conviction", "preuves", "surveille", "television", "tele", "messages", "evident", "piege", "convaincre", "seule", "debattre", "ecouter", "peur", "faux", "apaiser"]}
    shots={[
      { C: S1, e: "none" }, { C: S2, e: "whipL" }, { C: S3, e: "drop" }, { C: S4, e: "zoom" }, { C: S5, e: "punch" }, { C: S6, e: "punch" },
      { C: S7, e: "whipR" }, { C: S8, e: "whipL" }, { C: S9, e: "drop" }, { C: S10, e: "zoom" }, { C: S11, e: "zoom" },
    ]}
  />
);
