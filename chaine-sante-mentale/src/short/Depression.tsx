// Short « La dépression, ce n'est pas juste être triste » — vertical 1080×1920, voix off (shorts/depression.md).
// Même moteur que Schizophrenie.tsx : plans calés sur les phrases, coupes internes sur les mots (wt()), couche motion fx.tsx.
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ACCENT, Cam, circle, draw, Flash, GREY, HAND, Ink, INK, lerp, LIGHT, Paper, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Body, G, Head, Tangle, Zz } from "../film2/cast";
import { CLOUD } from "../film/kit";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, Talk } from "./vkit";
import { BoilDefs, Burst, Captions, Drawn, Entry, KTitle, makeChunks, ShotIn } from "./fx";
import VO from "../data/depression.vo.json";

const CX = 540;
const TAIL = 2.6;
const S = VO.sentences;
const shotStart = (i: number) => (i === 0 ? 0 : S[i].start);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");
const wt = (si: number, w: string, nth = 0) => {
  const hits = S[si].words.filter((x) => norm(x.word).includes(norm(w)));
  return (hits[nth] ?? hits[hits.length - 1]).start - shotStart(si);
};

// ---------- Icons ----------
const Mark = ({ text, size = 200, color = ACCENT }: { text: string; size?: number; color?: string }) => (
  <text textAnchor="middle" y={size * 0.35} fontFamily={HAND} fontWeight={700} fontSize={size} fill={color} stroke={PAPER} strokeWidth={size * 0.12} paintOrder="stroke">
    {text}
  </text>
);
const Tear = ({ k }: { k: number }) => (
  <g transform={`translate(-40 ${18 + k * 70})`} opacity={1 - k * 0.6}>
    <Ink d="M0 -14 q-12 18 0 26 q12 -8 0 -26 z" width={5} fill={PAPER} />
  </g>
);
/** Light bulb, lit (yellow) or off (grey). */
const BulbOn = ({ on }: { on: number }) => (
  <g>
    {on > 0.5 && <Ink d="M-70 -60 l-22 -12 M70 -60 l22 -12 M0 -104 v-22 M-84 -10 h-24 M84 -10 h24" width={6} color={LIGHT} />}
    <Ink d="M0 -80 a52 52 0 0 1 30 94 v22 h-60 v-22 a52 52 0 0 1 30 -94 z" width={6} fill={on > 0.5 ? LIGHT : PAPER} />
    <Ink d="M-24 52 h48 M-18 68 h36" width={6} />
  </g>
);
const Gamepad = () => <Ink d="M-90 -30 h180 q40 0 40 50 q0 50 -40 30 l-30 -20 h-80 l-30 20 q-40 20 -40 -30 q0 -50 40 -50 z M-60 -10 v30 M-75 5 h30 M50 -5 a6 6 0 1 1 -0.1 0 M70 15 a6 6 0 1 1 -0.1 0" width={6} fill={PAPER} />;
const Note = () => <Ink d="M-30 50 a22 18 0 1 1 -0.1 0 M-8 50 V-60 l60 -16 v100 M52 24 a22 18 0 1 1 -0.1 0" width={7} fill={PAPER} />;
const Ball = () => <Ink d={`${circle(0, 0, 60)} M-60 0 q60 -30 120 0 M0 -60 q-30 60 0 120`} width={6} fill={PAPER} />;
const Pizza = () => <Ink d="M-70 -50 q70 -30 140 0 L0 80 z M-20 -10 a10 10 0 1 1 -0.1 0 M25 5 a10 10 0 1 1 -0.1 0 M0 35 a8 8 0 1 1 -0.1 0" width={6} fill={PAPER} />;
/** A smiling mask on a stick. */
const Mask = ({ stick = true }: { stick?: boolean }) => (
  <g>
    {stick && <Ink d="M60 80 L130 230" width={8} />}
    <Ink d="M-95 -20 q0 -90 95 -90 q95 0 95 90 q0 110 -95 110 q-95 0 -95 -110 z" width={7} fill="#FFFFFF" />
    <Ink d="M-56 -22 q18 -16 36 0 M20 -22 q18 -16 36 0 M-40 30 q40 40 80 0" width={7} />
    <Ink d="M-70 4 l14 -8 M70 4 l-14 -8" width={5} color={ACCENT} />
  </g>
);
const Laptop = () => <Ink d="M-170 -110 h340 v220 h-340 z M-220 110 h440 l-30 40 h-380 z M-120 -50 h160 M-120 0 h220 M-120 50 h120" width={7} fill={PAPER} />;
const People = () => (
  <g>
    <G x={-60}><Ink d={`${circle(0, -30, 34)} M-50 60 q0 -50 50 -50 q50 0 50 50`} width={6} fill={PAPER} /></G>
    <G x={60}><Ink d={`${circle(0, -30, 34)} M-50 60 q0 -50 50 -50 q50 0 50 50`} width={6} fill={PAPER} /></G>
  </g>
);
const BedD = () => <Ink d="M-330 120 V-60 M-330 60 H330 V120 M330 0 V60 M-300 60 q-10 -60 60 -60 h80 q60 0 50 60 M-130 60 q120 -70 440 -40" width={8} fill={PAPER} />;
/** Grey veil that "switches the world off". */
const Dim = ({ o }: { o: number }) => (o > 0 ? <rect x={0} y={0} width={1080} height={1920} fill="#2a2a2a" opacity={o} /> : null);

