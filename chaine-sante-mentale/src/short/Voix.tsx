// Short « Entendre des voix » (sous-sujet schizophrénie) — vertical, voix off + motion. Script : vo/voix.txt, notes : shorts/voix.md.
import React from "react";
import { ACCENT, Cam, circle, draw, Flash, GREY, HAND, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Capsule, Label, punch, Stamp, SunIcon, Talk } from "./vkit";
import { Burst, KTitle, ShotIn } from "./fx";
import { Box3114, Mark, People, timing, VoShort } from "./voshort";
import VO from "../data/voix.vo.json";

const CX = 540;
const TAIL = 2.6;
const { S, wt } = timing(VO);

/** Sound waves (right side by default), wobbling. */
const Waves = ({ p = 1, t = 0, color = INK, side = 1 }: { p?: number; t?: number; color?: string; side?: number }) => {
  const w = 1 + 0.08 * Math.sin(t * 18);
  return (
    <g transform={`scale(${side * w} 1)`}>
      <Ink d="M40 -40 q30 40 0 80 M80 -75 q55 75 0 150 M120 -110 q80 110 0 220" p={p} width={8} color={color} />
    </g>
  );
};
/** Speech bubble with a short handwritten line. */
const Bubble = ({ text, w = 420, color = INK, tail = -1 }: { text: string; w?: number; color?: string; tail?: number }) => (
  <g>
    <Ink d={`M${-w / 2} -70 h${w} q22 0 22 22 v96 q0 22 -22 22 h${-w / 2 + 60 * tail} l${-30 * tail} 40 v-40 h${-w / 2 - 60 * tail + 30 * tail} q-22 0 -22 -22 v-96 q0 -22 22 -22 z`} width={7} fill={PAPER} color={color} />
    <text y={22} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={66} fill={color}>{text}</text>
  </g>
);
const Moon = () => <Ink d="M10 -80 a80 80 0 1 0 60 130 a64 64 0 1 1 -60 -130 z" width={8} fill={PAPER} />;
const Speaker = () => <Ink d="M-120 -50 h60 l80 -70 v240 l-80 -70 h-60 z" width={9} fill={PAPER} />;
const Check = ({ p }: { p: number }) => (
  <g>
    <Ink d="M-40 -40 h80 v80 h-80 z" width={7} fill={PAPER} />
    <Ink d="M-26 0 l20 22 l40 -52" p={p} color={ACCENT} width={11} />
  </g>
);

// 1 — Hearing voices is not "imagining things"
const S1 = () => {
  const t = useT();
  const ti = wt(0, "imaginer") - 0.1;
  const tf = S[1].start - 0.55;
  const b = usePop(ti, 9);
  const st = usePop(tf, 7);
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1.12, 1])} shake={t > tf && t < tf + 0.25 ? 12 : 0}>
        <G x={430} y={900} s={2.0}>
          <Head eyes="wide" brows="worried" mouth="o" look={[-12, 0]} />
        </G>
        <G x={250} y={900} s={1.3}><Waves t={t} p={draw(t, 0.05, 0.3)} color={ACCENT} side={-1} /></G>
        <G x={780} y={540} s={b} r={4}>{t >= ti && <Bubble text="imagination ?" w={460} />}</G>
        {t >= tf && <G x={780} y={540} s={tween(st, [0, 1], [2.2, 1])} r={-12} o={Math.min(1, st * 3)}><Stamp text="FAUX" /></G>}
      </Cam>
      <Screen>
        <KTitle text="Entendre des voix" t={t} at={0} y={320} size={125} highlight="voix" />
        <Flash t={t} at={tf} strength={0.4} />
      </Screen>
      <Sfx at={0.05} file="whisper.wav" volume={0.5} />
      <Sfx at={ti} file="pop2.wav" volume={0.45} />
      <Sfx at={tf} file="stamp.wav" volume={0.7} />
    </>
  );
};

