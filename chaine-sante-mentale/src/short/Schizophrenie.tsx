// Short « La schizophrénie, ce n'est PAS une double personnalité » — vertical 1080×1920, voix off (shorts/schizophrenie.md).
// Chaque plan commence sur une phrase de la voix off ; les coupes internes tombent sur des mots (wt()).
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ACCENT, Cam, circle, draw, Flash, GREY, HAND, Impact, Ink, INK, lerp, LIGHT, Paper, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, Body, G, Head, HEART, Tangle } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, SunIcon, Talk, VTitle } from "./vkit";
import VO from "../data/schizophrenie.vo.json";

const CX = 540;
const TAIL = 2.2; // carton final après la dernière phrase
const S = VO.sentences;
const shotStart = (i: number) => (i === 0 ? 0 : S[i].start);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");
/** Local time (in shot `si`) at which the nth word containing `w` starts. */
const wt = (si: number, w: string, nth = 0) => {
  const hits = S[si].words.filter((x) => norm(x.word).includes(norm(w)));
  return (hits[nth] ?? hits[hits.length - 1]).start - shotStart(si);
};

// ---------- Small icons (centred on 0,0) ----------
const Tree = () => <Ink d={`M0 70 V0 ${circle(0, -40, 46)}`} width={7} fill={PAPER} />;
const Cup = () => <Ink d="M-40 -40 h80 l-10 90 h-60 z M40 -20 q34 0 30 26 q-4 24 -36 24" width={7} fill={PAPER} />;
const EyeIcon = ({ look = [0, 0] as [number, number] }) => (
  <g>
    <Ink d="M-64 0 q64 -54 128 0 q-64 54 -128 0 z" width={7} fill="#FFFFFF" />
    <circle cx={look[0]} cy={look[1]} r={18} fill={INK} />
  </g>
);
const Whisper = () => (
  <g>
    <Ink d="M-70 -44 h140 q16 0 16 16 v52 q0 16 -16 16 h-90 l-30 24 v-24 h-20 q-16 0 -16 -16 v-52 q0 -16 16 -16 z" width={6} fill={PAPER} />
    <Ink d="M-44 -2 q10 -14 20 0 t20 0 t20 0 t20 0" width={5} color={GREY} />
  </g>
);
const Waves = ({ p }: { p: number }) => (
  <Ink d="M150 -60 q40 60 0 120 M190 -100 q70 100 0 200 M-150 -60 q-40 60 0 120 M-190 -100 q-70 100 0 200" p={p} width={8} />
);
const Book = () => <Ink d="M0 -20 q-140 -50 -280 0 v220 q140 -50 280 0 q140 -50 280 0 v-220 q-140 -50 -280 0 z M0 -20 v220" width={8} fill={PAPER} />;
const Laptop = () => <Ink d="M-170 -110 h340 v220 h-340 z M-220 110 h440 l-30 40 h-380 z M-120 -50 h160 M-120 0 h220 M-120 50 h120" width={7} fill={PAPER} />;
const GradCap = () => <Ink d="M-150 0 l150 -60 l150 60 l-150 60 z M-90 24 v60 q90 40 180 0 v-60 M150 0 v80" width={7} fill={PAPER} />;
const People = () => (
  <g>
    <G x={-60}><Ink d={`${circle(0, -30, 34)} M-50 60 q0 -50 50 -50 q50 0 50 50`} width={6} fill={PAPER} /></G>
    <G x={60}><Ink d={`${circle(0, -30, 34)} M-50 60 q0 -50 50 -50 q50 0 50 50`} width={6} fill={PAPER} /></G>
  </g>
);
const Mark = ({ text, size = 200, color = ACCENT }: { text: string; size?: number; color?: string }) => (
  <text textAnchor="middle" y={size * 0.35} fontFamily={HAND} fontWeight={700} fontSize={size} fill={color} stroke={PAPER} strokeWidth={size * 0.12} paintOrder="stroke">
    {text}
  </text>
);

