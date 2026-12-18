// Short « Le trouble bipolaire, ce n'est pas être lunatique » — version voix off + motion (shorts/bipolaire-voix.md).
import React from "react";
import { ACCENT, Cam, circle, draw, Flash, GREY, Ink, INK, lerp, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Calendar, Clock, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bed, Bulb, Capsule, Card, GRAPH, graphPoint, Label, MoodGraph, MoonClock, PEAK_U, PillBottle, punch, RainCloud, Rocket, Talk, TROUGH_U } from "./vkit";
import { Burst, KTitle, ShotIn, SpeedLines } from "./fx";
import { Box3114, Mark, timing, VoShort } from "./voshort";
import VO from "../data/bipolaire.vo.json";

const CX = 540;
const { S, wt } = timing(VO);
const GY = -110; // graph lifted above the captions
const AMP = 0.85;
const pt = (u: number, amp = AMP) => {
  const q = graphPoint(u, amp);
  return { x: q.x, y: q.y + GY };
};
const Graph = ({ p = 1, amp = AMP, color = INK }: { p?: number; amp?: number; color?: string }) => (
  <g transform={`translate(0 ${GY})`}>
    <Ink d={`M${GRAPH.x0 - 40} ${GRAPH.y} H${GRAPH.x1 + 30}`} width={4} color={GREY} />
    <MoodGraph p={p} amp={amp} axes={0} color={color} />
  </g>
);

// 1 — Hook: ten moods a day? FALSE
const S1 = () => {
  const t = useT();
  const tStamp = wt(0, "jour") + 0.35;
  const happy = Math.floor(t / 0.22) % 2 === 0 || t > tStamp;
  const stamp = usePop(tStamp, 8);
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.1]) * (t > tStamp ? 1 + 0.06 * Math.exp(-(t - tStamp) * 9) : 1)} shake={t > tStamp && t < tStamp + 0.4 ? 20 : 0}>
        <G x={CX} y={820} s={2.9}>
          <Head eyes="open" brows={happy ? "relaxed" : "worried"} mouth={happy ? "smile" : "wavy"} />
        </G>
        {t >= tStamp && (
          <G x={CX} y={860} s={tween(stamp, [0, 1], [2.4, 1])} r={-12} o={Math.min(1, stamp * 3)}>
            <rect x={-300} y={-120} width={600} height={240} rx={24} fill={PAPER} fillOpacity={0.7} stroke={ACCENT} strokeWidth={18} />
            <Mark text="FAUX" size={210} />
          </G>
        )}
        <Burst x={CX} y={860} t={t} at={tStamp + 0.03} r={420} n={16} seed="b1" />
      </Cam>
      <Screen>
        <KTitle text={"10 humeurs\npar jour ?"} t={t} at={0} y={330} size={130} highlight="10" />
        <Flash t={t} at={tStamp} strength={0.55} />
      </Screen>
      {new Array(Math.floor(tStamp / 0.22)).fill(0).map((_, i) => (
        <Sfx key={i} at={i * 0.22} file="type.wav" volume={0.3} />
      ))}
      <Sfx at={Math.max(0, tStamp - 1)} file="riser.wav" volume={0.22} />
      <Sfx at={tStamp} file="stamp.wav" volume={0.75} />
      <Sfx at={tStamp} file="subboom.wav" volume={0.6} />
    </>
  );
};

// 2 — Phases that last weeks
const S2 = () => {
  const t = useT();
  const p = lerp(t, [0.15, 1.9], [0, 1]);
  const q = pt(Math.max(0.001, p));
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1.02, 1.08]) * punch(t, 0.02)}>
        <Graph p={p} />
        <G x={q.x} y={q.y - 70} s={0.5}>
          <Head eyes="open" mouth={q.y < 700 ? "smile" : q.y > 900 ? "wavy" : "flat"} brows={q.y > 900 ? "worried" : "relaxed"} />
        </G>
        <Label x={GRAPH.x1 - 120} y={1190} text="des semaines →" size={64} o={draw(t, 0.9, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="des PHASES" t={t} at={wt(1, "phases") - 0.1} y={280} size={130} highlight="PHASES" />
      </Screen>
      <Sfx at={0.15} file="scribble.wav" volume={0.5} />
    </>
  );
};

