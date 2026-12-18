// Short « Aider un proche » (sous-sujet schizophrénie). Script : vo/proche.txt, notes : shorts/proche.md.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, HAND, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Battery, G, HEART, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, punch, RainCloud } from "./vkit";
import { Burst, KTitle } from "./fx";
import { Mark, People, Phone, timing, VoShort } from "./voshort";
import { Box, Bubble, Cross, CX, Cup, Doctor, EndShot, Envelope, PopRow, Shoe } from "./vicons";
import VO from "../data/proche.vo.json";

const TAIL = 2.6;
const { S, wt } = timing(VO);

const Book = () => <Ink d="M0 -20 q-140 -50 -280 0 v220 q140 -50 280 0 q140 -50 280 0 v-220 q-140 -50 -280 0 z M0 -20 v220" width={8} fill={PAPER} />;

// 1 — When someone you love lives with schizophrenia, you feel helpless
const S1 = () => {
  const t = useT();
  const td = wt(0, "demuni") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 4], [1.08, 1])}>
        <G x={300} y={900} s={1.3}><Head eyes="open" brows="worried" mouth="wavy" look={[14, 0]} /></G>
        <G x={790} y={900} s={1.1}><Head eyes="open" brows="worried" mouth="flat" look={[-8, 6]} /></G>
        <G x={790} y={640} s={0.7}><RainCloud t={t} dark /></G>
        <G x={CX} y={760} s={usePop(0.6, 8) * 0.5}>{t >= 0.6 && <Ink d={HEART} width={8} color={ACCENT} fill={ACCENT} />}</G>
        <G x={300} y={640} s={usePop(td, 8)}>{t >= td && <Mark text="?" size={170} />}</G>
      </Cam>
      <Screen>
        <KTitle text="Aider un proche" t={t} at={0} y={320} size={135} highlight="proche" />
      </Screen>
      <Sfx at={0.6} file="heartbeat.wav" volume={0.4} />
      <Sfx at={td} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 2 — Speak calmly, with simple sentences
const S2 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.06])}>
        <G x={300} y={940} s={1.2}><Head eyes="open" brows="relaxed" mouth="smile" look={[12, 0]} /></G>
        <G x={790} y={940} s={1.1}><Head eyes="open" brows="worried" mouth="flat" look={[-10, 0]} /></G>
        <G x={480} y={640} s={usePop(wt(1, "calmement") - 0.1, 9)}>{t >= wt(1, "calmement") - 0.1 && <Bubble text="je suis là." w={360} tail={-1} />}</G>
        <Ink d="M380 820 q30 -14 60 0 t60 0 t60 0" width={6} color={ACCENT} p={draw(t, 0.3, 0.6)} />
        <Label x={CX} y={1160} text="phrases simples" size={64} color={ACCENT} o={draw(t, wt(1, "simples") - 0.2, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="parler calmement" t={t} at={0.05} y={320} size={130} />
      </Screen>
      <Sfx at={wt(1, "calmement") - 0.1} file="pop.wav" volume={0.4} />
      <Sfx at={wt(1, "simples") - 0.2} file="chime.wav" volume={0.35} />
    </>
  );
};

// 3 — Don't debate the voices or ideas, welcome what they feel
const S3 = () => {
  const t = useT();
  const td = wt(2, "debattre") - 0.1;
  const ta = wt(2, "accueillir") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <Label x={CX} y={620} text="débattre" size={96} o={draw(t, td, 0.12)} />
        <G x={CX} y={590}><Cross p={draw(t, td + 0.4, 0.2)} size={200} /></G>
        <G x={CX} y={930} s={usePop(ta, 8)}>{t >= ta && <Ink d={HEART} width={8} color={ACCENT} fill={ACCENT} />}</G>
        <Label x={CX} y={1130} text="ce qu'il ressent" size={70} color={ACCENT} o={draw(t, ta + 0.2, 0.2)} />
        <Burst x={CX} y={930} t={t} at={ta + 0.05} r={160} n={9} stars color={ACCENT} seed="p3" />
      </Cam>
      <Screen>
        <KTitle text="accueillir" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={td + 0.4} file="scribble.wav" volume={0.45} />
      <Sfx at={ta} file="heartbeat.wav" volume={0.4} />
    </>
  );
};