/** Plume's head split down the middle: calm half on the left, panicked half on the right. */
const SplitHead = ({ split, crack, id }: { split: number; crack: number; id: string }) => (
  <g>
    <defs>
      <clipPath id={`${id}L`}><rect x={-130} y={-130} width={130} height={260} /></clipPath>
      <clipPath id={`${id}R`}><rect x={0} y={-130} width={130} height={260} /></clipPath>
    </defs>
    <g transform={`translate(${-split} 0) rotate(${-split * 0.12})`}>
      <g clipPath={`url(#${id}L)`}><Head eyes="open" brows="relaxed" mouth="smile" /></g>
    </g>
    <g transform={`translate(${split} ${split * 0.1}) rotate(${split * 0.12})`}>
      <g clipPath={`url(#${id}R)`}><Head eyes="wide" brows="worried" mouth="wavy" /></g>
    </g>
    {split < 2 && <Ink d="M0 -100 l-14 30 l18 26 l-16 30 l16 28 l-12 30 l8 56" p={crack} color={ACCENT} width={6} />}
  </g>
);

// 1 — Hook: the two-personality cliché, stamped FALSE
const S1 = () => {
  const t = useT();
  const tSplit = wt(0, "deux") - 0.1;
  const tStamp = wt(0, "personnalites") + 0.35;
  const split = tween(t, [tSplit, tSplit + 0.35], [0, 70]);
  const stamp = usePop(tStamp, 8);
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.08]) * punch(t, 0.03)} shake={t > tStamp && t < tStamp + 0.4 ? 18 : 0}>
        <G x={CX} y={820} s={2.9}>
          <SplitHead split={split} crack={draw(t, 0.9, 0.4)} id="s1" />
        </G>
        {t >= tStamp && (
          <G x={CX} y={840} s={tween(stamp, [0, 1], [2.2, 1])} r={-12} o={Math.min(1, stamp * 3)}>
            <rect x={-300} y={-120} width={600} height={240} rx={24} fill={PAPER} fillOpacity={0.6} stroke={ACCENT} strokeWidth={18} />
            <Mark text="FAUX" size={210} />
          </G>
        )}
      </Cam>
      <Screen>
        <VTitle text={"DOUBLE\nPERSONNALITÉ ?"} t={t} at={0} y={330} size={118} highlight="DOUBLE" />
        <Flash t={t} at={tStamp} strength={0.5} />
      </Screen>
      <Sfx at={tSplit} file="whoosh.wav" volume={0.45} />
      <Sfx at={tStamp} file="boom.wav" volume={0.55} />
      <Sfx at={tStamp} file="thump.wav" volume={0.6} />
    </>
  );
};

// 2 — A brain that struggles to sort what's real
const S2 = () => {
  const t = useT();
  const items: { I: React.FC; to: number; at: number }[] = [
    { I: Tree, to: 790, at: 0.25 },
    { I: Whisper, to: 290, at: 0.7 },
    { I: Cup, to: 790, at: 1.15 },
    { I: EyeIcon as React.FC, to: 290, at: 1.6 },
  ];
  const q = usePop(wt(1, "reel"), 7);
  return (
    <>
      <Cam z={1.02 * punch(t, 0.02)}>
        <G x={CX} y={640} s={1.7}>
          <Head eyes="wide" brows="worried" look={[Math.sin(t * 9) * 6, 4]} />
        </G>
        {[290, 790].map((x, i) => (
          <g key={x}>
            <Ink d={`M${x - 190} 1000 l20 200 h340 l20 -200`} p={draw(t, 0, 0.3)} width={9} fill={PAPER} />
            <Label x={x} y={1120} text={i === 0 ? "RÉEL" : "PAS RÉEL"} size={64} o={draw(t, 0.15, 0.2)} />
          </g>
        ))}
        {items.map(({ I, to, at }, i) => {
          const k = Math.min(1, Math.max(0, (t - at) / 0.7));
          if (t < at) return null;
          const x = CX + (to - CX) * k + Math.sin(k * 12 + i) * 60 * (1 - k);
          const y = 820 + (975 - 820) * k * k;
          return (
            <G key={i} x={x} y={y} s={0.75} r={k * (i % 2 ? 200 : -200)} o={k < 1 ? 1 : 0.9}>
              <I />
            </G>
          );
        })}
        {q > 0 && (
          <G x={CX + 260} y={520} s={q} r={12}>
            <Mark text="?" size={240} />
          </G>
        )}
      </Cam>
      <Screen>
        <VTitle text="trier le réel" t={t} at={0.1} y={300} size={110} highlight="réel" />
      </Screen>
      {items.map((it) => (
        <Sfx key={it.at} at={it.at + 0.65} file="pop.wav" volume={0.3} />
      ))}
    </>
  );
};

