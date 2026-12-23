// The 21 shots of "3h12" v2 (see scenes.md). Each shot runs in its own Sequence: `useT()` is local time.
import React from "react";
import { interpolate, interpolateColors, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Hand } from "../film/kit";
import { ACCENT, Cam, draw, Flash, GREY, HAND, Impact, Ink, INK, LIGHT, lerp, PAPER, Screen, Title, tween, usePop, useT } from "./kit2";
import {
  Armchair, Battery, BED, BLANKET, Body, Calendar, Clock, Ecg, Envelope, G, HaloDefs, Head, HEART, Lamp, Memory, Moon, NIGHTSTAND, PILLOW,
  Sun, Tangle, ThoughtBubble, WINDOW, Zz, type Brows, type Eyes, type Mouth,
} from "./cast";

export const Sfx = ({ at, file, volume = 0.6 }: { at: number; file: string; volume?: number }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} layout="none" name={`${file} @${at}`}>
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );
};

const HEAD_BED = { x: 540, y: 640 };
const CLOCK_POS = { x: 235, y: 700 };
const TANGLE_POS = { x: 980, y: 380 };

/** The bedroom. `build` (seconds from shot start) draws everything in fast when given. */
const Room = ({
  t, build, time = "3:12", red = false, faceDown = false, clockFlip = 1, eyes = "closed", brows = "none", mouth = "smile", look = [0, 0], blush = 0, sweat = 0,
  headRot = 0, pillowOver = false, bedSquash = 1, noWindow = false, children,
}: {
  t: number; build?: number; time?: string; red?: boolean; faceDown?: boolean; clockFlip?: number; eyes?: Eyes; brows?: Brows; mouth?: Mouth;
  look?: [number, number]; blush?: number; sweat?: number; headRot?: number; pillowOver?: boolean; bedSquash?: number; noWindow?: boolean; children?: React.ReactNode;
}) => {
  const b = (at: number) => (build === undefined ? 1 : draw(t, build + at, 0.3));
  return (
    <>
      {!noWindow && (
        <>
          <Ink d={WINDOW} p={b(0.15)} />
          <Moon p={b(0.3)} />
        </>
      )}
      <g transform={`translate(0 940) scale(1 ${bedSquash}) translate(0 -940)`}>
        <Ink d={BED} p={b(0)} />
        {!pillowOver && <Ink d={PILLOW} p={b(0.2)} fill={PAPER} />}
        <G x={HEAD_BED.x} y={HEAD_BED.y} r={headRot}>
          <Head p={b(0.3)} eyes={eyes} brows={brows} mouth={mouth} look={look} blush={blush} sweat={sweat} />
        </G>
        {pillowOver && (
          <G x={-10} y={-120} r={-6}>
            <Ink d={PILLOW} fill={PAPER} />
          </G>
        )}
        <Ink d={BLANKET} p={b(0.45)} fill={PAPER} />
      </g>
      <Ink d={NIGHTSTAND} p={b(0.1)} />
      <G x={CLOCK_POS.x} y={CLOCK_POS.y + 50} s={1}>
        <g transform={`scale(1 ${Math.max(0.02, Math.abs(clockFlip))})`}>
          <G y={-50}>
            <Clock time={time} red={red} faceDown={faceDown || clockFlip < 0} p={b(0.2)} />
          </G>
        </g>
      </G>
      {children}
    </>
  );
};

// ---------- 1–5: falling awake ----------

export const S1 = () => {
  const t = useT();
  return (
    <Cam z={tween(t, [0, 2.2], [1, 1.06])} cx={900} cy={560}>
      <Room t={t} build={0} time="23:00" />
      <Zz t={t} x={620} y={520} size={50} />
    </Cam>
  );
};

export const S2 = () => {
  const t = useT();
  return (
    <Cam z={tween(t, [0, 2], [2.5, 2.75])} cx={HEAD_BED.x + 40} cy={HEAD_BED.y - 30}>
      <Room t={t} time="23:00" />
      <Zz t={t} x={640} y={540} size={46} />
    </Cam>
  );
};