// 4 — Keep in touch: a message, a coffee, a walk
const S4 = () => {
  const t = useT();
  return (
    <>
      <Cam z={tween(t, [0, 4.4], [1, 1.06])}>
        <PopRow
          y={720}
          labelY={170}
          items={[
            { at: wt(3, "message") - 0.1, x: 220, label: "un message", I: () => <Envelope /> },
            { at: wt(3, "cafe") - 0.1, x: 540, label: "un café", I: () => <Cup /> },
            { at: wt(3, "balade") - 0.1, x: 860, label: "une balade", I: () => <Shoe /> },
          ]}
        />
        <Ink d="M160 1060 q190 -60 380 0 t380 0" width={8} color={ACCENT} p={draw(t, 0.4, 1.2)} />
      </Cam>
      <Screen>
        <KTitle text="garder le lien" t={t} at={0.05} y={320} size={140} highlight="lien" />
      </Screen>
      <Sfx at={wt(3, "message") - 0.1} file="pop2.wav" volume={0.45} />
      <Sfx at={wt(3, "cafe") - 0.1} file="pop2.wav" volume={0.45} />
      <Sfx at={wt(3, "balade") - 0.1} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 5 — Encourage follow-up, without threatening or forcing
const S5 = () => {
  const t = useT();
  const tm = wt(4, "menacer") - 0.1;
  const tf = wt(4, "forcer") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={280} y={760} s={1.0}><Head eyes="open" brows="relaxed" mouth="smile" look={[14, 0]} /></G>
        <Ink d="M420 760 h180 M570 730 l30 30 l-30 30" width={10} color={ACCENT} p={draw(t, 0.2, 0.3)} />
        <G x={800} y={760} s={usePop(0.3, 9)}><Doctor /></G>
        {[{ at: tm, x: 330, text: "menacer" }, { at: tf, x: 760, text: "forcer" }].map((w) => (
          <g key={w.text} opacity={draw(t, w.at, 0.1)}>
            <Label x={w.x} y={1080} text={w.text} size={74} color={GREY} />
            <Ink d={`M${w.x - 130} 1050 L${w.x + 130} 1075`} width={12} color={ACCENT} p={draw(t, w.at + 0.15, 0.15)} />
          </g>
        ))}
      </Cam>
      <Screen>
        <KTitle text="encourager le suivi" t={t} at={0.05} y={320} size={120} />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={0.4} />
      <Sfx at={tm + 0.15} file="scribble.wav" volume={0.4} />
      <Sfx at={tf + 0.15} file="scribble.wav" volume={0.4} />
    </>
  );
};

// 6 — The trap: carrying everything alone until exhaustion
const S6 = () => {
  const t = useT();
  const n = Math.min(5, Math.floor(t / 0.45) + 1);
  const lvl = tween(t, [0.3, 3], [1, 0.1]);
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.05, 1])} shake={t < 0.3 ? 10 : 1 + n}>
        <G x={420} y={1050} s={1.1}><Head eyes="closed" brows="worried" mouth="wavy" sweat={1} /></G>
        {Array.from({ length: n }).map((_, i) => (
          <G key={i} x={420 + Math.sin(t * 6 + i) * 6 * i} y={900 - i * 110} r={(i % 2 ? 4 : -4) + Math.sin(t * 5) * i}><Box w={200} h={100} /></G>
        ))}
        <G x={820} y={800} s={1.2}><Battery level={lvl} /></G>
      </Cam>
      <Screen>
        <KTitle text="LE PIÈGE" t={t} at={0} y={320} size={170} color={ACCENT} />
        <Flash t={t} at={0} strength={0.5} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      {[0.45, 0.9, 1.35, 1.8].map((a) => (
        <Sfx key={a} at={a} file="thump.wav" volume={0.35} />
      ))}
      <Sfx at={0.5} file="drain.wav" volume={0.35} />
    </>
  );
};

// 7 — Relatives need help too
const S7 = () => {
  const t = useT();
  return (
    <>
      <Cam z={punch(t, 0.03)}>
        <G x={CX} y={860} s={1.3}><Head eyes="open" brows="worried" mouth="o" /></G>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => (
          <G key={i} x={CX + dx * 320} y={860 + dy * 200} s={usePop(0.2 + i * 0.12, 9) * 0.55}>
            <Head eyes="open" brows="relaxed" mouth="smile" alive={false} look={[-dx * 12, -dy * 8]} />
          </G>
        ))}
      </Cam>
      <Screen>
        <KTitle text="toi aussi" t={t} at={0.05} y={320} size={160} highlight="toi" />
      </Screen>
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={0.2 + i * 0.12} file="pop2.wav" volume={0.35} />
      ))}
    </>
  );
};