// 3 — Hearing voices nobody else hears
const S3 = () => {
  const t = useT();
  const cut = wt(2, "personne") - 0.05;
  const lt = t - cut;
  const bubbles = [
    { x: 180, y: 520, at: 0.5 }, { x: 880, y: 600, at: 0.8 }, { x: 160, y: 1060, at: 1.1 }, { x: 900, y: 1080, at: 1.35 },
  ];
  const pops = [usePop(0.5, 9), usePop(0.8, 9), usePop(1.1, 9), usePop(1.35, 9)];
  if (t < cut) {
    return (
      <>
        <Cam z={tween(t, [0, cut], [1.05, 1.18])}>
          <G x={CX} y={820} s={2.3}>
            <Head eyes="wide" brows="worried" look={[Math.floor(t * 3) % 2 ? 8 : -8, 0]} />
            <Waves p={draw(t, wt(2, "voix") - 0.2, 0.3)} />
          </G>
          {bubbles.map((b, i) => (
            <G key={i} x={b.x} y={b.y + Math.sin(t * 4 + i) * 10} s={pops[i] * 1.1}>
              {t >= b.at && <Whisper />}
            </G>
          ))}
        </Cam>
        <Screen>
          <VTitle text="des voix" t={t} at={wt(2, "voix") - 0.1} y={300} size={120} highlight="voix" />
        </Screen>
        <Sfx at={wt(2, "voix") - 0.2} file="drone.wav" volume={0.25} />
      </>
    );
  }
  return (
    <>
      <Cam z={1 + 0.02 * lt}>
        <G x={330} y={640} s={1}>
          <Head eyes="wide" brows="worried" look={[-6, 0]} />
          <Body />
          <Waves p={1} />
        </G>
        <G x={790} y={640} s={1}>
          <Head eyes="open" mouth="flat" look={[-10, 0]} />
          <Body />
        </G>
        <G x={790} y={470} s={draw(lt, 0.1, 0.2)}>
          <Mark text="?" size={150} color={INK} />
        </G>
      </Cam>
      <Screen>
        <VTitle text={"les autres\nn'entendent rien"} t={lt} at={0.15} y={300} size={100} highlight="rien" />
      </Screen>
      <Sfx at={cut} file="whoosh.wav" volume={0.35} />
    </>
  );
};

// 4 — Certain of false things, like being watched
const S4 = () => {
  const t = useT();
  const tw = wt(3, "surveille") - 0.1;
  const eyes = new Array(8).fill(0).map((_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2 + 0.3;
    return { x: CX + Math.cos(a) * 400, y: 790 + Math.sin(a) * 370, a, at: tw + i * 0.07 };
  });
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.08, 1]) * punch(t, 0.02)} shake={t > tw ? 6 : 0}>
        <G x={CX} y={790} s={2.1}>
          <Head eyes="wide" brows="worried" mouth="o" sweat={draw(t, 0.4, 0.3)} look={[Math.floor(t * 3) % 2 ? 10 : -10, 0]} />
        </G>
        {eyes.map((e, i) => {
          const s = usePop(e.at, 9);
          return t >= e.at ? (
            <G key={i} x={e.x} y={e.y} s={s * 1.15}>
              <EyeIcon look={[-Math.cos(e.a) * 26, -Math.sin(e.a) * 14]} />
            </G>
          ) : null;
        })}
      </Cam>
      <Screen>
        <VTitle text="sûr à 100 %" t={t} at={wt(3, "sur") - 0.05} until={tw - 0.05} y={300} size={120} color={ACCENT} />
        <VTitle text="surveillé ?" t={t} at={tw} y={300} size={120} highlight="surveillé" />
      </Screen>
      {eyes.slice(0, 4).map((e) => (
        <Sfx key={e.at} at={e.at} file="pop.wav" volume={0.3} />
      ))}
      <Sfx at={tw} file="heartbeat.wav" volume={0.35} />
    </>
  );
};