const clockTime = (t: number) => {
  // 23:00 → 27:12 (3:12): slow, fast, then brakes.
  const minutes = interpolate(t, [0.2, 0.6, 1.9, 2.2], [0, 20, 236, 252], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const total = 23 * 60 + Math.round(minutes);
  const h = Math.floor(total / 60) % 24;
  return `${h}:${String(total % 60).padStart(2, "0")}`;
};

export const S3 = () => {
  const t = useT();
  const hit = t >= 2.2;
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [3.6, 4.2])} cx={CLOCK_POS.x} cy={CLOCK_POS.y - 10} shake={hit ? lerp(t, [2.2, 3], [10, 2]) : 0}>
        <Room t={t} time={clockTime(t)} red={hit} />
        <Impact x={CLOCK_POS.x} y={CLOCK_POS.y - 10} r={120} t={t} at={2.2} color={ACCENT} />
      </Cam>
      {[0.3, 0.6, 0.85, 1.05, 1.2, 1.32, 1.44, 1.56, 1.68, 1.8, 1.92, 2.04].map((s) => (
        <Sfx key={s} at={s} file="tick.wav" volume={0.4} />
      ))}
      <Sfx at={2.2} file="boom.wav" volume={0.55} />
    </>
  );
};

export const S4 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 0.3, 1.2], [3.6, 4.4, 4.6])} cx={HEAD_BED.x} cy={HEAD_BED.y - 14}>
        <Room t={t} eyes={t < 0.3 ? "closed" : "wide"} mouth={t < 0.3 ? "smile" : "o"} />
        <Impact x={HEAD_BED.x} y={HEAD_BED.y - 14} r={110} t={t} at={0.3} />
      </Cam>
      <Screen>
        <Flash t={t} at={0.3} />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={1} />
    </>
  );
};

export const S5 = () => {
  const t = useT();
  const dart = Math.sign(Math.sin(t * 5)) * 12;
  const q = usePop(1.1);
  return (
    <>
      <Cam z={1.8} cx={700} cy={560}>
        <Room t={t} eyes="wide" mouth="flat" look={[dart, 0]} />
        <G x={HEAD_BED.x + 20} y={HEAD_BED.y - 170} s={q}>
          <text textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={110} fill={INK}>
            ?
          </text>
        </G>
      </Cam>
      <Sfx at={0.4} file="whoosh.wav" volume={0.25} />
      <Sfx at={1.1} file="pop.wav" volume={0.5} />
    </>
  );
};

// ---------- 6–8: the three worries ----------

const BUBBLE = { x: 980, y: 330 };

const WorryShot = ({ icon, face }: { icon: (t: number) => React.ReactNode; face: (t: number) => { brows: Brows; mouth: Mouth; blush?: number; sweat?: number } }) => {
  const t = useT();
  const pop = usePop(0.25, 11);
  const f = face(t);
  return (
    <>
      <Cam z={tween(t, [0, 0.5, 3], [1.5, 1.3, 1.36])} cx={880} cy={430}>
        <Room t={t} eyes="wide" look={[10, -10]} noWindow {...f} />
        <G x={650} y={520} s={draw(t, 0.05, 0.15)}>
          <circle r={14} fill={PAPER} stroke={INK} strokeWidth={6} />
        </G>
        <G x={720} y={465} s={draw(t, 0.12, 0.15)}>
          <circle r={24} fill={PAPER} stroke={INK} strokeWidth={6} />
        </G>
        <G x={BUBBLE.x} y={BUBBLE.y} s={0.95 * pop}>
          <ThoughtBubble />
          {pop > 0.5 && icon(t)}
        </G>
      </Cam>
      <Sfx at={0.25} file="pop.wav" volume={0.6} />
    </>
  );
};

export const S6 = () => (
  <>
    <WorryShot icon={(t) => <Envelope p={draw(t, 0.45, 0.35)} stamp={draw(t, 1.3, 0.15)} />} face={(t) => ({ brows: t > 1.4 ? "worried" : "none", mouth: t > 1.4 ? "flat" : "o" })} />
    <Sfx at={1.3} file="thump.wav" volume={1} />
  </>
);