// 2 — For the person, the voice is as real as mine
const S2 = () => {
  const t = useT();
  const ta = wt(1, "aussi") - 0.1;
  const l = usePop(0.15, 9);
  const r = usePop(0.6, 9);
  const eq = usePop(ta, 7);
  return (
    <>
      <Cam z={punch(t, 0.03) * tween(t, [0, 3.2], [1, 1.06])}>
        <G x={260} y={980} s={1.1}><Head eyes="open" brows="relaxed" mouth="smile" look={[10, 0]} /></G>
        <G x={260} y={640} s={l}><Bubble text="salut !" w={320} tail={-1} /></G>
        <G x={820} y={640} s={r}><Bubble text="salut…" w={320} color={ACCENT} tail={1} /></G>
        <G x={820} y={980} s={r} o={0.5}><Ink d={`${circle(0, 0, 100)}`} width={6} color={GREY} /><Mark text="?" size={140} color={GREY} /></G>
        <G x={CX} y={650} s={eq * 1.4}>{t >= ta && <Mark text="=" size={200} color={INK} />}</G>
        <Burst x={CX} y={650} t={t} at={ta + 0.05} r={130} n={8} seed="v2" />
      </Cam>
      <Screen>
        <KTitle text="aussi réelle" t={t} at={0.05} y={320} size={140} highlight="réelle" />
      </Screen>
      <Sfx at={0.15} file="pop.wav" volume={0.4} />
      <Sfx at={0.6} file="whisper.wav" volume={0.4} />
      <Sfx at={ta} file="ding2.wav" volume={0.45} />
    </>
  );
};

// 3 — The brain treats it like a real sound
const S3 = () => {
  const t = useT();
  const tv = wt(2, "vrai") - 0.1;
  const zone = usePop(tv, 7);
  return (
    <>
      <Cam z={tween(t, [0, 2], [1, 1.12])} shake={t > tv && t < tv + 0.25 ? 8 : 0}>
        <G x={CX} y={830} s={2.4}><Head eyes="open" brows="relaxed" mouth="flat" /></G>
        <G x={290} y={830} s={1.2}><Waves t={t} p={draw(t, 0.05, 0.3)} color={ACCENT} side={-1} /></G>
        <G x={CX - 90} y={720} s={zone}>
          {t >= tv && <Ink d={circle(0, 0, 46)} width={8} color={ACCENT} fill={ACCENT} opacity={0.85 + 0.15 * Math.sin(t * 20)} />}
        </G>
        <Burst x={CX - 90} y={720} t={t} at={tv + 0.05} r={150} color={ACCENT} n={10} seed="v3" />
        <Label x={CX - 90} y={560} text="zone de l'audition" size={52} color={ACCENT} o={draw(t, tv + 0.15, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="un vrai son" t={t} at={0.05} y={320} size={140} />
        <Flash t={t} at={tv} strength={0.3} />
      </Screen>
      <Sfx at={0.05} file="swish.wav" volume={0.4} />
      <Sfx at={tv} file="subboom.wav" volume={0.45} />
    </>
  );
};

// 4 — It can comment, criticise, give orders
const S4 = () => {
  const t = useT();
  const bs = [
    { at: wt(3, "commenter") - 0.1, x: 280, y: 560, text: "il te regarde", r: -5 },
    { at: wt(3, "critiquer") - 0.1, x: 800, y: 700, text: "t'es nul", r: 6 },
    { at: wt(3, "ordres") - 0.15, x: 300, y: 1080, text: "fais ça !", r: -4 },
  ];
  const pops = bs.map((b) => usePop(b.at, 8));
  const n = bs.filter((b) => t >= b.at).length;
  return (
    <>
      <Cam z={1 + 0.03 * n} shake={n * 2.5}>
        <G x={CX + 60} y={900} s={1.6}><Head eyes="wide" brows="worried" mouth="wavy" sweat={n >= 2 ? 1 : 0} /></G>
        {bs.map((b, i) => (
          <G key={i} x={b.x} y={b.y} s={pops[i]} r={b.r + Math.sin(t * 7 + i) * 2}>
            {t >= b.at && <Bubble text={b.text} w={380} color={i === 1 ? ACCENT : INK} tail={i === 1 ? -1 : 1} />}
          </G>
        ))}
      </Cam>
      <Screen>
        <KTitle text="elle parle" t={t} at={0.05} y={320} size={140} />
      </Screen>
      {bs.map((b) => (
        <Sfx key={b.at} at={b.at} file="whisper.wav" volume={0.45} />
      ))}
      <Sfx at={bs[1].at} file="glitch.wav" volume={0.25} />
    </>
  );
};

// 5 — Day, night, in the middle of a conversation
const S5 = () => {
  const t = useT();
  const items = [
    { at: wt(4, "jour") - 0.1, x: 220, I: () => <G s={1.1}><SunIcon /></G> },
    { at: wt(4, "nuit") - 0.1, x: 540, I: () => <Moon /> },
    { at: wt(4, "conversation") - 0.15, x: 850, I: () => <People /> },
  ];
  const pops = items.map((it) => usePop(it.at, 9));
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.07])}>
        {items.map((it, i) => (
          <G key={i} x={it.x} y={720} s={pops[i] * 1.2}>
            {t >= it.at && (
              <>
                <it.I />
                <G y={-160} s={0.5}><Waves t={t} color={ACCENT} /></G>
              </>
            )}
          </G>
        ))}
        <G x={CX} y={1060} s={0.9}><Head eyes="open" brows="worried" mouth="flat" look={[Math.sin(t * 2) * 14, 0]} /></G>
      </Cam>
      <Screen>
        <KTitle text="tout le temps" t={t} at={0.05} y={320} size={140} />
      </Screen>
      {items.map((it) => (
        <Sfx key={it.at} at={it.at} file="pop2.wav" volume={0.45} />
      ))}
    </>
  );
};