// 3 — High: endless energy, racing ideas
const S3 = () => {
  const t = useT();
  const cut = wt(2, "idees") - 0.1;
  if (t < cut) {
    return (
      <>
        <Cam z={punch(t, 0.06)} shake={4}>
          <G x={CX - 60} y={880} s={2.1}>
            <Battery level={4} />
          </G>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={CX + 230 + i * 70} y={880 - 115} width={56} height={230} rx={10} fill={ACCENT} opacity={draw(t, 0.2 + i * 0.15, 0.1)} />
          ))}
          <Burst x={CX + 330} y={880} t={t} at={0.65} r={200} color={ACCENT} stars seed="b3" />
          <Label x={CX} y={1170} text="100 % + + +" size={100} color={ACCENT} o={draw(t, 0.5, 0.1)} />
        </Cam>
        <Screen>
          <KTitle text="PHASE HAUTE" t={t} at={0.02} y={300} size={140} color={ACCENT} />
        </Screen>
        {[0.2, 0.35, 0.5].map((a) => (
          <Sfx key={a} at={a} file="pop2.wav" volume={0.45} />
        ))}
        <Sfx at={0.65} file="sparkle.wav" volume={0.35} />
      </>
    );
  }
  const lt = t - cut;
  const spin = lt * 260;
  const orbit = [Rocket, Bulb, Card, Bulb, Rocket];
  return (
    <ShotIn kind="zoom" at={cut}>
      <Cam z={1.05} shake={3}>
        <G x={CX} y={820} s={1.5}>
          <Head eyes="wide" brows="relaxed" mouth="smile" look={[Math.cos(spin / 30) * 10, Math.sin(spin / 30) * 6]} />
        </G>
        {orbit.map((I, i) => {
          const a = ((spin + i * 72) * Math.PI) / 180;
          return (
            <G key={i} x={CX + Math.cos(a) * 330} y={820 + Math.sin(a) * 300} s={0.9} r={spin * 0.5}>
              <I />
            </G>
          );
        })}
      </Cam>
      <Screen>
        <SpeedLines t={lt} from={0} to={3} vertical={false} color={GREY} />
        <KTitle text="à toute vitesse" t={lt} at={0.05} y={300} size={120} />
      </Screen>
      {[0, 0.3, 0.6, 0.9].map((a) => (
        <Sfx key={a} at={cut + a} file="whip.wav" volume={0.3} />
      ))}
    </ShotIn>
  );
};

// 4 — Three hours of sleep... and full of energy
const S4 = () => {
  const t = useT();
  const tf = wt(3, "pleine") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1.02, 1.1])}>
        <G x={300} y={560} s={1.5}><MoonClock /></G>
        <G x={780} y={560} s={1.3}><Clock time="3:00" red /></G>
        <G x={CX} y={980} s={1.7}>
          <Head eyes="wide" brows="relaxed" mouth={t > tf ? "smile" : "o"} />
        </G>
        <Burst x={CX} y={980} t={t} at={tf + 0.05} r={260} color={ACCENT} stars seed="b4" />
      </Cam>
      <Screen>
        <KTitle text="3 h de sommeil" t={t} at={0.05} until={tf} y={300} size={120} />
        <KTitle text="…en pleine forme !" t={t} at={tf} y={300} size={115} highlight="forme" />
      </Screen>
      <Sfx at={0.1} file="tick.wav" volume={0.4} />
      <Sfx at={tf} file="ding3.wav" volume={0.4} />
    </>
  );
};