// 1 — Hook: "just sad?" stamped FALSE
const S1 = () => {
  const t = useT();
  const tStamp = wt(0, "triste") + 0.3;
  const stamp = usePop(tStamp, 8);
  const tear = ((t * 0.9) % 1);
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1, 1.1]) * (t > tStamp ? 1 + 0.06 * Math.exp(-(t - tStamp) * 9) : 1)} shake={t > tStamp && t < tStamp + 0.4 ? 20 : 0}>
        <G x={CX} y={820} s={2.9}>
          <Head eyes="open" brows="worried" mouth="wavy" look={[0, 6]} />
          <Tear k={tear} />
        </G>
        {t >= tStamp && (
          <G x={CX} y={860} s={tween(stamp, [0, 1], [2.4, 1])} r={-12} o={Math.min(1, stamp * 3)}>
            <rect x={-300} y={-120} width={600} height={240} rx={24} fill={PAPER} fillOpacity={0.7} stroke={ACCENT} strokeWidth={18} />
            <Mark text="FAUX" size={210} />
          </G>
        )}
        <Burst x={CX} y={860} t={t} at={tStamp + 0.03} r={420} n={16} seed="d1" />
      </Cam>
      <Screen>
        <KTitle text={"JUSTE\nTRISTE ?"} t={t} at={0} y={330} size={140} highlight="TRISTE" />
        <Flash t={t} at={tStamp} strength={0.55} />
      </Screen>
      <Sfx at={0} file="stamp.wav" volume={0.35} />
      <Sfx at={Math.max(0, tStamp - 1)} file="riser.wav" volume={0.22} />
      <Sfx at={tStamp} file="stamp.wav" volume={0.75} />
      <Sfx at={tStamp} file="subboom.wav" volume={0.6} />
    </>
  );
};

// 2 — An illness that switches everything off, little by little
const S2 = () => {
  const t = useT();
  const offs = [0.5, 0.9, 1.3, 1.7, 2.1].map((a, i) => (i < 2 ? wt(1, "eteint") + i * 0.35 : wt(1, "petit") + (i - 2) * 0.3));
  const lit = offs.filter((a) => t < a).length;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1.04, 1.1])}>
        {offs.map((a, i) => (
          <G key={i} x={170 + i * 185} y={560 + (i % 2) * 70} s={1.05}>
            <BulbOn on={t < a ? 1 : 0} />
          </G>
        ))}
        <G x={CX} y={1010} s={1.6}>
          <Head eyes={lit > 2 ? "open" : "closed"} brows="worried" mouth={lit > 3 ? "smile" : lit > 1 ? "flat" : "wavy"} />
        </G>
      </Cam>
      <Screen>
        <Dim o={(5 - lit) * 0.045} />
        <KTitle text="tout s'éteint" t={t} at={wt(1, "eteint") - 0.05} y={300} size={120} />
      </Screen>
      {offs.map((a) => (
        <Sfx key={a} at={a} file="click.wav" volume={0.5} />
      ))}
    </>
  );
};

