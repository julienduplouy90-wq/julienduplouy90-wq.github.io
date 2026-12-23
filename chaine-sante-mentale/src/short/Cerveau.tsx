// Short « Le cerveau en dépression » (sous-sujet dépression, v3 premium plein écran). Script : vo/cerveau.txt.
import React from "react";
import { ACCENT, Cam, circle, draw, Flash, GREY, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Ecg, G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, Stamp, SunIcon, Talk } from "./vkit";
import { Burst } from "./fx";
import { timing } from "./voshort";
import { Brain, Cup, Moon, Shoe } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, Lock, Neuron, Note, Row } from "./depkit";
import VO from "../data/cerveau.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);

// 1 — Not "in your head"… well yes: in your brain
const S1 = () => {
  const t = useT();
  const te = wt(0, "enfin") - 0.1;
  const tb = wt(0, "cerveau") - 0.15;
  const b = usePop(tb, 8);
  return (
    <>
      <Cam z={tween(t, [0, 4], [1.1, 1])} shake={t > tb && t < tb + 0.3 ? 10 : 0}>
        <Spot y={920} r={560} shadowY={1330} />
        {t < tb ? (
          <G x={CX} y={920} s={3}><Head eyes="open" brows="worried" mouth="flat" look={[Math.sin(t * 3) * 10, 0]} /></G>
        ) : (
          <G x={CX} y={920} s={2.4 * b}><Brain color={ACCENT} /></G>
        )}
        <G x={CX} y={560} s={usePop(0.5, 9)} o={t < te ? 1 : 0.35}>
          <Label x={0} y={0} text="« c'est dans ta tête »" size={84} />
          <Ink d="M-330 -20 L330 10" width={14} color={ACCENT} p={draw(t, te, 0.2)} />
        </G>
        <Burst x={CX} y={920} t={t} at={tb} r={420} color={ACCENT} n={16} stars seed="cv1" />
      </Cam>
      <Screen>
        <PTitle text="La dépression" t={t} at={0} size={140} highlight="dépression" />
        <Flash t={t} at={tb} strength={0.4} />
      </Screen>
      <Sfx at={te} file="scribble.wav" volume={0.45} />
      <Sfx at={tb} file="subboom.wav" volume={0.5} />
      <Sfx at={tb} file="sparkle.wav" volume={0.35} />
    </>
  );
};

// 2 — The pleasure circuit responds less
const S2 = () => {
  const t = useT();
  const tr = wt(1, "rien") - 0.2;
  const dim = tween(t, [tr - 0.6, tr], [1, 0]);
  const items = [
    { x: 230, I: () => <Note /> },
    { x: 540, I: () => <G s={0.9}><Cup /></G> },
    { x: 850, I: () => <G s={0.55}><Ink d={HEART} width={9} color={dim > 0.5 ? ACCENT : GREY} fill={dim > 0.5 ? ACCENT : "none"} /></G> },
  ];
  const pulse = 0.5 + 0.5 * Math.sin(t * 10);
  return (
    <>
      <Cam z={punch(t, 0.02) * tween(t, [0, 3.6], [1, 1.05])}>
        <Spot y={760} r={460} />
        <G x={CX} y={760} s={1.9}>
          <Brain />
          <Ink d="M-80 30 q40 -70 90 -40 q50 30 60 -30" width={10} color={ACCENT} opacity={0.25 + 0.75 * dim * pulse} />
        </G>
        {items.map((it, i) => (
          <G key={i} x={it.x} y={1240} s={1.2} o={0.35 + 0.65 * dim}>
            <it.I />
          </G>
        ))}
        {items.map((it, i) => (
          <Ink key={i} d={`M${it.x - 70} 1170 L${it.x + 70} 1310`} width={10} color={GREY} p={draw(t, tr + i * 0.1, 0.15)} />
        ))}
        <Label x={CX} y={1080} text="circuit du plaisir" size={66} color={ACCENT} o={draw(t, 0.3, 0.2)} />
      </Cam>
      <Screen>
        <PTitle text="plus de plaisir" t={t} size={130} />
      </Screen>
      <Sfx at={0.3} file="pulse.wav" volume={0.35} />
      <Sfx at={tr - 0.6} file="deflate.wav" volume={0.45} />
    </>
  );
};

// 3 — Chronic stress keeps the body on alert, day and night
const S3 = () => {
  const t = useT();
  const tn = wt(2, "nuit") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.07])} shake={3}>
        <Spot y={800} r={420} />
        <G x={CX} y={800} s={2}><Head eyes="wide" brows="worried" mouth="wavy" sweat={1} /></G>
        <G x={200} y={540} s={usePop(0.4, 9)}><SunIcon /></G>
        <G x={880} y={540} s={usePop(tn, 9)}>{t >= tn && <Moon />}</G>
        <Ecg x={90} y={1200} w={900} t={t} bpm={150} color={ACCENT} height={90} />
        <Label x={CX} y={1340} text="alerte" size={70} color={ACCENT} o={draw(t, 0.6, 0.2)} />
      </Cam>
      <Screen>
        <PTitle text="toujours en alerte" t={t} size={120} />
      </Screen>
      <Sfx at={0.05} file="heartbeat.wav" volume={0.45} />
      <Sfx at={1.0} file="heartbeat.wav" volume={0.45} />
      <Sfx at={2.0} file="heartbeat.wav" volume={0.45} />
    </>
  );
};