// 5 — Crazy spending, oversized projects
const S5 = () => {
  const t = useT();
  const cut = wt(4, "projets") - 0.1;
  if (t < cut) {
    const len = lerp(t, [0.2, cut], [0, 520]);
    return (
      <>
        <Cam z={punch(t, 0.03)}>
          {[0, 1, 2].map((i) => {
            const k = Math.max(0, Math.min(1, (t - 0.1 - i * 0.25) / 0.5));
            return (
              <G key={i} x={CX - 260 + i * 260 * k} y={620 - 120 * k + i * 30} s={1.1} r={k * (i - 1) * 25} o={k > 0 ? 1 : 0}>
                <Card />
              </G>
            );
          })}
          <Ink d={`M380 760 h320 v${len} l-40 20 l-40 -20 l-40 20 l-40 -20 l-40 20 l-40 -20 l-40 20 l-40 -20 z`} width={7} fill={PAPER} />
          {new Array(Math.floor(len / 70)).fill(0).map((_, i) => (
            <Ink key={i} d={`M420 ${810 + i * 70} h${140 + (i % 3) * 40} M640 ${810 + i * 70} h30`} width={5} />
          ))}
        </Cam>
        <Screen>
          <KTitle text="dépenses folles" t={t} at={0.05} y={300} size={120} highlight="folles" />
        </Screen>
        {[0.1, 0.35, 0.6].map((a) => (
          <Sfx key={a} at={a} file="swish.wav" volume={0.4} />
        ))}
        <Sfx at={0.3} file="type.wav" volume={0.35} />
      </>
    );
  }
  const lt = t - cut;
  const up = tween(lt, [0.3, 1.3], [0, 900]);
  return (
    <ShotIn kind="whipR" at={cut}>
      <Cam z={1.03} shake={lt > 0.3 ? 5 : 0}>
        <G x={CX} y={1000 - up} s={3}>
          <Rocket />
          {lt > 0.3 && <Ink d="M-14 70 q14 60 28 0 M-24 70 q24 110 48 0" color={ACCENT} width={6} />}
        </G>
        <G x={220} y={1080} s={0.8}>
          <Head eyes="wide" brows="relaxed" mouth="smile" look={[8, -10]} />
        </G>
      </Cam>
      <Screen>
        <SpeedLines t={lt} from={0.3} to={1.4} />
        <KTitle text="projets XXL" t={lt} at={0.05} y={300} size={130} highlight="XXL" />
      </Screen>
      <Sfx at={cut + 0.3} file="riser.wav" volume={0.3} />
      <Sfx at={cut + 0.3} file="whip.wav" volume={0.45} />
    </ShotIn>
  );
};

// 6 — Then the fall: bipolar depression
const S6 = () => {
  const t = useT();
  const td = wt(5, "depression") - 0.1;
  const u = tween(t, [0.2, 1.3], [PEAK_U, TROUGH_U]);
  const q = pt(u);
  return (
    <>
      <Cam z={1.25} cy={lerp(u, [PEAK_U, TROUGH_U], [700, 1000])} shake={t > 0.6 && t < 1.3 ? 6 : 0}>
        <Graph p={1} />
        <G x={q.x} y={q.y - 70} s={0.65} r={(u - PEAK_U) * 400}>
          <Head eyes={u > 0.5 ? "closed" : "wide"} brows="worried" mouth={u > 0.5 ? "wavy" : "o"} sweat={u > 0.4 && u < 0.55 ? 1 : 0} />
        </G>
        <Burst x={q.x} y={q.y} t={t} at={1.3} r={160} seed="b6" />
      </Cam>
      <Screen>
        <KTitle text="PUIS LA CHUTE" t={t} at={0.05} until={td} y={300} size={130} />
        <KTitle text={"= dépression\nbipolaire"} t={t} at={td} y={300} size={115} color={ACCENT} />
      </Screen>
      <Sfx at={0.2} file="whip.wav" volume={0.45} />
      <Sfx at={1.3} file="subboom.wav" volume={0.55} />
    </>
  );
};

// 7 — No energy, no desire, for weeks
const S7 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.02, 1.1])}>
        <G x={CX} y={1000} s={1.2}><Bed /></G>
        <G x={CX - 240} y={930} s={0.8}><Head eyes="closed" brows="worried" mouth="wavy" /></G>
        <G x={CX} y={720} s={1.3}><RainCloud t={t} dark /></G>
        <G x={260} y={470} s={0.9}><Battery level={tween(t, [0.1, 1], [1.4, 0.15])} /></G>
        <G x={810} y={470} s={1.1}><Calendar marks={Math.floor(lerp(t, [wt(6, "semaines") - 0.2, wt(6, "semaines") + 0.8], [0, 6]))} /></G>
      </Cam>
      <Screen>
        <KTitle text="des semaines" t={t} at={wt(6, "semaines") - 0.1} y={300} size={120} />
      </Screen>
      <Sfx at={0.1} file="drain.wav" volume={0.45} />
      <Sfx at={0.3} file="drone.wav" volume={0.2} />
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={wt(6, "semaines") - 0.2 + i * 0.25} file="scribble.wav" volume={0.25} />
      ))}
    </>
  );
};