// 3 — No desire, even for what you loved
const S3 = () => {
  const t = useT();
  const tg = wt(2, "aimais") - 0.1;
  const icons = [Gamepad, Note, Ball, Pizza];
  const pops = [usePop(0.05, 9), usePop(0.2, 9), usePop(0.35, 9), usePop(0.5, 9)];
  const pos = [[290, 620], [790, 620], [290, 1040], [790, 1040]];
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        {icons.map((I, i) => {
          const grey = t > tg + i * 0.1;
          return (
            <G key={i} x={pos[i][0]} y={pos[i][1] + (grey ? 20 : Math.sin(t * 6 + i) * 10)} s={1.3 * pops[i] * (grey ? 0.85 : 1)} r={grey ? (i % 2 ? 12 : -12) : 0} o={grey ? 0.45 : 1}>
              <I />
              {!grey && <G x={70} y={-70} s={0.35}><Ink d="M0 60 C-120 -20 -80 -120 0 -60 C80 -120 120 -20 0 60 z" color={ACCENT} fill={ACCENT} /></G>}
            </G>
          );
        })}
        <G x={CX} y={830} s={0.9}>
          <Head eyes="open" brows="worried" mouth={t > tg ? "flat" : "smile"} />
        </G>
      </Cam>
      <Screen>
        <Dim o={0.12} />
        <KTitle text="0 envie" t={t} at={tg} y={300} size={140} highlight="0" />
      </Screen>
      {[0.05, 0.2, 0.35, 0.5].map((a) => (
        <Sfx key={a} at={a} file="pop2.wav" volume={0.35} />
      ))}
      <Sfx at={tg} file="deflate.wav" volume={0.45} />
    </>
  );
};

// 4 — A tiredness sleep doesn't fix: charging all night, still empty
const S4 = () => {
  const t = useT();
  const tr = wt(3, "repare") - 0.1;
  const blink = Math.floor(t * 4) % 2 === 0;
  return (
    <>
      <Cam z={tween(t, [0, 2.2], [1.02, 1.1])}>
        <G x={CX} y={1000} s={1.1}><BedD /></G>
        <G x={CX - 230} y={930} s={0.8}><Head eyes={t > tr ? "open" : "closed"} brows="worried" mouth={t > tr ? "wavy" : "flat"} /></G>
        {t < tr && <Zz t={t} x={CX - 120} y={780} size={70} />}
        <G x={CX} y={560} s={1.8}>
          <Battery level={t > tr ? 0.3 : blink ? 0.3 : 0.9} charging={t < tr} />
        </G>
        {t > tr && <Label x={CX} y={790} text="toujours vide" size={70} color={ACCENT} o={draw(t, tr, 0.15)} />}
      </Cam>
      <Screen>
        <Dim o={0.14} />
        <KTitle text="8 h de sommeil…" t={t} at={0.05} until={tr} y={300} size={110} />
        <KTitle text="…0 % de batterie" t={t} at={tr} y={300} size={110} highlight="0 %" />
      </Screen>
      <Sfx at={0.05} file="yawn.wav" volume={0.35} />
      <Sfx at={tr} file="drain.wav" volume={0.45} />
    </>
  );
};

// 5 — Hard to think, focus, decide: fog + crossroads
const S5 = () => {
  const t = useT();
  const td = wt(4, "decider") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.02, 1.12])}>
        <G x={CX} y={820} s={1.6}>
          <Head eyes="open" brows="worried" mouth="wavy" look={[Math.sin(t * 6) * 12, 0]} />
        </G>
        <G x={CX + 20} y={540} s={1.15 * draw(t, 0.1, 0.4)} r={Math.sin(t * 2) * 4}>
          <Ink d={CLOUD} width={7} fill={PAPER} />
          <G s={0.35} r={t * 90}><Tangle p={draw(t, 0.3, 0.8)} /></G>
        </G>
        <g opacity={draw(t, td, 0.15)}>
          <Ink d="M540 1180 V1000 M540 1000 L330 940 L330 880 M540 1000 L750 940 L750 880" width={8} />
          <Ink d="M200 840 h170 l30 40 l-30 40 h-170 z M880 840 h-170 l-30 40 l30 40 h170 z" width={7} fill={PAPER} />
          <Label x={280} y={900} text="A ?" size={60} />
          <Label x={800} y={900} text="B ?" size={60} />
        </g>
      </Cam>
      <Screen>
        <Dim o={0.14} />
        <KTitle text="le brouillard" t={t} at={0.05} y={260} size={110} />
      </Screen>
      <Sfx at={0.1} file="drone.wav" volume={0.25} />
      <Sfx at={td} file="glitch.wav" volume={0.25} />
    </>
  );
};