// 5 — The hidden part: iceberg dive
const S5 = () => {
  const t = useT();
  const dive = wt(4, "partie") - 0.15;
  const k = tween(t, [dive, dive + 0.6], [0, 1]);
  const q = usePop(dive + 0.5, 7);
  return (
    <>
      <Cam z={lerp(k, [0, 1], [1.9, 1])} cy={lerp(k, [0, 1], [640, 960])}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Ink key={i} d={`M60 ${860 + i * 90} q60 -16 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0`} width={4} color={GREY} p={1} opacity={0.5} />
        ))}
        <Ink d="M0 820 H1080" width={8} />
        <Ink d="M380 820 L470 640 L520 690 L580 560 L700 820" width={9} fill={PAPER} />
        <Ink d="M380 820 L180 1000 L150 1250 L330 1460 L640 1520 L900 1380 L960 1100 L700 820" p={draw(t, dive, 0.5)} width={9} />
        <Label x={560} y={400} text="voix" size={70} />
        <Label x={560} y={490} text="idées fausses" size={70} />
        {q > 0 && (
          <G x={560} y={1060} s={q}>
            <Mark text="?" size={340} />
          </G>
        )}
      </Cam>
      <Screen>
        <VTitle text={"LA PARTIE\nCACHÉE"} t={t} at={dive + 0.5} y={300} size={125} color={ACCENT} />
        <Flash t={t} at={dive + 0.5} strength={0.35} />
      </Screen>
      <Sfx at={dive} file="whoosh.wav" volume={0.5} />
      <Sfx at={dive + 0.5} file="boom.wav" volume={0.45} />
    </>
  );
};

// 6 — No energy, no desire, cutting oneself off (three cuts)
const S6 = () => {
  const t = useT();
  const c1 = wt(5, "plus", 1) - 0.05;
  const c2 = wt(5, "et") - 0.05;
  if (t < c1) {
    return (
      <>
        <Cam z={punch(t, 0.03)}>
          <G x={CX} y={860} s={2.4}>
            <Battery level={tween(t, [0.2, c1 - 0.1], [4, 0.25])} />
          </G>
        </Cam>
        <Screen>
          <VTitle text="0 énergie" t={t} at={0.05} y={330} size={130} highlight="0" />
        </Screen>
        <Sfx at={0.2} file="drain.wav" volume={0.45} />
      </>
    );
  }
  if (t < c2) {
    const lt = t - c1;
    const deflate = tween(lt, [0.1, 1], [1, 0.55]);
    return (
      <>
        <Cam z={1.04}>
          <G x={CX} y={780} s={2.6 * deflate}>
            <Ink d={HEART} width={7} color={lt > 0.6 ? GREY : ACCENT} fill={PAPER} />
          </G>
          <G x={CX} y={1110} s={0.7}>
            <Head eyes="closed" mouth="flat" />
          </G>
        </Cam>
        <Screen>
          <VTitle text="0 envie" t={lt} at={0.02} y={330} size={130} highlight="0" />
        </Screen>
        <Sfx at={c1 + 0.1} file="puff.wav" volume={0.45} />
      </>
    );
  }
  const lt = t - c2;
  return (
    <>
      <Cam z={1 + lt * 0.03}>
        {[150, 300, 450].map((x, i) => (
          <G key={x} x={x - 20} y={720 + (i % 2) * 20} s={0.65}>
            <Head eyes="open" mouth="smile" />
            <Body />
          </G>
        ))}
        <G x={860} y={740} s={0.8}>
          <Head eyes="closed" brows="worried" mouth="flat" />
          <Body sit={false} />
        </G>
        <Ink d={`M640 520 V1200 M600 520 H680 V1200 H600 Z M600 600 H680 M600 680 H680 M600 760 H680 M600 840 H680 M600 920 H680 M600 1000 H680 M600 1080 H680`} p={draw(lt, 0.05, 0.45)} width={7} fill={PAPER} />
      </Cam>
      <Screen>
        <VTitle text="seul·e" t={lt} at={0.3} y={330} size={130} />
      </Screen>
      <Sfx at={c2 + 0.05} file="scribble.wav" volume={0.45} />
    </>
  );
};