// 4 — Sleep, appetite, memory go haywire
const S4 = () => {
  const t = useT();
  const rows = [
    { at: wt(3, "sommeil") - 0.1, y: 600, label: "sommeil", I: () => <Moon /> },
    { at: wt(3, "appetit") - 0.1, y: 880, label: "appétit", I: () => <Cup /> },
    { at: wt(3, "memoire") - 0.1, y: 1160, label: "mémoire", I: () => <G s={0.5}><Brain /></G> },
  ];
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        {rows.map((r, i) => (
          <G key={i} y={r.y} o={draw(t, r.at, 0.12)}>
            <G x={170} s={0.8}><r.I /></G>
            <Label x={310} y={-50} text={r.label} size={64} anchor="start" />
            <Ink d={`M300 20 ${Array.from({ length: 12 }).map((_, k) => `L${320 + k * 55} ${20 + Math.sin(t * 14 + k * 1.7 + i) * (k % 2 ? 40 : -30)}`).join(" ")}`} width={8} color={ACCENT} p={draw(t, r.at + 0.1, 0.4)} />
          </G>
        ))}
      </Cam>
      <Screen>
        <PTitle text="tout se dérègle" t={t} size={130} />
      </Screen>
      {rows.map((r) => (
        <Sfx key={r.at} at={r.at} file="glitch.wav" volume={0.22} />
      ))}
    </>
  );
};

// 5 — The brain sees everything darker, keeps the negative
const S5 = () => {
  const t = useT();
  const ts = wt(4, "sombre") - 0.2;
  const tn = wt(4, "negatif") - 0.2;
  const dark = tween(t, [ts, ts + 0.4], [0, 0.32]);
  const plus = [[200, 560], [880, 620], [260, 1200], [820, 1160]];
  const minus = [[160, 880], [920, 900], [540, 1260]];
  return (
    <>
      <Cam z={tween(t, [0, 3.7], [1, 1.07])}>
        <G x={CX} y={860} s={2.3}>
          <Head eyes="open" brows="worried" mouth="flat" />
          <Ink d="M-80 -20 h60 v30 h-60 z M20 -20 h60 v30 h-60 z M-20 -10 h40" width={7} color={INK} fill={INK} p={draw(t, ts, 0.2)} />
        </G>
        {plus.map(([x, y], i) => (
          <G key={i} x={x} y={y} s={tween(t, [tn, tn + 0.5], [1, 0.3])} o={tween(t, [tn, tn + 0.5], [1, 0.2])}>
            <Ink d="M-40 0 H40 M0 -40 V40" width={14} color={INK} />
          </G>
        ))}
        {minus.map(([x, y], i) => (
          <G key={i} x={x} y={y} s={tween(t, [tn, tn + 0.5], [0.6, 1.5])}>
            <Ink d="M-40 0 H40" width={16} color={ACCENT} />
          </G>
        ))}
      </Cam>
      <Screen>
        <rect width={1080} height={1920} fill="#2a2a2a" opacity={dark} />
        <PTitle text="en plus sombre" t={t} size={130} />
      </Screen>
      <Sfx at={ts} file="drain.wav" volume={0.4} />
      <Sfx at={tn} file="glitch.wav" volume={0.3} />
    </>
  );
};

// 6 — Not a character flaw: an organ that's suffering
const S6 = () => {
  const t = useT();
  const td = wt(5, "defaut") - 0.1;
  const to = wt(5, "organe") - 0.1;
  const o = usePop(to, 8);
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={CX} y={540} o={draw(t, td, 0.12)}>
          <Label x={0} y={0} text="défaut de caractère" size={78} color={GREY} />
          <Ink d="M-340 -24 L340 6" width={14} color={ACCENT} p={draw(t, td + 0.5, 0.2)} />
        </G>
        <Spot y={950} r={460} shadowY={1310} />
        <G x={CX} y={950} s={2.2 * o}>
          {t >= to && (
            <>
              <Brain />
              <Ink d="M-40 -60 l80 60 M40 -60 l-80 60" width={14} color={ACCENT} />
              <Ink d="M-56 -76 h40 v40 h-40 z" width={0} />
            </>
          )}
        </G>
        <Burst x={CX} y={950} t={t} at={to} r={330} n={12} color={ACCENT} seed="cv6" />
      </Cam>
      <Screen>
        <PTitle text="un organe qui souffre" t={t} size={112} highlight="souffre" />
      </Screen>
      <Sfx at={td + 0.5} file="scribble.wav" volume={0.45} />
      <Sfx at={to} file="thump.wav" volume={0.5} />
    </>
  );
};