export const S7 = () => (
  <>
    <WorryShot icon={(t) => <Memory p={draw(t, 0.45, 0.35)} laugh={lerp(t, [1, 1.2], [0, 1]) * (t > 1 ? 1 : 0) * Math.min(1, t)} />} face={(t) => ({ brows: "worried", mouth: "wavy", blush: lerp(t, [1.4, 1.7], [0, 1]) })} />
    <Sfx at={1} file="laugh.wav" volume={0.5} />
  </>
);

export const S8 = () => {
  const t = useT();
  const marks = Math.floor(lerp(t, [0.7, 2.1], [0, 6]));
  return (
    <>
      <WorryShot icon={(tt) => <Calendar p={draw(tt, 0.45, 0.35)} marks={marks} />} face={(tt) => ({ brows: "worried", mouth: "wavy", blush: 0.4, sweat: lerp(tt, [1.6, 1.8], [0, 1]) })} />
      {[0.7, 0.93, 1.17, 1.4, 1.63, 1.87].map((s) => (
        <Sfx key={s} at={s} file="tick.wav" volume={0.6} />
      ))}
    </>
  );
};

// ---------- 9–10: the maths and the body alarm ----------

export const S9 = () => {
  const t = useT();
  const level = lerp(t, [0.4, 2.9], [4, 0.8]);
  const left = Math.round(lerp(t, [0.4, 2.9], [228, 199]));
  const p = usePop(0.1, 12);
  return (
    <>
      <Cam>
        <Ink d="M960 120 V960" p={draw(t, 0, 0.25)} width={6} />
        <G x={480} y={540} s={2.6 * p}>
          <Clock time="3:12" red />
        </G>
        <G x={1440} y={500} s={1.7 * p}>
          <Battery level={level} />
        </G>
        <text x={1440} y={290} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={64} fill={INK} opacity={p}>
          sommeil
        </text>
        <text x={1440} y={790} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={110} fill={level < 1.6 ? ACCENT : INK} opacity={p}>
          {`${Math.floor(left / 60)}h${String(left % 60).padStart(2, "0")}`}
        </text>
      </Cam>
      {[0.6, 1.2, 1.8, 2.4].map((s) => (
        <Sfx key={s} at={s} file="drain.wav" volume={0.5} />
      ))}
    </>
  );
};

export const S10 = () => {
  const t = useT();
  const bpm = lerp(t, [0, 3], [95, 150]);
  // Beat phase from the integral of bpm (approximation with the mean rate so far).
  const beats = (t * (95 + bpm)) / 2 / 60;
  const ph = beats % 1;
  const pulse = ph < 0.15 ? ph / 0.15 : Math.max(0, 1 - (ph - 0.15) / 0.3);
  const beatTimes: number[] = [];
  for (let s = 0, k = 0; s < 3; k++) {
    beatTimes.push(s);
    s += 60 / lerp(s, [0, 3], [95, 150]);
  }
  return (
    <>
      <Cam>
        <G x={960} y={480} s={2.4 * (1 + 0.14 * pulse)}>
          <Ink d={HEART} color={ACCENT} width={9} fill={PAPER} p={draw(t, 0, 0.25)} />
        </G>
        <Ecg x={160} y={880} w={1600} t={t} bpm={bpm} />
        {[0, 1, 2].map((i) => {
          const c = ((t + i * 0.45) / 1.3) % 1;
          return (
            <G key={i} x={[640, 1300, 1460][i]} y={240 + c * 260} s={1.2} o={1 - c}>
              <Ink d="M0 -30 q-22 32 0 42 q22 -10 0 -42 z" width={5} fill={PAPER} />
            </G>
          );
        })}
      </Cam>
      {beatTimes.map((s) => (
        <Sfx key={s} at={s} file="heartbeat.wav" volume={0.6} />
      ))}
    </>
  );
};

// ---------- 11–12: the struggle ----------

const MINI = [
  { x: 760, y: 380, kind: "mail" },
  { x: 1180, y: 300, kind: "cal" },
  { x: 980, y: 220, kind: "mem" },
  { x: 1300, y: 470, kind: "mail" },
  { x: 700, y: 230, kind: "cal" },
] as const;

