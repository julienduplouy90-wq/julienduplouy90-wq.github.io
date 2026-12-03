// Short "La dépression bipolaire, c'est pas ce que tu crois" — vertical 1080×1920, ~35 s (shorts/bipolaire.md).
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ACCENT, Cam, draw, Flash, GREY, Impact, Ink, INK, lerp, Paper, PAPER, Screen, tween, usePop, useT, circle } from "../film2/kit2";
import { Battery, Calendar, Clock, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import {
  BigX, Bed, Bulb, Capsule, Card, GRAPH, graphPoint, Label, MoodGraph, MoonClock, PEAK_U, PillBottle, punch, RainCloud, Rocket, Stamp, SunIcon,
  Talk, TROUGH_U, VTitle,
} from "./vkit";

const CX = 540;
const CY = 900;

// 1 — Hook: the cliché, stamped FALSE
const S1 = () => {
  const t = useT();
  const happy = Math.floor(t / 0.25) % 2 === 0;
  const stamp = usePop(1, 8);
  const slam = interpolate(stamp, [0, 1], [2.2, 1]);
  return (
    <>
      <Cam z={punch(t, 0.05)} shake={t > 1 && t < 1.5 ? 16 : 0}>
        <G x={CX} y={CY + 60} s={3}>
          <Head eyes="open" brows={happy ? "relaxed" : "worried"} mouth={happy ? "smile" : "wavy"} />
        </G>
        {t >= 1 && (
          <G x={CX} y={CY + 80} s={slam} r={-12} o={Math.min(1, stamp * 3)}>
            <Stamp text="FAUX" />
          </G>
        )}
      </Cam>
      <Screen>
        <VTitle text="BIPOLAIRE =" t={t} at={0.05} y={330} size={140} />
        <Flash t={t} at={1} strength={0.6} />
      </Screen>
      {[0, 0.25, 0.5, 0.75].map((s) => (
        <Sfx key={s} at={s} file="pop.wav" volume={0.35} />
      ))}
      <Sfx at={1} file="boom.wav" volume={0.9} />
      <Sfx at={1} file="thump.wav" volume={0.8} />
    </>
  );
};

// 2 — Not ten moods a day
const S2 = () => {
  const t = useT();
  const faces = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <Cam z={punch(t)} cy={CY + 40}>
        <Ink d={`${circle(CX, CY + 40, 190)} M${CX} ${CY + 40} v-120 M${CX} ${CY + 40} l90 50`} p={draw(t, 0, 0.3)} width={10} fill={PAPER} />
        <Label x={CX} y={CY - 70} text="24 h" size={60} o={draw(t, 0.2, 0.2)} />
        {faces.map((i) => {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          return (
            <G key={i} x={CX + Math.cos(a) * 340} y={CY + 40 + Math.sin(a) * 340} s={0.55 * draw(t, 0.15 + i * 0.08, 0.15)}>
              <Head eyes="open" brows={i % 2 ? "worried" : "relaxed"} mouth={i % 2 ? "wavy" : "smile"} />
            </G>
          );
        })}
        <G x={CX} y={CY + 40}>
          <BigX p={draw(t, 0.9, 0.25)} />
        </G>
      </Cam>
      <Screen>
        <VTitle text={"PAS 10 humeurs\npar jour"} t={t} at={0.1} y={330} size={110} highlight="PAS" />
      </Screen>
      <Sfx at={0} file="whoosh.wav" volume={0.5} />
      <Sfx at={0.9} file="thump.wav" volume={1} />
    </>
  );
};