// 6 — About 7 people out of 10 living with schizophrenia
const S6 = () => {
  const t = useT();
  const ts = wt(5, "sept") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        {Array.from({ length: 10 }).map((_, i) => {
          const x = 180 + (i % 5) * 180;
          const y = 640 + Math.floor(i / 5) * 280;
          const lit = i < 7 && t >= ts + i * 0.08;
          return (
            <G key={i} x={x} y={y} s={0.55} o={draw(t, 0.05 + i * 0.04, 0.15)}>
              <Head eyes="open" brows={lit ? "worried" : "relaxed"} mouth="flat" alive={false} />
              {lit && <G x={80} y={-90} s={0.7}><Waves t={t + i} color={ACCENT} /></G>}
            </G>
          );
        })}
        <Label x={CX} y={1180} text="vivent avec une schizophrénie" size={58} o={draw(t, ts + 0.8, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="7 sur 10" t={t} at={ts} y={330} size={170} color={ACCENT} />
      </Screen>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <Sfx key={i} at={ts + i * 0.08} file="tick.wav" volume={0.3} />
      ))}
      <Sfx at={ts + 0.6} file="ding3.wav" volume={0.4} />
    </>
  );
};

// 7 — The trap: "it's in your head, ignore them"
const S7 = () => {
  const t = useT();
  const td = wt(6, "dans") - 0.2;
  const ti = wt(6, "ignore") - 0.1;
  const b1 = usePop(td, 8);
  const b2 = usePop(ti, 8);
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1.05, 1])} shake={t < 0.3 ? 10 : 0}>
        <G x={280} y={940} s={1.3}><Head eyes="open" brows="none" mouth="flat" look={[14, 0]} /></G>
        <Ink d="M400 960 l120 -20 M500 925 l24 14 l-22 18" width={9} p={draw(t, td, 0.2)} />
        <G x={820} y={980} s={1.1}><Head eyes="wide" brows="worried" mouth="wavy" sweat={t > ti ? 1 : 0} /></G>
        <G x={380} y={620} s={b1} r={-4}>{t >= td && <Bubble text="c'est dans ta tête" w={480} tail={-1} />}</G>
        <G x={740} y={800} s={b2} r={5}>{t >= ti && <Bubble text="ignore-les !" w={360} color={ACCENT} tail={-1} />}</G>
      </Cam>
      <Screen>
        <KTitle text="LE PIÈGE" t={t} at={0} y={320} size={170} color={ACCENT} />
        <Flash t={t} at={0} strength={0.5} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={td} file="pop2.wav" volume={0.45} />
      <Sfx at={ti} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 8 — As if you could switch off a sound you really hear