const MiniWorry = ({ kind }: { kind: "mail" | "cal" | "mem" }) => (
  <>
    <ThoughtBubble />
    {kind === "mail" && <Envelope stamp={1} />}
    {kind === "cal" && <Calendar marks={6} />}
    {kind === "mem" && <Memory laugh={1} />}
  </>
);

/** Shot 11 is a fast montage; state is a function of local time so shot 12 can freeze it. */
const Struggle = ({ t }: { t: number }) => {
  const phase = t < 1.2 ? 0 : t < 2.4 ? 1 : t < 3.6 ? 2 : t < 5.8 ? 3 : 4;
  const shown = phase === 0 ? 3 : 5;
  const merge = lerp(t, [2.6, 3.5], [0, 1]);
  const tangleScale = phase < 2 ? 0 : phase === 2 ? merge : phase === 3 ? lerp(t, [3.6, 5.8], [1, 1.35]) : lerp(t, [5.8, 8], [1.35, 2.1]);
  const cams = [
    { z: 1.35, cx: 900, cy: 480, shake: 3 },
    { z: 1.35, cx: 900, cy: 480, shake: 4 },
    { z: 1.2, cx: 920, cy: 480, shake: 5 },
    { z: 1, cx: 960, cy: 540, shake: 7 },
    { z: lerp(t, [5.8, 8], [1.1, 1.45]), cx: TANGLE_POS.x, cy: 470, shake: 12 },
  ];
  const c = cams[phase];
  return (
    <Cam z={c.z} cx={c.cx} cy={c.cy} shake={c.shake}>
      <Room
        t={t}
        eyes="closed"
        brows="worried"
        mouth="wavy"
        sweat={1}
        headRot={phase === 0 ? -28 : phase === 1 ? 28 : 0}
        pillowOver={phase >= 2}
        noWindow={phase < 3}
        bedSquash={phase >= 3 ? lerp(t, [3.6, 8], [1, 0.9]) : 1}
      />
      {phase < 3 &&
        MINI.slice(0, shown).map((m, i) => {
          const appear = phase === 0 ? draw(t, 0.15 + i * 0.25, 0.2) : 1;
          const x = interpolate(merge, [0, 1], [m.x, TANGLE_POS.x]);
          const y = interpolate(merge, [0, 1], [m.y, TANGLE_POS.y]);
          return (
            <G key={i} x={x} y={y} s={0.36 * appear * (1 - merge)}>
              <MiniWorry kind={m.kind} />
            </G>
          );
        })}
      {tangleScale > 0 && (
        <G x={TANGLE_POS.x} y={TANGLE_POS.y} s={tangleScale} r={t * 40}>
          <Tangle p={Math.min(1, 0.4 + tangleScale)} width={9} />
        </G>
      )}
    </Cam>
  );
};

export const S11 = () => {
  const t = useT();
  const beats: number[] = [];
  for (let s = 0; s < 8; s += t < 4 ? 0.5 : 0.42) beats.push(s);
  return (
    <>
      <Struggle t={t} />
      <Screen>
        <Title text="PLUS TU LUTTES…" t={t} at={3.8} until={5.75} />
        <Title text="…PLUS ÇA GRANDIT." t={t} at={5.95} until={8.1} color={ACCENT} rotate={2} />
        <Flash t={t} at={1.2} strength={0.3} />
        <Flash t={t} at={2.4} strength={0.3} />
      </Screen>
      <Sfx at={0} file="whoosh.wav" volume={0.5} />
      <Sfx at={1.2} file="whoosh.wav" volume={0.5} />
      <Sfx at={2.4} file="whoosh.wav" volume={0.5} />
      <Sfx at={3.6} file="boom.wav" volume={0.6} />
      <Sfx at={5.8} file="boom.wav" volume={0.55} />
      {Array.from({ length: 18 }, (_, i) => 0.2 + i * 0.43).map((s) => (
        <Sfx key={s} at={s} file="heartbeat.wav" volume={0.45} />
      ))}
    </>
  );
};