// 3 — But phases that last weeks
const S3 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3], [1.02, 1.08]) * punch(t, 0.02)} cy={CY + 40}>
        <G x={GRAPH.x0 - 40} y={GRAPH.y - 520} s={draw(t, 0.1, 0.2)}>
          <SunIcon />
        </G>
        <G x={GRAPH.x0 - 40} y={GRAPH.y + 540} s={0.45 * draw(t, 0.15, 0.2)}>
          <RainCloud t={t} dark={false} />
        </G>
        <MoodGraph p={lerp(t, [0.3, 2.4], [0, 1])} axes={draw(t, 0, 0.3)} />
        <Label x={GRAPH.x1 - 140} y={GRAPH.y + 560} text="des semaines →" size={64} o={draw(t, 1.4, 0.2)} />
      </Cam>
      <Screen>
        <VTitle text={"mais des PHASES"} t={t} at={0.1} y={260} size={110} highlight="PHASES" />
      </Screen>
      <Sfx at={0.3} file="scribble.wav" volume={0.6} />
      <Sfx at={1.3} file="scribble.wav" volume={0.6} />
    </>
  );
};

// 4 — High phase: four 1-second cuts
const S4 = () => {
  const t = useT();
  const cut = Math.min(3, Math.floor(t));
  const lt = t - cut;
  const spin = t * 140;
  return (
    <>
      {cut === 0 && (
        <Cam z={punch(t, 0.06)} shake={4}>
          <G x={CX - 40} y={CY + 60} s={2.2}>
            <Battery level={4} />
          </G>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={CX + 260 + i * 70} y={CY + 60 - 120} width={56} height={240} rx={10} fill={ACCENT} opacity={draw(lt, 0.1 + i * 0.12, 0.1)} />
          ))}
          <Impact x={CX + 380} y={CY + 60} r={190} t={lt} at={0.45} color={ACCENT} />
          <Label x={CX} y={CY + 400} text="100 % + + +" size={110} color={ACCENT} o={draw(lt, 0.3, 0.1)} />
        </Cam>
      )}
      {cut === 1 && (
        <Cam z={punch(t, 0.06)} shake={5}>
          <G x={CX} y={CY + 80} s={2.3}>
            <Head eyes="wide" mouth="smile" brows="relaxed" look={[Math.sin(t * 30) * 10, -6]} />
          </G>
          {[Rocket, Bulb, Card, Rocket, Bulb, Card].map((C, i) => {
            const a = ((spin + i * 60) * Math.PI) / 180;
            return (
              <G key={i} x={CX + Math.cos(a) * 400} y={CY + 80 + Math.sin(a) * 420} s={1.1 * draw(lt, i * 0.07, 0.12)}>
                <C />
              </G>
            );
          })}
        </Cam>
      )}
      {cut === 2 && (
        <Cam z={punch(t, 0.06)}>
          <G x={CX - 170} y={CY} s={1.6}>
            <Ink d="M-40 -60 a60 60 0 1 0 40 100 a48 48 0 1 1 -40 -100 z" width={7} fill={PAPER} />
            <Ink d="M-70 -70 L50 60 M50 -70 L-70 60" p={draw(lt, 0.15, 0.15)} color={ACCENT} width={12} />
          </G>
          <G x={CX + 200} y={CY} s={1.5}>
            <Clock time="4:00" />
          </G>
          <Label x={CX} y={CY + 330} text="dort 3 h…" size={100} o={draw(lt, 0.25, 0.1)} />
          <Label x={CX} y={CY + 450} text="et se sent en pleine forme" size={70} o={draw(lt, 0.5, 0.1)} />
        </Cam>
      )}
      {cut === 3 && (
        <Cam z={tween(lt, [0, 1], [2.4, 1.6])} cx={graphPoint(PEAK_U).x} cy={graphPoint(PEAK_U).y + 60}>
          <MoodGraph color={ACCENT} />
          <G x={graphPoint(PEAK_U).x} y={graphPoint(PEAK_U).y - 90} s={0.6}>
            <Head eyes="wide" mouth="smile" brows="relaxed" />
          </G>
        </Cam>
      )}
      <Screen>
        <VTitle text="PHASE HAUTE" t={t} at={0.05} y={300} size={130} color={ACCENT} rotate={-4} />
        <Flash t={t} at={1} strength={0.35} />
        <Flash t={t} at={2} strength={0.35} />
        <Flash t={t} at={3} strength={0.35} />
      </Screen>
      {[0, 1, 2, 3].map((s) => (
        <Sfx key={s} at={s} file="whoosh.wav" volume={0.5} />
      ))}
      <Sfx at={0.45} file="boom.wav" volume={0.5} />
      {[1.05, 1.15, 1.25, 1.35, 1.45, 1.55].map((s) => (
        <Sfx key={s} at={s} file="pop.wav" volume={0.35} />
      ))}
      <Sfx at={2.15} file="thump.wav" volume={0.8} />
    </>
  );
};