// 8 — The trap: mistaken for "classic" depression (lens on the trough only)
const S8 = () => {
  const t = useT();
  const tp = wt(7, "piege") - 0.1;
  const tr = pt(TROUGH_U);
  const lens = usePop(tp + 0.1, 9);
  const R = 230 * lens;
  return (
    <>
      <Cam z={1.02 * (t > tp ? 1 + 0.05 * Math.exp(-(t - tp) * 8) : 1)}>
        <Graph p={1} />
        <G x={tr.x} y={tr.y - 70} s={0.55}><Head eyes="closed" brows="worried" mouth="wavy" /></G>
        <path d={`M0 0 H1080 V1920 H0 Z ${circle(tr.x, tr.y - 40, Math.max(1, R))}`} fill={PAPER} fillRule="evenodd" opacity={0.9 * lens} />
        <Ink d={`${circle(tr.x, tr.y - 40, Math.max(1, R))} M${tr.x + R * 0.7} ${tr.y - 40 + R * 0.7} l140 140`} width={12} opacity={lens} />
        <Label x={tr.x - 90} y={tr.y - 330} text="dépression « classique » ?" size={64} o={draw(t, wt(7, "classique") - 0.1, 0.15)} />
      </Cam>
      <Screen>
        <KTitle text="LE PIÈGE" t={t} at={tp} y={300} size={150} color={ACCENT} />
        <Flash t={t} at={tp} strength={0.3} />
      </Screen>
      <Sfx at={Math.max(0, tp - 0.8)} file="riser.wav" volume={0.28} />
      <Sfx at={tp} file="subboom.wav" volume={0.55} />
      <Sfx at={tp + 0.1} file="swish.wav" volume={0.4} />
    </>
  );
};

// 9 — The highs before count, and the treatment differs
const S9 = () => {
  const t = useT();
  const cut = wt(8, "traitement") - 0.15;
  const pk = pt(PEAK_U);
  const ne = usePop(cut + 0.4, 7);
  if (t < cut) {
    return (
      <>
        <Cam z={tween(t, [0, cut], [1, 1.06])}>
          <Graph p={1} />
          <Ink d={`M${pk.x - 150} ${pk.y - 20} a160 130 0 1 1 10 40`} p={draw(t, wt(8, "hautes") - 0.1, 0.35)} color={ACCENT} width={11} />
          <Label x={pk.x + 40} y={pk.y - 190} text="ça compte !" size={80} color={ACCENT} o={draw(t, wt(8, "comptent") - 0.1, 0.15)} />
          <Burst x={pk.x} y={pk.y} t={t} at={wt(8, "comptent")} r={200} color={ACCENT} stars seed="b9" />
        </Cam>
        <Screen>
          <KTitle text={"les phases hautes\nd'avant"} t={t} at={0.05} y={290} size={100} highlight="hautes" />
        </Screen>
        <Sfx at={wt(8, "hautes") - 0.1} file="scribble.wav" volume={0.5} />
        <Sfx at={wt(8, "comptent")} file="ding2.wav" volume={0.45} />
      </>
    );
  }
  const lt = t - cut;
  return (
    <ShotIn kind="whipL" at={cut}>
      <Cam z={1.03}>
        <G x={270} y={860} s={1.4}><PillBottle variant={0} /></G>
        <G x={810} y={860} s={1.4}><PillBottle variant={1} /></G>
        <G x={CX} y={860} s={ne * 1.3}>{lt > 0.4 && <Mark text="≠" size={260} />}</G>
        <Label x={270} y={1140} text="dépression" size={54} />
        <Label x={810} y={1140} text="bipolaire" size={54} />
      </Cam>
      <Screen>
        <KTitle text="traitement différent" t={lt} at={0.05} y={300} size={110} highlight="différent" />
      </Screen>
      <Sfx at={cut + 0.4} file="stamp.wav" volume={0.5} />
    </ShotIn>
  );
};