const S8 = () => {
  const t = useT();
  const te = wt(7, "eteindre") - 0.1;
  const press = t > te && t < te + 0.25 ? 1 : 0;
  const fail = t > te + 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.08])} shake={fail && t < te + 0.6 ? 8 : 0}>
        <G x={420} y={780} s={1.5}>
          <Speaker />
          <G x={30}><Waves t={t} color={ACCENT} /></G>
        </G>
        <G x={760} y={1060 + press * 14}>
          <Ink d={`${circle(0, 0, 80)}`} width={9} fill={PAPER} />
          <text y={22} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={56} fill={INK}>OFF</text>
        </G>
        <Ink d="M900 1220 q-60 -40 -100 -110" width={10} p={draw(t, te - 0.3, 0.25)} />
        {fail && <G x={820} y={600} s={popAt(t, te + 0.3)}><Mark text="?!" size={180} /></G>}
      </Cam>
      <Screen>
        <KTitle text="pas d'interrupteur" t={t} at={0.05} y={320} size={115} />
      </Screen>
      <Sfx at={te} file="click.wav" volume={0.6} />
      <Sfx at={te + 0.3} file="glitch.wav" volume={0.3} />
    </>
  );
};
/** Plain spring-free pop that is safe to call inside JSX (no hooks). */
const popAt = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.12) * (1 + 0.15 * Math.exp(-(t - at) * 8) * Math.sin((t - at) * 30)));

// 9 — What helps: listen, without judging, without mocking
const S9 = () => {
  const t = useT();
  const te = wt(8, "ecouter") - 0.1;
  const tj = wt(8, "juger") - 0.1;
  const tm = wt(8, "moquer") - 0.1;
  const heart = usePop(te, 8);
  const haha = usePop(tm - 0.2, 9);
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1, 1.06])}>
        <G x={300} y={760} s={1.2}><Head eyes="open" brows="relaxed" mouth="smile" look={[12, 0]} /></G>
        <G x={780} y={760} s={1.2}><Head eyes="open" brows="relaxed" mouth="flat" look={[-12, 0]} /></G>
        <G x={540} y={600} s={heart * 0.9}>{t >= te && <Ink d={HEART} width={8} color={ACCENT} fill={ACCENT} />}</G>
        <G x={CX} y={1060} s={haha}>
          {t >= tm - 0.2 && (
            <>
              <Bubble text="haha" w={260} tail={0} />
              <Ink d="M-170 -80 L170 80" width={14} color={ACCENT} p={draw(t, tm, 0.15)} />
            </>
          )}
        </G>
        <Label x={300} y={940} text="écouter" size={64} color={ACCENT} o={draw(t, te, 0.15)} />
        <Label x={780} y={940} text="sans juger" size={64} o={draw(t, tj, 0.15)} />
      </Cam>
      <Screen>
        <KTitle text="ce qui aide" t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={te} file="heartbeat.wav" volume={0.4} />
      <Sfx at={tj} file="ding1.wav" volume={0.4} />
      <Sfx at={tm} file="scribble.wav" volume={0.45} />
    </>
  );
};