// 5 — The crash and the low phase
const S5 = () => {
  const t = useT();
  const fall = lerp(t, [0, 0.7], [PEAK_U, TROUGH_U]);
  const q = graphPoint(fall);
  const cut = t < 0.9 ? 0 : t < 2.5 ? 1 : 2;
  return (
    <>
      {cut === 0 && (
        <Cam z={1.6} cx={q.x} cy={q.y + 60} shake={6}>
          <MoodGraph />
          <G x={q.x} y={q.y - 90} s={0.6}>
            <Head eyes="wide" mouth="o" brows="worried" />
          </G>
        </Cam>
      )}
      {cut === 1 && (
        <Cam z={tween(t, [0.9, 2.5], [1.05, 1.15])} cy={CY + 120}>
          <G x={CX} y={CY + 560} s={1.25}>
            <Bed />
            <G x={-210} y={-50} s={0.9}>
              <Head eyes="closed" mouth="wavy" brows="worried" />
            </G>
            <Ink d="M-120 60 C-120 -40, 0 -50, 120 -30 C220 -10, 280 -20, 330 0 L330 60" width={8} fill={PAPER} />
          </G>
          <G x={CX} y={CY + 150 + Math.sin(t * 3) * 10} s={2.4 * draw(t, 0.9, 0.3)}>
            <RainCloud t={t} />
          </G>
          <G x={CX + 280} y={CY + 820} s={0.8}>
            <Battery level={0.25} />
          </G>
        </Cam>
      )}
      {cut === 2 && (
        <Cam z={punch(t, 0.02) * 1.05} cy={CY + 120}>
          <G x={CX} y={CY + 200} s={2.4}>
            <Calendar marks={Math.floor(lerp(t, [2.6, 3.6], [0, 6]))} />
          </G>
          <Label x={CX} y={CY + 620} text="des semaines" size={84} o={draw(t, 2.8, 0.2)} />
        </Cam>
      )}
      <Screen>
        <VTitle text="PHASE BASSE" t={t} at={0.75} y={280} size={130} rotate={3} />
        <VTitle text={"= la dépression\nbipolaire"} t={t} at={1.3} y={470} size={96} rotate={0} highlight="bipolaire" />
      </Screen>
      <Sfx at={0} file="drain.wav" volume={0.8} />
      <Sfx at={0.7} file="boom.wav" volume={0.7} />
      <Sfx at={0.95} file="drone.wav" volume={0.5} />
      {[2.6, 2.77, 2.93, 3.1, 3.27, 3.43].map((s) => (
        <Sfx key={s} at={s} file="tick.wav" volume={0.6} />
      ))}
    </>
  );
};