// 6 — The little voice: "it's all your fault"
const S6 = () => {
  const t = useT();
  const tf = wt(5, "faute") - 0.1;
  const shrink = tween(t, [tf - 0.2, tf + 0.5], [1, 0.72]);
  const fingers = [usePop(tf, 9), usePop(tf + 0.12, 9), usePop(tf + 0.24, 9)];
  const fpos = [[260, 700, 20], [840, 880, 160], [280, 1090, -20]];
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1.06, 1.14])} shake={t > tf ? 3 : 0}>
        <G x={CX} y={860} s={2 * shrink}>
          <Head eyes="open" brows="worried" mouth="wavy" sweat={t > tf ? 1 : 0} look={[-8, -4]} />
        </G>
        <G x={740} y={540} s={draw(t, 0.2, 0.25)}>
          <Ink d="M-160 -70 h320 q24 0 24 24 v92 q0 24 -24 24 h-200 l-60 50 v-50 h-60 q-24 0 -24 -24 v-92 q0 -24 24 -24 z" width={7} fill="#3a3a3a" />
          <text x={0} y={18} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={64} fill={PAPER}>c'est ta faute</text>
        </G>
        {fpos.map(([x, y, r], i) => (
          <G key={i} x={x} y={y} s={fingers[i] * 1.6} r={r}>
            {t >= tf + i * 0.12 && <Ink d="M-90 -14 h110 q14 0 14 14 q0 14 -14 14 h-40 v20 q0 14 -14 14 h-56 z" width={6} fill={PAPER} />}
          </G>
        ))}
      </Cam>
      <Screen>
        <Dim o={0.16} />
        <KTitle text="la petite voix" t={t} at={0.05} y={300} size={115} />
      </Screen>
      <Sfx at={0.2} file="whisper.wav" volume={0.5} />
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={tf + i * 0.12} file="pop.wav" volume={0.3} />
      ))}
      <Sfx at={tf} file="pulse.wav" volume={0.4} />
    </>
  );
};

// 7 — The trap: it doesn't always show (smiling mask)
const S7 = () => {
  const t = useT();
  const tp = wt(6, "piege") - 0.1;
  const tm = wt(6, "exterieur") - 0.1;
  const up = tween(t, [tm, tm + 0.35], [0, 1]);
  const peek = t > tm + 1.2 ? tween(t, [tm + 1.2, tm + 1.5], [0, 1]) : 0;
  return (
    <>
      <Cam z={tween(t, [0, 3.2], [1, 1.1]) * (t > tp ? 1 + 0.05 * Math.exp(-(t - tp) * 8) : 1)}>
        <G x={CX} y={860} s={2.2}>
          <Head eyes="open" brows="worried" mouth="wavy" />
        </G>
        <G x={CX + 160 * peek} y={860 + (1 - up) * 500} s={2.2} r={peek * 12} o={up}>
          <Mask />
        </G>
      </Cam>
      <Screen>
        <Dim o={0.1} />
        <KTitle text="LE PIÈGE" t={t} at={tp} until={tm + 0.9} y={320} size={150} color={ACCENT} />
        <KTitle text={"ça ne se voit\npas toujours"} t={t} at={tm + 0.9} y={300} size={105} highlight="pas" />
        <Flash t={t} at={tp} strength={0.3} />
      </Screen>
      <Sfx at={Math.max(0, tp - 0.8)} file="riser.wav" volume={0.28} />
      <Sfx at={tp} file="subboom.wav" volume={0.55} />
      <Sfx at={tm} file="whip.wav" volume={0.45} />
      <Sfx at={tm + 1.2} file="swish.wav" volume={0.4} />
    </>
  );
};