// 7 — Trouble concentrating and remembering: letters fly away
const S7 = () => {
  const t = useT();
  const letters = "concentrer".split("");
  return (
    <>
      <Cam z={tween(t, [0, 2.4], [1.02, 1.1])}>
        <G x={CX} y={560} s={1.3}>
          <Head eyes="open" brows="worried" look={[0, -10]} />
        </G>
        <G x={830} y={420} s={0.32}>
          <Tangle p={draw(t, 0.1, 0.8)} />
        </G>
        <G x={CX} y={1010}>
          <Book />
        </G>
        {letters.map((ch, i) => {
          const at = 0.2 + i * 0.12;
          const k = Math.max(0, Math.min(1, (t - at) / 1.5));
          const sx = CX - 220 + (i % 5) * 110 + (i >= 5 ? 0 : 0);
          const sy = 1020 + (i >= 5 ? 80 : 10);
          const dx = (i % 2 ? 1 : -1) * (120 + i * 30);
          return (
            <text key={i} x={sx + dx * k} y={sy - 520 * k + 200 * k * k} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={104}
              fill={i % 4 === 1 ? ACCENT : INK} opacity={1 - k * k} transform={`rotate(${k * (i % 2 ? 40 : -40)} ${sx + dx * k} ${sy - 520 * k})`}>
              {ch}
            </text>
          );
        })}
      </Cam>
      <Screen>
        <VTitle text="tout s'échappe" t={t} at={0.15} y={300} size={110} />
      </Screen>
      <Sfx at={0.2} file="page.wav" volume={0.4} />
      <Sfx at={0.6} file="whoosh.wav" volume={0.3} />
    </>
  );
};

// 8 — 1 in 100, often 15–25 years old
const S8 = () => {
  const t = useT();
  const tc = wt(7, "cent") - 0.05;
  const cut = wt(7, "quinze") - 0.1;
  const hi = usePop(tc, 7);
  if (t < cut) {
    return (
      <>
        <Cam z={tween(t, [0, cut], [1, 1.06])}>
          {new Array(100).fill(0).map((_, i) => {
            const r = Math.floor(i / 10);
            const c = i % 10;
            const x = 216 + c * 72;
            const y = 500 + r * 72;
            const special = i === 67;
            const s = draw(t, 0.05 + i * 0.006, 0.15);
            return special && t >= tc ? (
              <G key={i} x={x} y={y} s={1 + hi * 0.9}>
                <circle r={24} fill={ACCENT} stroke={INK} strokeWidth={5} />
              </G>
            ) : (
              <circle key={i} cx={x} cy={y} r={22 * s} fill={PAPER} stroke={INK} strokeWidth={5} />
            );
          })}
        </Cam>
        <Screen>
          <VTitle text="1 sur 100" t={t} at={tc} y={330} size={150} highlight="1 sur 100" />
        </Screen>
        <Sfx at={0.05} file="scribble.wav" volume={0.35} />
        <Sfx at={tc} file="ding.wav" volume={0.5} />
      </>
    );
  }
  const lt = t - cut;
  const x0 = 140, x1 = 940, yy = 940;
  const X = (age: number) => x0 + ((x1 - x0) * age) / 80;
  return (
    <>
      <Cam z={1 + lt * 0.03}>
        <Ink d={`M${x0} ${yy} H${x1}`} width={8} p={draw(lt, 0, 0.25)} />
        {[0, 20, 40, 60, 80].map((a) => (
          <g key={a} opacity={draw(lt, 0.1, 0.2)}>
            <line x1={X(a)} y1={yy - 20} x2={X(a)} y2={yy + 20} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <Label x={X(a)} y={yy + 100} text={`${a}`} size={64} />
          </g>
        ))}
        <rect x={X(15)} y={yy - 34} width={(X(25) - X(15)) * draw(lt, 0.3, 0.3)} height={68} rx={12} fill={ACCENT} />
        <Label x={X(28)} y={yy - 110} text="15–25 ans" size={130} color={ACCENT} o={draw(lt, 0.45, 0.2)} />
        <Label x={X(66)} y={yy + 170} text="âge →" size={50} color={GREY} o={draw(lt, 0.2, 0.2)} />
      </Cam>
      <Screen>
        <VTitle text="souvent jeune" t={lt} at={0.05} y={330} size={120} />
      </Screen>
      <Sfx at={cut + 0.3} file="pop.wav" volume={0.4} />
    </>
  );
};