// 6 — The trap: only the trough is seen
const S6 = () => {
  const t = useT();
  const reveal = t >= 1.8;
  const trough = graphPoint(TROUGH_U);
  const peak = graphPoint(PEAK_U);
  const z = reveal ? tween(t, [1.8, 2.4], [2.2, 1]) : 2.2;
  const cx = reveal ? tween(t, [1.8, 2.4], [trough.x, CX]) : trough.x;
  const cy = reveal ? tween(t, [1.8, 2.4], [trough.y - 120, CY + 40]) : trough.y - 120;
  return (
    <>
      <Cam z={z} cx={cx} cy={cy}>
        <defs>
          <clipPath id="lens">
            <circle cx={trough.x} cy={trough.y} r={reveal ? 3000 : 250} />
          </clipPath>
        </defs>
        <g clipPath="url(#lens)">
          <MoodGraph />
          <G x={trough.x} y={trough.y + 120} s={0.5}>
            <Head eyes="closed" mouth="wavy" brows="worried" />
          </G>
        </g>
        {!reveal && <Ink d={`${circle(trough.x, trough.y, 250)} M${trough.x + 180} ${trough.y + 180} l140 140`} width={14} />}
        {reveal && <Ink d={`M${peak.x - 160} ${peak.y + 30} a160 130 0 1 1 10 40`} p={draw(t, 2.5, 0.3)} color={ACCENT} width={14} />}
        {reveal && <Label x={peak.x + 250} y={peak.y + 190} text="ce pic compte !" size={76} color={ACCENT} o={draw(t, 2.7, 0.15)} />}
      </Cam>
      <Screen>
        <VTitle text={"souvent prise pour\nune dépression\n« classique »"} t={t} at={0.1} until={1.8} y={330} size={92} rotate={0} highlight="classique" />
        <VTitle text={"les phases hautes\nd'avant comptent"} t={t} at={2.2} y={300} size={96} rotate={-2} highlight="hautes" />
      </Screen>
      <Sfx at={0.1} file="pop.wav" volume={0.5} />
      <Sfx at={1.8} file="whoosh.wav" volume={0.7} />
      <Sfx at={2.5} file="scribble.wav" volume={0.6} />
      <Sfx at={2.7} file="ding.wav" volume={0.5} />
    </>
  );
};

// 7 — Not the same treatment
const S7 = () => {
  const t = useT();
  const ne = usePop(1, 7);
  return (
    <>
      <Cam z={punch(t)} cy={CY + 60}>
        <G x={280} y={CY + 60} s={2.1 * draw(t, 0.1, 0.25)}>
          <PillBottle variant={0} />
        </G>
        <G x={800} y={CY + 60} s={2.1 * draw(t, 0.3, 0.25)}>
          <PillBottle variant={1} />
        </G>
        <Label x={280} y={CY + 450} text="dépression" size={84} o={draw(t, 0.4, 0.2)} />
        <Label x={800} y={CY + 450} text="bipolaire" size={84} color={ACCENT} o={draw(t, 0.6, 0.2)} />
        <G x={CX} y={CY + 40} s={ne}>
          <text textAnchor="middle" y={70} fontFamily="sans-serif" fontWeight={700} fontSize={300} fill={ACCENT}>
            ≠
          </text>
        </G>
      </Cam>
      <Screen>
        <VTitle text={"traitement\ndifférent"} t={t} at={0.1} y={330} size={120} />
      </Screen>
      <Sfx at={0.1} file="pop.wav" volume={0.5} />
      <Sfx at={0.3} file="pop.wav" volume={0.5} />
      <Sfx at={1} file="boom.wav" volume={0.7} />
    </>
  );
};

// 8 — It can be treated: three pillars on the beat
const S8 = () => {
  const t = useT();
  const rows = [
    { y: 700, at: 1, label: "traitement", C: Capsule },
    { y: 1010, at: 2, label: "rythme\nrégulier", C: MoonClock },
    { y: 1320, at: 3, label: "suivi", C: Talk },
  ];
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        {rows.map((r) => (
          <g key={r.y}>
            <G x={260} y={r.y} s={1.75 * draw(t, r.at, 0.2)}>
              <r.C />
            </G>
            {r.label.split("\n").map((l, i, a) => (
              <Label key={i} x={500} y={r.y + 36 + (i - (a.length - 1) / 2) * 100} text={l} size={104} anchor="start" o={draw(t, r.at + 0.15, 0.15)} />
            ))}
          </g>
        ))}
      </Cam>
      <Screen>
        <VTitle text="ÇA SE SOIGNE" t={t} at={0.1} y={380} size={130} color={ACCENT} rotate={-3} />
        <Flash t={t} at={0.1} strength={0.4} />
      </Screen>
      <Sfx at={0.1} file="boom.wav" volume={0.5} />
      {rows.map((r) => (
        <Sfx key={r.y} at={r.at} file="ding.wav" volume={0.6} />
      ))}
    </>
  );
};