export const S12 = () => (
  <>
    <Struggle t={7.99} />
    <Screen>
      <Title text="…PLUS ÇA GRANDIT." t={7.99} at={5.95} color={ACCENT} rotate={2} pop={1} />
      <rect width={1920} height={1080} fill={PAPER} opacity={0.45} />
    </Screen>
  </>
);

// ---------- 13–15: the gesture ----------

export const S13 = () => {
  const t = useT();
  const reach = draw(t, 0.2, 0.6) * (1 - draw(t, 2.1, 0.4));
  const flip = lerp(t, [1, 1.25], [1, -1]);
  const clac = usePop(1.25, 8);
  return (
    <>
      <Cam z={2.5} cx={330} cy={680} shake={t > 1.25 && t < 1.6 ? 8 : 0}>
        <Room t={t} eyes="wide" mouth="o" red clockFlip={flip} faceDown={t >= 1.25} />
        <Ink d={`M620 600 Q420 540 ${CLOCK_POS.x + 40} ${CLOCK_POS.y - 40}`} p={reach} width={9} />
        <Impact x={CLOCK_POS.x} y={CLOCK_POS.y + 30} r={110} t={t} at={1.25} />
        {t >= 1.25 && (
          <G x={CLOCK_POS.x + 160} y={CLOCK_POS.y - 110} s={clac} r={-8}>
            <text textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={90} fill={INK}>
              CLAC !
            </text>
          </G>
        )}
      </Cam>
      <Sfx at={1.25} file="thump.wav" volume={1} />
      <Sfx at={1.25} file="tick.wav" volume={1} />
    </>
  );
};

export const S14 = () => {
  const t = useT();
  const grey = lerp(t, [0.2, 1.2], [0, 1]);
  const rise = draw(t, 1.6, 0.5);
  return (
    <>
      <Cam z={tween(t, [0, 4], [1.05, 1])} cx={900} cy={560}>
        <Room t={t} faceDown eyes="open" brows="none" mouth="flat">
          {/* Sitting up: a new head rises above the pillow, the lying one is hidden by it */}
        </Room>
        {rise > 0 && (
          <>
            <rect x={430} y={520} width={230} height={240} fill={PAPER} />
            <Ink d={PILLOW} fill={PAPER} />
            <Ink d={`M560 ${640 - rise * 120} V800`} width={8} />
            <G x={560} y={640 - rise * 170}>
              <Head eyes="open" mouth="flat" />
            </G>
            <Ink d={BLANKET} fill={PAPER} />
          </>
        )}
        <G x={TANGLE_POS.x} y={TANGLE_POS.y} s={lerp(t, [0, 1.2], [1.5, 1.2])}>
          <Tangle color={interpolateColors(grey, [0, 1], [ACCENT, GREY])} width={9} />
        </G>
      </Cam>
      <Screen>
        <Title text="Tu ne peux rien régler à 3h du matin." t={t} at={0.9} until={4} size={84} rotate={0} y={120} />
      </Screen>
      <Sfx at={0.2} file="chime.wav" volume={0.35} />
    </>
  );
};

export const S15 = () => {
  const t = useT();
  const x = tween(t, [0.2, 2.2], [560, 1700]);
  const walk = t * 12;
  return (
    <>
      <Cam>
        <Room t={t} faceDown eyes="open" mouth="flat">
          <rect x={430} y={520} width={230} height={244} fill={PAPER} />
          <Ink d={PILLOW} fill={PAPER} />
          <Ink d={BLANKET} fill={PAPER} />
        </Room>
        <G x={x} y={470 + Math.abs(Math.sin(walk)) * -10} s={0.82}>
          <Body walk={walk} />
          <Head eyes="open" mouth="flat" look={[10, 0]} />
        </G>
        <G x={x - 330} y={260 + Math.sin(t * 4) * 14} s={0.6} r={t * 30}>
          <Tangle color={GREY} width={9} />
        </G>
      </Cam>
      <Sfx at={0.3} file="whoosh.wav" volume={0.3} />
    </>
  );
};

// ---------- 16–18: the list ----------