// 8 — Smile all day, collapse at night
const S8 = () => {
  const t = useT();
  const cut = wt(7, "effondrer") - 0.25;
  const drop = usePop(cut + 0.25, 7);
  if (t < cut) {
    return (
      <>
        <Cam z={punch(t, 0.03)}>
          <G x={850} y={470} s={1.2} r={t * 30}>
            <Ink d={`${circle(0, 0, 30)} M0 -48 v-16 M0 48 v16 M-48 0 h-16 M48 0 h16 M-34 -34 l-11 -11 M34 34 l11 11 M34 -34 l11 -11 M-34 34 l-11 11`} width={7} />
          </G>
          <G x={330} y={800} s={1.3}>
            <Head eyes="open" brows="worried" mouth="wavy" />
            <G s={1} x={8 * Math.sin(t * 3)}><Mask stick={false} /></G>
          </G>
          <G x={760} y={930} s={1}><Laptop /></G>
        </Cam>
        <Screen>
          <KTitle text="le jour" t={t} at={0.05} y={300} size={130} />
        </Screen>
        <Sfx at={0.2} file="type.wav" volume={0.4} />
        <Sfx at={0.45} file="type.wav" volume={0.4} />
      </>
    );
  }
  const lt = t - cut;
  return (
    <ShotIn kind="whipL" at={cut}>
      <Cam z={1 + lt * 0.04} shake={lt > 0.25 && lt < 0.5 ? 10 : 0}>
        <G x={850} y={430} s={1}>
          <Ink d="M-40 -60 a60 60 0 1 0 40 100 a48 48 0 1 1 -40 -100 z" width={7} fill={PAPER} />
        </G>
        <G x={CX} y={1000} s={1.1}><BedD /></G>
        <G x={CX - 230} y={tween(drop, [0, 1], [640, 930])} s={0.8} r={drop * -20}>
          <Head eyes="closed" brows="worried" mouth="wavy" />
        </G>
        <G x={820} y={1160} s={0.55} r={70 * drop}><Mask stick={false} /></G>
      </Cam>
      <Screen>
        <Dim o={0.22} />
        <KTitle text="le soir" t={lt} at={0.05} y={300} size={130} highlight="soir" />
      </Screen>
      <Sfx at={cut + 0.25} file="thump.wav" volume={0.6} />
      <Sfx at={cut + 0.3} file="brick.wav" volume={0.4} />
    </ShotIn>
  );
};

// 9 — Nearly 1 person in 5 over a lifetime
const S9 = () => {
  const t = useT();
  const tc = wt(8, "cinq") - 0.05;
  const hi = usePop(tc, 7);
  const pops = [0, 1, 2, 3, 4].map((i) => usePop(0.1 + i * 0.12, 9));
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.06]) * (t > tc ? 1 + 0.05 * Math.exp(-(t - tc) * 8) : 1)}>
        {[0, 1, 2, 3, 4].map((i) => {
          const special = i === 2 && t >= tc;
          return (
            <G key={i} x={150 + i * 195} y={820 - (special ? 40 * hi : 0)} s={0.62 * pops[i] * (special ? 1 + 0.25 * hi : 1)}>
              <Head eyes="open" brows={special ? "worried" : "relaxed"} mouth={special ? "wavy" : "smile"} />
              <Body />
              {special && (
                <G y={-200} s={0.8}>
                  <Ink d={CLOUD} width={8} fill="#3a3a3a" />
                </G>
              )}
            </G>
          );
        })}
        <Burst x={150 + 2 * 195} y={700} t={t} at={tc} r={160} color={ACCENT} seed="d9" />
      </Cam>
      <Screen>
        <KTitle text="1 sur 5" t={t} at={tc} y={330} size={160} highlight="1 sur 5" />
      </Screen>
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={0.1 + i * 0.12} file="pop2.wav" volume={0.3} />
      ))}
      <Sfx at={tc} file="ding2.wav" volume={0.45} />
    </>
  );
};