// 8 — Unafam supports families and relatives for free
const S8 = () => {
  const t = useT();
  const tg = wt(7, "gratuitement") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.06])}>
        <G x={CX} y={760} s={usePop(0.1, 9)}>
          <rect x={-360} y={-170} width={720} height={340} rx={30} fill={PAPER} stroke={INK} strokeWidth={9} />
          <text y={-50} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={110} fill={ACCENT}>Unafam</text>
          <G y={80} s={0.9}><People /></G>
        </G>
        <G x={CX} y={1080} s={usePop(tg, 8)}>{t >= tg && <Label x={0} y={0} text="gratuit · familles · entourage" size={60} color={ACCENT} />}</G>
        <Burst x={CX} y={760} t={t} at={tg} r={380} n={12} stars color={ACCENT} seed="p8" />
      </Cam>
      <Screen>
        <KTitle text="pour les familles" t={t} at={0.05} y={320} size={130} />
      </Screen>
      <Sfx at={0.1} file="pop2.wav" volume={0.45} />
      <Sfx at={tg} file="sparkle.wav" volume={0.4} />
    </>
  );
};

// 9 — Training for families, like Profamille
const S9 = () => {
  const t = useT();
  const tp = wt(8, "Profamille") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={CX} y={760} s={1.1 * usePop(0.1, 9)}><Book /></G>
        <G x={CX} y={1030} s={usePop(tp, 8)}>
          {t >= tp && <text textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={110} fill={ACCENT} stroke={PAPER} strokeWidth={14} paintOrder="stroke">Profamille</text>}
        </G>
      </Cam>
      <Screen>
        <KTitle text="se former" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={0.1} file="page.wav" volume={0.45} />
      <Sfx at={tp} file="ding2.wav" volume={0.45} />
    </>
  );
};

// 10 — In immediate danger: 15 or 112
const S10 = () => {
  const t = useT();
  const t15 = wt(9, "15") - 0.1;
  const t112 = wt(9, "112") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.03)}>
        <G x={CX} y={760} s={1.0 * usePop(0.1, 9)}><Phone /></G>
        <G x={260} y={1000} s={usePop(t15, 7)}>{t >= t15 && <Mark text="15" size={200} />}</G>
        <G x={820} y={1000} s={usePop(t112, 7)}>{t >= t112 && <Mark text="112" size={200} />}</G>
      </Cam>
      <Screen>
        <KTitle text="danger immédiat" t={t} at={0.05} y={320} size={130} color={ACCENT} />
      </Screen>
      <Sfx at={t15} file="stamp.wav" volume={0.55} />
      <Sfx at={t112} file="stamp.wav" volume={0.55} />
    </>
  );
};

// 11 — Taking care of yourself also helps them
const S11 = () => {
  const t = useT();
  const ta = wt(10, "aider") - 0.15;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.06])}>
        <G x={330} y={900} s={1.3}><Head eyes="closed" brows="relaxed" mouth="smile" /></G>
        <G x={330} y={640} s={usePop(0.2, 8) * 0.5}><Ink d={HEART} width={8} color={ACCENT} fill={ACCENT} /></G>
        <Ink d="M480 900 h150 M600 870 l30 30 l-30 30" width={10} color={ACCENT} p={draw(t, ta, 0.2)} />
        <G x={800} y={900} s={1.1}><Head eyes="open" brows="relaxed" mouth={t >= ta ? "smile" : "flat"} /></G>
        <Burst x={800} y={900} t={t} at={ta + 0.15} r={170} n={10} stars color={ACCENT} seed="p11" />
      </Cam>
      <Screen>
        <KTitle text="prends soin de toi" t={t} at={0.05} y={320} size={125} highlight="toi" />
      </Screen>
      <Sfx at={0.2} file="heartbeat.wav" volume={0.35} />
      <Sfx at={ta + 0.15} file="chime.wav" volume={0.45} />
    </>
  );
};

const S12 = () => <EndShot duration={VO.duration} start={S[11].start} tq={wt(11, "concerne") - 0.1} mouth="smile" seed="p12" />;

export const PROCHE_SECONDS = VO.duration + TAIL;
export const ShortProche = () => (
  <VoShort
    VO={VO}
    voice="vo-proche.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["aimes", "demuni", "calmement", "simples", "debattre", "accueillir", "lien", "message", "cafe", "balade", "encourager", "piege", "seul", "epuisement", "aide", "Unafam", "Profamille", "danger", "soin", "concerne"]}
    shots={[
      { C: S1, e: "none" }, { C: S2, e: "whipL" }, { C: S3, e: "drop" }, { C: S4, e: "whipR" }, { C: S5, e: "zoom" }, { C: S6, e: "punch" },
      { C: S7, e: "zoom" }, { C: S8, e: "drop" }, { C: S9, e: "whipL" }, { C: S10, e: "punch" }, { C: S11, e: "whipR" }, { C: S12, e: "zoom" },
    ]}
  />
);