/** Wrapper for shots that arrive with a page turn: slides in from the right over the previous shot. */
export const PageIn = ({ children }: { children: React.ReactNode }) => {
  const t = useT();
  const x = tween(t, [0, 0.4], [1920, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${x}px 0px`, background: PAPER, boxShadow: x > 1 ? "-30px 0 60px rgba(0,0,0,0.2)" : "none", overflow: "hidden" }}>
      {children}
    </div>
  );
};

export const S16 = () => {
  const t = useT();
  const on = draw(t, 1, 0.25);
  return (
    <>
      <Cam z={tween(t, [0.4, 3], [1, 1.08])} cx={960} cy={560}>
        <HaloDefs />
        <G x={1250} y={820}>
          <Lamp on={on} />
        </G>
        <G x={760} y={760}>
          <Armchair p={draw(t, 0.4, 0.35)} />
        </G>
        <G x={700} y={430} s={0.8}>
          <Body sit armsUp={0.2} p={draw(t, 0.6, 0.3)} />
          <Head eyes="open" mouth="flat" look={[10, 12]} p={draw(t, 0.55, 0.25)} />
        </G>
        <Ink d="M760 600 h110 v80 h-110 z" p={draw(t, 0.9, 0.25)} fill={PAPER} />
        <G x={tween(t, [1.4, 2.4], [-300, 330])} y={300 + Math.sin(t * 3) * 12} s={0.55} r={t * 25}>
          <Tangle color={GREY} width={9} />
        </G>
      </Cam>
      <Sfx at={0} file="page.wav" volume={1} />
      <Sfx at={1} file="click.wav" volume={0.9} />
      <Sfx at={1.05} file="chime.wav" volume={0.3} />
    </>
  );
};

const LIST = [
  { y: 360, at: 0.8, text: "demain 9h", icon: "mail" },
  { y: 590, at: 3.6, text: "pas grave", icon: "mem" },
  { y: 820, at: 6.4, text: "lundi", icon: "cal" },
] as const;

export const S17 = () => {
  const t = useT();
  const unravel = lerp(t, [0.6, 9], [1, 0.02]);
  // Pen tip follows the line being written.
  const cur = [...LIST].reverse().find((l) => t >= l.at) ?? LIST[0];
  const sunPop = usePop(LIST[0].at + 1.7);
  const k = lerp(t, [cur.at + 0.5, cur.at + 1.6], [0, 1]);
  const pen = { x: 960 + k * 380, y: cur.y + 10 };
  const tx = 300;
  const ty = 330;
  return (
    <>
      <Cam z={tween(t, [0, 10], [1, 1.05])} cx={960} cy={560}>
        <Ink d="M560 140 h1180 v880 h-1180 z M560 140 m60 -26 v52 m120 -52 v52 m120 -52 v52 m120 -52 v52 m120 -52 v52 m120 -52 v52 m120 -52 v52 m120 -52 v52 m120 -52 v52" p={draw(t, 0, 0.4)} fill={PAPER} />
        {unravel > 0.03 && (
          <G x={tx} y={ty} s={0.75 * Math.sqrt(unravel) + 0.1} r={t * 20}>
            <Tangle color={GREY} p={unravel} width={10} />
          </G>
        )}
        {t > 0.6 && t < 9 && <Ink d={`M${tx} ${ty} Q${(tx + pen.x) / 2} ${ty + 260} ${pen.x} ${pen.y}`} color={GREY} width={5} />}
        {LIST.map((l, i) => {
          const pop = draw(t, l.at, 0.3);
          const check = draw(t, l.at + 1.8, 0.25);
          return (
            <g key={i}>
              <Ink d={`M640 ${l.y - 40} h80 v80 h-80 z`} p={pop} width={7} />
              <Ink d={`M650 ${l.y} l24 28 l54 -70`} p={check} color={ACCENT} width={11} />
              <G x={810} y={l.y} s={0.45 * pop}>
                {l.icon === "mail" && <Envelope />}
                {l.icon === "mem" && <Memory />}
                {l.icon === "cal" && <Calendar />}
              </G>
              <Hand text={`→ ${l.text}`} at={l.at + 0.5} x={920} y={l.y + 28} size={96} anchor="start" halo={false} />
              {l.icon === "mail" && (
                <G x={1520} y={l.y - 4} s={sunPop}>
                  <Sun />
                </G>
              )}
            </g>
          );
        })}
        {t > 0.6 && t < 9 && (
          <G x={pen.x} y={pen.y} r={-35}>
            <Ink d="M0 0 l14 -40 h22 l0 -150 h-36 v150 z M14 -40 l-14 40" width={6} fill={PAPER} />
          </G>
        )}
      </Cam>
      {LIST.map((l) => (
        <React.Fragment key={l.y}>
          <Sfx at={l.at} file="pop.wav" volume={0.5} />
          <Sfx at={l.at + 0.5} file="scribble.wav" volume={0.7} />
          <Sfx at={l.at + 1.8} file="ding.wav" volume={0.45} />
        </React.Fragment>
      ))}
    </>
  );
};

export const S18 = () => {
  const t = useT();
  const puff = lerp(t, [0.1, 0.7], [0, 1]);
  const yawn = t > 0.8 && t < 2.1;
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [2.4, 2.6])} cx={960} cy={560}>
        <G x={960} y={560}>
          <Head eyes="closed" brows="relaxed" mouth={yawn ? "yawn" : "smile"} />
        </G>
        {puff < 1 &&
          [0, 1, 2, 3, 4].map((i) => {
            const a = (i / 5) * Math.PI * 2;
            return <circle key={i} cx={1120 + Math.cos(a) * 60 * puff} cy={420 + Math.sin(a) * 60 * puff} r={14 * (1 - puff)} fill="none" stroke={GREY} strokeWidth={4} />;
          })}
        {t > 0.1 && t < 0.9 && (
          <text x={1160} y={380} fontFamily={HAND} fontWeight={700} fontSize={44} fill={GREY} opacity={1 - puff}>
            pouf
          </text>
        )}
      </Cam>
      <Sfx at={0.1} file="puff.wav" volume={0.8} />
      <Sfx at={0.8} file="yawn.wav" volume={0.7} />
    </>
  );
};

// ---------- 19–21: back to sleep ----------

export const S19 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0.4, 4], [1, 1.04])} cx={900} cy={560}>
        <Room t={t} faceDown eyes={t < 1.4 ? "open" : "closed"} brows="relaxed" mouth="smile" />
        <G x={960} y={330} s={1.15}>
          <Battery level={lerp(t, [1, 3.6], [0.8, 4])} charging />
        </G>
        <text x={960} y={190} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={64} fill={INK}>
          sommeil
        </text>
      </Cam>
      <Sfx at={0} file="page.wav" volume={1} />
      {[1.2, 1.85, 2.5, 3.15].map((s) => (
        <Sfx key={s} at={s} file="ding.wav" volume={0.25} />
      ))}
    </>
  );
};

export const S20 = () => {
  const t = useT();
  return (
    <>
    <Screen>
      <Ecg x={560} y={980} w={800} t={t} bpm={55} calm={1} color={INK} height={40} />
    </Screen>
    <Cam z={tween(t, [0, 4], [2.5, 2.7])} cx={HEAD_BED.x + 40} cy={HEAD_BED.y - 10}>
      <Room t={t} faceDown eyes="closed" brows="relaxed" mouth="smile" />
      <Zz t={t} x={640} y={540} size={46} />
    </Cam>
    </>
  );
};

export const S21 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 7], [1.08, 1])} cx={900} cy={560}>
        <Room t={t} faceDown eyes="closed" brows="relaxed" mouth="smile" />
        <Zz t={t} x={620} y={520} size={50} />
      </Cam>
      <Screen>
        <Title text="Il est 3h12. Et ce n'est pas grave." t={t} at={0.6} size={92} rotate={0} y={140} />
        <Title text="Si l'insomnie dure, parles-en à un médecin." t={t} at={3.2} size={46} rotate={0} y={995} />
        <rect width={1920} height={1080} fill={PAPER} opacity={lerp(t, [6.2, 7], [0, 1])} />
      </Screen>
      <Sfx at={0.6} file="chime.wav" volume={0.35} />
    </>
  );
};

export { LIGHT };