// 10 — One to two people in a hundred
const S10 = () => {
  const t = useT();
  const tc = wt(9, "cent") - 0.05;
  const reds = [44, 67];
  const hi = usePop(tc, 7);
  return (
    <>
      <Cam z={tween(t, [0, 1.8], [1, 1.06]) * (t > tc ? 1 + 0.05 * Math.exp(-(t - tc) * 8) : 1)}>
        {new Array(100).fill(0).map((_, i) => {
          const x = 216 + (i % 10) * 72;
          const y = 500 + Math.floor(i / 10) * 72;
          const s = draw(t, 0.02 + i * 0.005, 0.12);
          return reds.includes(i) && t >= tc ? (
            <G key={i} x={x} y={y} s={1 + hi * 0.8}><circle r={24} fill={ACCENT} stroke={INK} strokeWidth={5} /></G>
          ) : (
            <circle key={i} cx={x} cy={y} r={22 * s} fill={PAPER} stroke={t > tc ? GREY : INK} strokeWidth={5} />
          );
        })}
        {reds.map((i) => (
          <Burst key={i} x={216 + (i % 10) * 72} y={500 + Math.floor(i / 10) * 72} t={t} at={tc} r={110} color={ACCENT} seed={`b10${i}`} />
        ))}
      </Cam>
      <Screen>
        <KTitle text="1 à 2 sur 100" t={t} at={tc} y={330} size={140} highlight="1 à 2 sur 100" />
      </Screen>
      {new Array(6).fill(0).map((_, i) => (
        <Sfx key={i} at={0.02 + i * 0.08} file="type.wav" volume={0.3} />
      ))}
      <Sfx at={tc} file="ding2.wav" volume={0.45} />
    </>
  );
};

// 11 — It can be treated
const S11 = () => {
  const t = useT();
  const rows = [
    { y: 640, at: wt(10, "traitement"), I: Capsule, label: "traitement adapté" },
    { y: 860, at: wt(10, "rythme"), I: MoonClock, label: "rythme régulier" },
    { y: 1080, at: wt(10, "suivi"), I: Talk, label: "suivi" },
  ];
  const pops = rows.map((r) => usePop(r.at - 0.1, 9));
  return (
    <>
      <Cam z={punch(t, 0.02) * tween(t, [0, 3.9], [1, 1.05])}>
        {rows.map((r, i) => (
          <g key={r.y} opacity={draw(t, r.at - 0.1, 0.1)} transform={`translate(${(1 - pops[i]) * -80} 0)`}>
            <Ink d={`M100 ${r.y - 50} h100 v100 h-100 z`} width={8} fill={PAPER} />
            <Ink d={`M118 ${r.y} l30 30 l60 -80`} p={draw(t, r.at + 0.1, 0.18)} color={ACCENT} width={12} />
            <G x={320} y={r.y} s={0.6 * pops[i]}><r.I /></G>
            <Label x={430} y={r.y + 25} text={r.label} size={72} anchor="start" />
          </g>
        ))}
        {rows.map((r, i) => (
          <Burst key={i} x={150} y={r.y} t={t} at={r.at + 0.2} r={110} n={8} color={ACCENT} stars seed={`b11${i}`} />
        ))}
      </Cam>
      <Screen>
        <KTitle text="ÇA SE SOIGNE" t={t} at={0.05} y={340} size={130} color={ACCENT} rotate={-3} />
        <Flash t={t} at={0.05} strength={0.3} />
      </Screen>
      <Sfx at={0.05} file="stamp.wav" volume={0.35} />
      {rows.map((r, i) => (
        <Sfx key={r.y} at={r.at + 0.1} file={`ding${i + 1}.wav`} volume={0.5} />
      ))}
    </>
  );
};