// 10 — Support: treatment, therapy, voice-hearer groups
const S10 = () => {
  const t = useT();
  const rows = [
    { at: wt(9, "traitement") - 0.1, label: "traitement", I: () => <Capsule /> },
    { at: wt(9, "therapie") - 0.1, label: "thérapie", I: () => <Talk /> },
    { at: wt(9, "groupes") - 0.1, label: "groupes d'entendeurs de voix", I: () => <People /> },
  ];
  const pops = rows.map((r) => usePop(r.at, 9));
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        {rows.map((r, i) => (
          <G key={i} y={640 + i * 200} o={draw(t, r.at, 0.12)}>
            <G x={170}><Check p={draw(t, r.at + 0.05, 0.2)} /></G>
            <G x={330} s={pops[i] * 0.7}><r.I /></G>
            <Label x={450} y={20} text={r.label} size={i === 2 ? 52 : 70} anchor="start" />
          </G>
        ))}
        {rows.map((r, i) => (
          <Burst key={i} x={170} y={640 + i * 200} t={t} at={r.at + 0.15} r={90} n={7} stars color={ACCENT} seed={`v10${i}`} />
        ))}
      </Cam>
      <Screen>
        <KTitle text="ça s'accompagne" t={t} at={0.05} y={320} size={130} />
      </Screen>
      {rows.map((r, i) => (
        <Sfx key={i} at={r.at + 0.05} file={`ding${i + 1}.wav`} volume={0.45} />
      ))}
    </>
  );
};

// 11 — Many learn to turn the volume down and take back control
const S11 = () => {
  const t = useT();
  const tv = wt(10, "volume") - 0.4;
  const tc = wt(10, "controle") - 0.1;
  const level = tween(t, [tv, tv + 1.2], [10, 3]);
  const calm = t > tc;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1.04, 1])}>
        {Array.from({ length: 10 }).map((_, i) => {
          const on = i < Math.round(level);
          return (
            <rect key={i} x={170 + i * 76} y={760 - i * 30} width={52} height={110 + i * 30} rx={10}
              fill={on ? (i >= 6 ? ACCENT : INK) : PAPER} stroke={INK} strokeWidth={6} />
          );
        })}
        <G x={CX} y={1080} s={1.1}><Head eyes="open" brows="relaxed" mouth={calm ? "smile" : "flat"} /></G>
        <Burst x={CX} y={1080} t={t} at={tc + 0.05} r={170} n={10} stars color={ACCENT} seed="v11" />
      </Cam>
      <Screen>
        <KTitle text="baisser le volume" t={t} at={0.05} y={320} size={120} />
      </Screen>
      <Sfx at={tv} file="deflate.wav" volume={0.4} />
      <Sfx at={tc} file="chime.wav" volume={0.45} />
    </>
  );
};

// 12 — Loop question + end card
const S12 = () => {
  const t = useT();
  const voEnd = VO.duration - S[11].start;
  const tq = wt(11, "imagination") - 0.1;
  const q = usePop(tq, 7);
  const end = t >= voEnd + 0.1;
  const box = usePop(voEnd + 0.4, 9);
  return (
    <>
      {!end && (
        <>
          <Cam z={tween(t, [0, voEnd], [1.12, 1])}>
            <G x={CX} y={820} s={2.6}><Head eyes="open" brows="relaxed" mouth="o" /></G>
            <G x={260} y={820} s={1.3}><Waves t={t} color={ACCENT} side={-1} /></G>
            {q > 0 && <G x={CX + 330} y={520} s={q} r={14 + Math.sin(t * 9) * 6}><Mark text="?" size={300} /></G>}
            <Burst x={CX + 330} y={520} t={t} at={tq} r={180} color={ACCENT} n={10} seed="v12" />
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

export const VOIX_SECONDS = VO.duration + TAIL;
export const ShortVoix = () => (
  <VoShort
    VO={VO}
    voice="vo-voix.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["voix", "reelle", "vrai", "critiquer", "ordres", "sept", "dix", "piege", "tete", "eteindre", "ecouter", "juger", "volume", "controle", "imagination"]}
    shots={[
      { C: S1, e: "none" }, { C: S2, e: "whipL" }, { C: S3, e: "zoom" }, { C: S4, e: "punch" }, { C: S5, e: "whipR" }, { C: S6, e: "drop" },
      { C: S7, e: "punch" }, { C: S8, e: "zoom" }, { C: S9, e: "whipL" }, { C: S10, e: "drop" }, { C: S11, e: "whipR" }, { C: S12, e: "zoom" },
    ]}
  />
);