// 9 — Back to a stable band
const S9 = () => {
  const t = useT();
  const amp = lerp(t, [0.3, 1.8], [1, 0.18]);
  const u = lerp(t, [0.3, 3.8], [0.05, 0.95]);
  const q = graphPoint(u, amp);
  return (
    <>
      <Cam z={1.1} cy={CY + 40}>
        <rect x={GRAPH.x0 - 20} y={GRAPH.y - 120} width={GRAPH.x1 - GRAPH.x0 + 40} height={240} fill={ACCENT} opacity={0.08 * draw(t, 1.6, 0.4)} />
        <Ink d={`M${GRAPH.x0 - 20} ${GRAPH.y - 120} H${GRAPH.x1 + 20} M${GRAPH.x0 - 20} ${GRAPH.y + 120} H${GRAPH.x1 + 20}`} p={draw(t, 1.6, 0.4)} color={GREY} width={5} />
        <MoodGraph amp={amp} />
        <G x={q.x} y={q.y - 80} s={0.55}>
          <Head eyes="open" mouth="smile" brows="relaxed" />
        </G>
        <Label x={GRAPH.x1 - 60} y={GRAPH.y + 200} text="stable" size={72} o={draw(t, 1.8, 0.2)} />
      </Cam>
      <Screen>
        <VTitle text={"on peut retrouver\nde la stabilité"} t={t} at={0.5} y={330} size={100} rotate={0} highlight="stabilité" />
      </Screen>
      <Sfx at={0.3} file="chime.wav" volume={0.5} />
    </>
  );
};

// 10 — End card
const S10 = () => {
  const t = useT();
  return (
    <>
      <Cam>
        <G x={CX} y={1130} s={1.25 * draw(t, 1.2, 0.25)}>
          <rect x={-380} y={-90} width={760} height={180} rx={30} fill={PAPER} stroke={ACCENT} strokeWidth={10} />
          <text y={30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={90} fill={ACCENT}>
            3114
          </text>
          <text y={75} textAnchor="middle" fontFamily="sans-serif" fontSize={30} fill={INK}>
            24h/24 · gratuit
          </text>
        </G>
      </Cam>
      <Screen>
        <VTitle text="Tu te reconnais ?" t={t} at={0.1} y={460} size={110} rotate={0} />
        <VTitle text={"Parles-en\nà un médecin."} t={t} at={0.6} y={760} size={110} rotate={0} highlight="médecin" />
        <VTitle text="Info, pas un diagnostic." t={t} at={1.8} y={1400} size={58} rotate={0} color={GREY} />
      </Screen>
      <Sfx at={1.2} file="ding.wav" volume={0.5} />
    </>
  );
};

type Shot = { C: React.FC; d: number };
const SHOTS: Shot[] = [
  { C: S1, d: 2 }, { C: S2, d: 2 }, { C: S3, d: 3 }, { C: S4, d: 4 }, { C: S5, d: 4 },
  { C: S6, d: 4 }, { C: S7, d: 3 }, { C: S8, d: 5 }, { C: S9, d: 4 }, { C: S10, d: 4 },
];
export const BIPOLAIRE_SECONDS = SHOTS.reduce((s, x) => s + x.d, 0);
export const MUSIC_SHORT = "musique-short-bipolaire.mp3";

export const ShortBipolaire = () => {
  const { fps } = useVideoConfig();
  let start = 0;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Audio src={staticFile(MUSIC_SHORT)} volume={0.45} />
      {SHOTS.map((sh, i) => {
        const from = Math.round(start * fps);
        start += sh.d;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.round(sh.d * fps)} name={`Plan ${i + 1}`}>
            <AbsoluteFill>
              <Paper />
              <sh.C />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