// 12 — Stability again: the curve calms into a band
const S12 = () => {
  const t = useT();
  const amp = lerp(t, [0.1, 1.2], [AMP, 0.16]);
  const u = lerp(t, [0.1, 1.8], [0.1, 0.9]);
  const q = pt(u, amp);
  return (
    <>
      <Cam z={1.08}>
        <rect x={GRAPH.x0 - 20} y={GRAPH.y + GY - 110} width={GRAPH.x1 - GRAPH.x0 + 40} height={220} fill={ACCENT} opacity={0.08 * draw(t, 1, 0.4)} />
        <Ink d={`M${GRAPH.x0 - 20} ${GRAPH.y + GY - 110} H${GRAPH.x1 + 20} M${GRAPH.x0 - 20} ${GRAPH.y + GY + 110} H${GRAPH.x1 + 20}`} p={draw(t, 1, 0.4)} color={GREY} width={5} />
        <Graph amp={amp} />
        <G x={q.x} y={q.y - 80} s={0.6}>
          <Head eyes="open" brows="relaxed" mouth="smile" />
        </G>
        <Label x={GRAPH.x1 - 60} y={GRAPH.y + GY + 190} text="stable" size={72} o={draw(t, 1.1, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="la stabilité" t={t} at={wt(11, "stabilite") - 0.1} y={300} size={130} highlight="stabilité" />
      </Screen>
      <Sfx at={0.1} file="chime.wav" volume={0.45} />
      <Sfx at={1.1} file="sparkle.wav" volume={0.3} />
    </>
  );
};

// 13 — Loop + end card
const S13 = () => {
  const t = useT();
  const voEnd = VO.duration - S[12].start;
  const tq = wt(12, "lunatique") - 0.1;
  const q = usePop(tq, 7);
  const end = t >= voEnd + 0.1;
  const box = usePop(voEnd + 0.4, 9);
  const happy = Math.floor(t / 0.22) % 2 === 0;
  return (
    <>
      {!end && (
        <>
          <Cam z={tween(t, [0, voEnd], [1.12, 1])}>
            <G x={CX} y={820} s={2.6}>
              <Head eyes="open" brows={happy ? "relaxed" : "worried"} mouth={happy ? "smile" : "wavy"} />
            </G>
            {q > 0 && (
              <G x={CX + 330} y={520} s={q} r={14 + Math.sin(t * 9) * 6}>
                <Mark text="?" size={300} />
              </G>
            )}
            <Burst x={CX + 330} y={520} t={t} at={tq} r={180} color={ACCENT} n={10} seed="b13" />
          </Cam>
          <Screen>
            <KTitle text="Et toi ?" t={t} at={0.05} y={330} size={140} highlight="toi" />
          </Screen>
        </>
      )}
      {end && (
        <ShotIn kind="punch" at={voEnd + 0.1}>
          <Cam>
            <G x={CX} y={680} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
            <G x={CX} y={1090} s={box}><Box3114 /></G>
          </Cam>
          <Screen>
            <KTitle text={"Parles-en\nà un médecin."} t={t} at={voEnd + 0.1} y={330} size={115} highlight="médecin" rotate={0} />
            <KTitle text="Info, pas un diagnostic." t={t} at={voEnd + 0.6} y={1400} size={56} rotate={0} color={GREY} />
          </Screen>
        </ShotIn>
      )}
      <Sfx at={tq} file="pop2.wav" volume={0.5} />
      <Sfx at={voEnd + 0.35} file="ding3.wav" volume={0.45} />
    </>
  );
};

export const BIPO_VOIX_SECONDS = VO.duration + 2.6;
export const ShortBipolaireVoix = () => (
  <VoShort
    VO={VO}
    voice="vo-bipolaire.mp3"
    music="musique-short-bipolaire.mp3"
    tail={2.6}
    keywords={["pas", "phases", "energie", "vitesse", "forme", "folles", "chute", "piege", "comptent", "cent", "soigne", "stabilite", "lunatique"]}
    shots={[
      { C: S1, e: "punch" }, { C: S2, e: "whipL" }, { C: S3, e: "zoom" }, { C: S4, e: "whipR" }, { C: S5, e: "drop" }, { C: S6, e: "punch" }, { C: S7, e: "drop" },
      { C: S8, e: "zoom" }, { C: S9, e: "whipR" }, { C: S10, e: "whipL" }, { C: S11, e: "drop" }, { C: S12, e: "zoom" }, { C: S13, e: "zoom" },
    ]}
  />
);