// 9 — Not dangerous: more often victims than aggressors
const S9 = () => {
  const t = useT();
  const tx = wt(8, "dangereux") + 0.25;
  const cut = wt(8, "ces") - 0.05;
  if (t < cut) {
    return (
      <>
        <Cam z={punch(t, 0.03)} shake={t > tx && t < tx + 0.3 ? 12 : 0}>
          <G x={CX} y={900} s={2.3}>
            <Head eyes="open" brows="worried" mouth="flat" />
          </G>
        </Cam>
        <Screen>
          <VTitle text="DANGEREUX ?" t={t} at={0.05} y={340} size={130} />
          <Ink d={`M150 250 L930 420 M150 420 L930 250`} p={draw(t, tx, 0.2)} color={ACCENT} width={22} />
        </Screen>
        <Sfx at={tx} file="boom.wav" volume={0.5} />
      </>
    );
  }
  const lt = t - cut;
  const ang = tween(lt, [wt(8, "victimes") - cut - 0.1, wt(8, "victimes") - cut + 0.5], [0, -14]);
  const L = 330;
  const a = (ang * Math.PI) / 180;
  const lx = CX - L * Math.cos(a), ly = 640 - L * Math.sin(a);
  const rx = CX + L * Math.cos(a), ry = 640 + L * Math.sin(a);
  const Pan = ({ x, y, children }: { x: number; y: number; children?: React.ReactNode }) => (
    <g>
      <Ink d={`M${x} ${y} L${x - 120} ${y + 220} M${x} ${y} L${x + 120} ${y + 220} M${x - 150} ${y + 220} q150 90 300 0 z`} width={7} fill={PAPER} />
      <G x={x} y={y + 190}>{children}</G>
    </g>
  );
  return (
    <>
      <Cam z={1.02}>
        <Ink d={`M${CX} 640 V1200 M${CX - 160} 1200 H${CX + 160} ${circle(CX, 640, 16)}`} width={9} />
        <Ink d={`M${lx} ${ly} L${rx} ${ry}`} width={10} />
        <Pan x={lx} y={ly}>
          {[-70, 0, 70].map((x) => (
            <G key={x} x={x} y={-40} s={0.32}><Head eyes="open" brows="worried" /></G>
          ))}
        </Pan>
        <Pan x={rx} y={ry}>
          <G y={-40} s={0.32}><Head eyes="open" mouth="flat" /></G>
        </Pan>
        <Label x={lx} y={ly + 340} text="victimes" size={70} color={ACCENT} />
        <Label x={rx} y={ry + 340} text="agresseurs" size={60} />
      </Cam>
      <Screen>
        <VTitle text={"bien plus souvent\nVICTIMES"} t={lt} at={wt(8, "victimes") - cut} y={320} size={105} highlight="VICTIMES" />
      </Screen>
      <Sfx at={wt(8, "victimes") - 0.1} file="thump.wav" volume={0.5} />
    </>
  );
};