// 10 — Not a lack of willpower: "pull yourself together!" crossed out
const S10 = () => {
  const t = useT();
  const tv = wt(9, "volonte") + 0.1;
  const cut = wt(9, "on", 2) - 0.05;
  if (t < cut) {
    return (
      <>
        <Cam z={punch(t, 0.03) * (t > tv ? 1 + 0.06 * Math.exp(-(t - tv) * 8) : 1)} shake={t > tv && t < tv + 0.3 ? 14 : 0}>
          <G x={CX} y={880} s={2.1}>
            <Head eyes="open" brows="worried" mouth="flat" />
          </G>
        </Cam>
        <Screen>
          <KTitle text={"« manque\nde volonté »"} t={t} at={0.05} y={330} size={115} />
          <Ink d="M130 220 L950 450 M130 450 L950 220" p={draw(t, tv, 0.18)} color={ACCENT} width={22} />
          <Burst x={540} y={335} t={t} at={tv + 0.1} r={300} color={ACCENT} n={12} seed="d10" />
          <Flash t={t} at={tv} strength={0.3} />
        </Screen>
        <Sfx at={tv} file="stamp.wav" volume={0.6} />
        <Sfx at={tv} file="subboom.wav" volume={0.45} />
      </>
    );
  }
  const lt = t - cut;
  const shake = Math.sin(lt * 40) * 18 * (lt < 1.2 ? 1 : 0);
  const tx = wt(9, "secouant") - cut + 0.2;
  return (
    <ShotIn kind="whipR" at={cut}>
      <Cam z={1.03}>
        <G x={CX + shake} y={860} s={1.8} r={shake * 0.3}>
          <Head eyes="wide" brows="worried" mouth="o" />
        </G>
        {lt < 1.2 && (
          <G x={CX} y={860} s={1.8}>
            <Ink d="M-130 -60 q-30 60 0 120 M-160 -90 q-45 90 0 180 M130 -60 q30 60 0 120 M160 -90 q45 90 0 180" width={7} />
          </G>
        )}
        <Label x={CX} y={560} text="« Secoue-toi ! »" size={90} o={draw(lt, 0.05, 0.15)} />
        <G x={CX} y={860}>
          <Ink d="M-300 -300 L300 300 M300 -300 L-300 300" p={draw(lt, tx, 0.2)} color={ACCENT} width={24} />
        </G>
      </Cam>
      <Screen>
        <KTitle text="ça ne marche pas" t={lt} at={tx} y={320} size={115} color={ACCENT} />
      </Screen>
      <Sfx at={cut + 0.05} file="glitch.wav" volume={0.3} />
      <Sfx at={cut + tx} file="stamp.wav" volume={0.55} />
    </ShotIn>
  );
};