// 7 — The trap: believing it's permanent
const S7 = () => {
  const t = useT();
  const td = wt(6, "definitif") - 0.2;
  const st = usePop(td, 7);
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.08, 1])} shake={t < 0.3 ? 12 : 0}>
        <Spot y={900} r={440} shadowY={1220} />
        <G x={CX} y={900} s={1.9}><Lock /></G>
        {t >= td && <G x={CX} y={1240} s={tween(st, [0, 1], [2, 1])} r={-6} o={Math.min(1, st * 3)}><Stamp text="POUR TOUJOURS ?" /></G>}
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.55} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={0.3} file="click.wav" volume={0.5} />
      <Sfx at={td} file="stamp.wav" volume={0.6} />
    </>
  );
};

// 8 — The brain is plastic: it can repair itself and build new connections
const NODES: [number, number][] = [[180, 560], [470, 480], [800, 580], [300, 860], [640, 800], [930, 920], [200, 1180], [520, 1130], [850, 1250]];
const LINKS: [number, number][] = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [5, 8], [6, 7], [7, 8], [1, 3], [4, 8]];
const S8 = () => {
  const t = useT();
  const tc = wt(7, "connexions") - 0.8;
  return (
    <>
      <Cam z={tween(t, [0, 3.9], [1, 1.06])}>
        {LINKS.map(([a, b], i) => {
          const at = 0.4 + (i / LINKS.length) * Math.max(0.5, tc);
          const [x1, y1] = NODES[a];
          const [x2, y2] = NODES[b];
          return <Ink key={i} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 40} ${(y1 + y2) / 2 - 40} ${x2} ${y2}`} width={8} color={ACCENT} p={draw(t, at, 0.3)} />;
        })}
        {NODES.map(([x, y], i) => (
          <G key={i} x={x} y={y} s={usePopSafe(t, 0.1 + i * 0.07) * (1 + 0.08 * Math.sin(t * 6 + i))}><Neuron /></G>
        ))}
        {LINKS.map(([a, b], i) => {
          const at = 0.4 + (i / LINKS.length) * Math.max(0.5, tc) + 0.3;
          const [x2, y2] = NODES[b];
          return <Burst key={i} x={x2} y={y2} t={t} at={at} r={60} n={6} color={ACCENT} seed={`n${i}`} />;
        })}
      </Cam>
      <Screen>
        <PTitle text="il peut se réparer" t={t} size={125} highlight="réparer" />
      </Screen>
      {[0.5, 1.2, 1.9, 2.6].map((a) => (
        <Sfx key={a} at={a} file="sparkle.wav" volume={0.25} />
      ))}
    </>
  );
};
const usePopSafe = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.15));

// 9 — Psychotherapy, physical activity, sometimes treatment
const S9 = () => {
  const t = useT();
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        <Row t={t} at={wt(8, "psychotherapie") - 0.1} y={600} label="psychothérapie" I={() => <Talk />} />
        <Row t={t} at={wt(8, "activite") - 0.1} y={880} label="activité physique" I={() => <Shoe />} />
        <Row t={t} at={wt(8, "traitement") - 0.1} y={1160} label="parfois un traitement" I={() => <Capsule />} />
      </Cam>
      <Screen>
        <PTitle text="ce qui l'aide" t={t} size={135} />
      </Screen>
      <Sfx at={wt(8, "psychotherapie") + 0.05} file="ding1.wav" volume={0.4} />
      <Sfx at={wt(8, "activite") + 0.05} file="ding2.wav" volume={0.4} />
      <Sfx at={wt(8, "traitement") + 0.05} file="ding3.wav" volume={0.4} />
    </>
  );
};

// 10 — It takes time, but it can be treated
const S10 = () => {
  const t = useT();
  const u = tween(t, [0.2, 2.2], [0, 1]);
  const path = "M200 1330 C 420 1250, 160 1080, 420 1000 S 760 880, 560 760 S 700 560, 860 520";
  const px = 200 + (860 - 200) * u;
  const py = 1330 - (1330 - 520) * u;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <Ink d={path} width={14} color={GREY} />
        <Ink d={path} width={14} color={ACCENT} p={u} />
        <G x={880} y={440} s={1.1}><SunIcon /></G>
        <G x={px} y={py - 90} s={0.7}><Head eyes="open" brows="relaxed" mouth={u > 0.8 ? "smile" : "flat"} /></G>
      </Cam>
      <Screen>
        <PTitle text="ça se soigne" t={t} size={140} highlight="soigne" />
      </Screen>
      <Sfx at={0.2} file="riser.wav" volume={0.25} />
      <Sfx at={2.1} file="chime.wav" volume={0.45} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "reparer") - 0.1} seed="cv11" />;

export const CERVEAU_SECONDS = VO.duration + TAIL;
export const ShortCerveau = () => (
  <PremiumShort
    VO={VO}
    voice="vo-cerveau.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["cerveau", "plaisir", "rien", "stress", "alerte", "sommeil", "appetit", "memoire", "sombre", "negatif", "caractere", "organe", "souffre", "piege", "definitif", "plastique", "reparer", "connexions", "temps", "soigne"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "circle" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "corner" }, { C: S10, r: "diag" }, { C: S11, r: "circle" },
    ]}
  />
);