// 10 — It can be treated: three ticked boxes on the words
const S10 = () => {
  const t = useT();
  const rows = [
    { y: 640, at: wt(9, "traitement"), I: Capsule, label: "traitement" },
    { y: 860, at: wt(9, "therapie"), I: Talk, label: "thérapie" },
    { y: 1080, at: wt(9, "accompagnement"), I: People, label: "accompagnement" },
  ];
  return (
    <>
      <Cam z={punch(t, 0.02)}>
        {rows.map((r) => (
          <g key={r.y} opacity={draw(t, r.at - 0.1, 0.15)}>
            <Ink d={`M110 ${r.y - 50} h100 v100 h-100 z`} width={8} fill={PAPER} />
            <Ink d={`M128 ${r.y} l30 30 l60 -80`} p={draw(t, r.at + 0.1, 0.2)} color={ACCENT} width={12} />
            <G x={330} y={r.y} s={0.6}><r.I /></G>
            <Label x={440} y={r.y + 25} text={r.label} size={76} anchor="start" />
          </g>
        ))}
      </Cam>
      <Screen>
        <VTitle text="ÇA SE SOIGNE" t={t} at={0.05} y={340} size={130} color={ACCENT} rotate={-3} />
        <Flash t={t} at={0.05} strength={0.3} />
      </Screen>
      {rows.map((r) => (
        <Sfx key={r.y} at={r.at + 0.1} file="ding.wav" volume={0.45} />
      ))}
    </>
  );
};

// 11 — Many study, work, live their life (three cuts)
const S11 = () => {
  const t = useT();
  const c1 = wt(10, "travaillent") - 0.05;
  const c2 = wt(10, "vivent") - 0.05;
  const sun = usePop(c2 + 0.1, 8);
  if (t < c1)
    return (
      <>
        <Cam z={punch(t, 0.03)}>
          <G x={CX} y={860} s={2}>
            <Head eyes="open" brows="relaxed" mouth="smile" />
            <G y={-120} s={0.7}><GradCap /></G>
          </G>
        </Cam>
        <Screen><VTitle text="étudier" t={t} at={0.05} y={330} size={130} /></Screen>
        <Sfx at={0.05} file="pop.wav" volume={0.4} />
      </>
    );
  if (t < c2)
    return (
      <>
        <Cam z={1.03}>
          <G x={300} y={800} s={1.3}><Head eyes="open" brows="relaxed" mouth="smile" look={[10, 6]} /></G>
          <G x={760} y={900} s={1.1}><Laptop /></G>
        </Cam>
        <Screen><VTitle text="travailler" t={t - c1} at={0.02} y={330} size={130} /></Screen>
        <Sfx at={c1} file="click.wav" volume={0.5} />
      </>
    );
  const lt = t - c2;
  return (
    <>
      <Cam z={1 + lt * 0.03}>
        <G x={840} y={520} s={2 * sun}><SunIcon /></G>
        <G x={lerp(lt, [0, 1.5], [420, 520])} y={700} s={1}>
          <Head eyes="open" brows="relaxed" mouth="smile" />
          <Body walk={lt * 9} />
        </G>
        <Ink d="M100 1190 H980" width={6} color={GREY} />
      </Cam>
      <Screen><VTitle text="vivre sa vie" t={lt} at={0.02} y={330} size={130} highlight="vivre" /></Screen>
      <Sfx at={c2 + 0.1} file="chime.wav" volume={0.45} />
    </>
  );
};