// 11 — It can be treated: talk, psychotherapy, sometimes medication (lights come back)
const S11 = () => {
  const t = useT();
  const rows = [
    { y: 640, at: wt(10, "parler"), I: People, label: "en parler" },
    { y: 860, at: wt(10, "psychotherapie"), I: Talk, label: "psychothérapie" },
    { y: 1080, at: wt(10, "traitement"), I: Capsule, label: "parfois un traitement" },
  ];
  const pops = rows.map((r) => usePop(r.at - 0.1, 9));
  return (
    <>
      <Cam z={punch(t, 0.02) * tween(t, [0, 3.6], [1, 1.05])}>
        {rows.map((r, i) => (
          <g key={r.y} opacity={draw(t, r.at - 0.1, 0.1)} transform={`translate(${(1 - pops[i]) * -80} 0)`}>
            <Ink d={`M100 ${r.y - 50} h100 v100 h-100 z`} width={8} fill={PAPER} />
            <Ink d={`M118 ${r.y} l30 30 l60 -80`} p={draw(t, r.at + 0.1, 0.18)} color={ACCENT} width={12} />
            <G x={320} y={r.y} s={0.6 * pops[i]}><r.I /></G>
            <Label x={430} y={r.y + 25} text={r.label} size={r.label.length > 16 ? 64 : 76} anchor="start" />
          </g>
        ))}
        {rows.map((r, i) => (
          <Burst key={i} x={150} y={r.y} t={t} at={r.at + 0.2} r={110} n={8} color={ACCENT} stars seed={`d11${i}`} />
        ))}
      </Cam>
      <Screen>
        <Dim o={lerp(t, [0, 2.5], [0.14, 0])} />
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

// 12 — Loop back + end card (the light comes back on)
const S12 = () => {
  const t = useT();
  const voEnd = VO.duration - S[11].start;
  const tq = wt(11, "tristesse") - 0.1;
  const q = usePop(tq, 7);
  const end = t >= voEnd + 0.1;
  const box = usePop(voEnd + 0.4, 9);
  return (
    <>
      {!end && (
        <>
          <Cam z={tween(t, [0, voEnd], [1.12, 1])}>
            <G x={CX} y={820} s={2.6}>
              <Head eyes="open" brows="worried" mouth="wavy" look={[0, 6]} />
              <Tear k={(t * 0.9) % 1} />
            </G>
            {q > 0 && (
              <G x={CX + 330} y={520} s={q} r={14 + Math.sin(t * 9) * 6}>
                <Mark text="?" size={300} />
              </G>
            )}
            <Burst x={CX + 330} y={520} t={t} at={tq} r={180} color={ACCENT} n={10} seed="d12" />
          </Cam>
          <Screen>
            <KTitle text="Et toi ?" t={t} at={0.05} y={330} size={140} highlight="toi" />
          </Screen>
        </>
      )}
      {end && (
        <ShotIn kind="punch" at={voEnd + 0.1}>
          <Cam>
            <G x={CX - 170} y={680} s={1.3}>
              <Head eyes="open" brows="relaxed" mouth="smile" />
            </G>
            <G x={CX + 190} y={650} s={1.2}>
              <BulbOn on={t > voEnd + 0.3 ? 1 : 0} />
            </G>
            <G x={CX} y={1090} s={box}>
              <rect x={-380} y={-90} width={760} height={180} rx={30} fill={PAPER} stroke={ACCENT} strokeWidth={10} />
              <text y={30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={90} fill={ACCENT}>3114</text>
              <text y={75} textAnchor="middle" fontFamily="sans-serif" fontSize={30} fill={INK}>24h/24 · gratuit</text>
            </G>
          </Cam>
          <Screen>
            <KTitle text={"Parles-en\nà quelqu'un."} t={t} at={voEnd + 0.1} y={330} size={115} highlight="quelqu'un" rotate={0} />
            <KTitle text="Info, pas un diagnostic." t={t} at={voEnd + 0.6} y={1400} size={56} rotate={0} color={GREY} />
          </Screen>
        </ShotIn>
      )}
      <Sfx at={tq} file="pop2.wav" volume={0.5} />
      <Sfx at={voEnd + 0.3} file="click.wav" volume={0.5} />
      <Sfx at={voEnd + 0.35} file="chime.wav" volume={0.45} />
    </>
  );
};

const chunks = makeChunks(S);
const KEYWORDS = ["triste", "eteint", "envie", "fatigue", "decider", "faute", "piege", "effondrer", "cinq", "volonte", "soigne", "tristesse"];
const CaptionLayer = () => <Captions chunks={chunks} t={useT()} keywords={KEYWORDS} />;

const SHOTS: { C: React.FC; e: Entry }[] = [
  { C: S1, e: "punch" }, { C: S2, e: "whipL" }, { C: S3, e: "zoom" }, { C: S4, e: "drop" }, { C: S5, e: "whipR" }, { C: S6, e: "zoom" },
  { C: S7, e: "punch" }, { C: S8, e: "whipR" }, { C: S9, e: "drop" }, { C: S10, e: "punch" }, { C: S11, e: "whipL" }, { C: S12, e: "zoom" },
];
export const DEPRESSION_SECONDS = VO.duration + TAIL;
export const MUSIC_DEPRESSION = "musique-short-bipolaire.mp3"; // provisoire : à remplacer

export const ShortDepression = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <BoilDefs />
      <Paper />
      <Audio src={staticFile(MUSIC_DEPRESSION)} volume={0.1} loop />
      <Audio src={staticFile("vo-depression.mp3")} volume={1} />
      {SHOTS.map(({ C, e }, i) => {
        const from = Math.round(shotStart(i) * fps);
        const to = Math.round((i < SHOTS.length - 1 ? shotStart(i + 1) : DEPRESSION_SECONDS) * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Plan ${i + 1}`}>
            <Drawn>
              <ShotIn kind={e} sfx={i > 0}>
                <C />
              </ShotIn>
            </Drawn>
          </Sequence>
        );
      })}
      <Drawn boil={false}>
        <CaptionLayer />
      </Drawn>
    </AbsoluteFill>
  );
};