// 12 — Loop back to the hook + comment prompt, then end card
const S12 = () => {
  const t = useT();
  const voEnd = VO.duration - S[11].start;
  const q = usePop(wt(11, "pensais"), 7);
  const end = t >= voEnd + 0.1;
  return (
    <>
      <Cam z={tween(t, [0, voEnd], [1.1, 1])}>
        <G x={CX} y={end ? 640 : 820} s={end ? 1.6 : 2.6}>
          <SplitHead split={end ? 0 : tween(t, [0, 0.4], [0, 60])} crack={1} id="s12" />
        </G>
        {!end && q > 0 && (
          <G x={CX + 330} y={520} s={q} r={14}>
            <Mark text="?" size={300} />
          </G>
        )}
        {end && (
          <G x={CX} y={1080} s={draw(t, voEnd + 0.3, 0.25)}>
            <rect x={-380} y={-90} width={760} height={180} rx={30} fill={PAPER} stroke={ACCENT} strokeWidth={10} />
            <text y={30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={90} fill={ACCENT}>3114</text>
            <text y={75} textAnchor="middle" fontFamily="sans-serif" fontSize={30} fill={INK}>24h/24 · gratuit</text>
          </G>
        )}
      </Cam>
      <Screen>
        {!end && <VTitle text="Et toi ?" t={t} at={0.05} y={330} size={140} highlight="toi" />}
        {end && <VTitle text={"Dis-le\nen commentaire"} t={t} at={voEnd + 0.1} y={330} size={110} highlight="commentaire" rotate={0} />}
        {end && <VTitle text="Info, pas un diagnostic." t={t} at={voEnd + 0.5} y={1400} size={56} rotate={0} color={GREY} />}
      </Screen>
      <Sfx at={0} file="whoosh.wav" volume={0.4} />
      <Sfx at={voEnd + 0.3} file="ding.wav" volume={0.45} />
    </>
  );
};

// ---------- Captions: 1–3 words at a time, spoken word in red ----------
type Word = { word: string; start: number; end: number };
const chunks: { words: Word[]; start: number; end: number }[] = (() => {
  const out: { words: Word[]; start: number; end: number }[] = [];
  for (const s of S) {
    let cur: Word[] = [];
    let cursor = 0;
    const flush = () => {
      if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    };
    for (const w of s.words) {
      cursor = s.text.indexOf(w.word, cursor);
      const next = cursor >= 0 ? s.text.slice(cursor + w.word.length, cursor + w.word.length + 2) : "";
      if (cursor >= 0) cursor += w.word.length;
      const len = cur.reduce((n, x) => n + x.word.length + 1, 0) + w.word.length;
      if (cur.length >= 3 || len > 18) flush();
      cur.push(w);
      if (/[,:.?…]/.test(next)) flush();
    }
    flush();
  }
  return out;
})();

const Captions = () => {
  const t = useT();
  const i = chunks.findIndex((c, k) => t >= c.start - 0.05 && t < (chunks[k + 1]?.start ?? c.end + 0.4) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const dt = t - c.start + 0.05;
  const s = 1 + 0.14 * Math.exp(-dt * 14);
  const size = 98;
  return (
    <Screen>
      <g transform={`translate(${CX} 1290) scale(${s})`}>
        <text textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size} stroke={PAPER} strokeWidth={size * 0.28} strokeLinejoin="round" paintOrder="stroke">
          {c.words.map((w, k) => (
            <tspan key={k} fill={t >= w.start - 0.03 && (t < w.end + 0.05 || k === c.words.length - 1) ? ACCENT : INK}>
              {(k ? " " : "") + w.word}
            </tspan>
          ))}
        </text>
      </g>
    </Screen>
  );
};

const SHOTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12];
export const SCHIZO_SECONDS = VO.duration + TAIL;
export const MUSIC_SCHIZO = "musique-short-bipolaire.mp3"; // provisoire : à remplacer (voir shorts/schizophrenie.md)

export const ShortSchizophrenie = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Audio src={staticFile(MUSIC_SCHIZO)} volume={0.1} loop />
      <Audio src={staticFile("vo-schizophrenie.mp3")} volume={1} />
      {SHOTS.map((C, i) => {
        const from = Math.round(shotStart(i) * fps);
        const to = Math.round((i < SHOTS.length - 1 ? shotStart(i + 1) : SCHIZO_SECONDS) * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Plan ${i + 1}`}>
            <AbsoluteFill>
              <Paper />
              <C />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      <Captions />
    </AbsoluteFill>
  );
};

export { Impact, LIGHT };
