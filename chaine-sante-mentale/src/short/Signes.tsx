// Short « Les premiers signes » (sous-sujet schizophrénie). Script : vo/signes.txt, notes : shorts/signes.md.
import React from "react";
import { ACCENT, Cam, draw, Flash, GREY, Ink, INK, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, Clock, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, punch, Stamp } from "./vkit";
import { Burst, KTitle } from "./fx";
import { Mark, People, timing, VoShort } from "./voshort";
import { Bubble, CamIcon, ChartDown, Cross, CX, Door, Doctor, EndShot, Moon, } from "./vicons";
import VO from "../data/signes.vo.json";

const TAIL = 2.6;
const { S, wt } = timing(VO);

// 1 — It almost never starts overnight
const S1 = () => {
  const t = useT();
  const tl = wt(0, "lendemain") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 3.1], [1.08, 1])}>
        <G x={300} y={760}>
          <Ink d="M-160 120 h120 V-120 h200" width={10} />
          <G s={usePop(tl, 7)}>{t >= tl && <Cross size={170} />}</G>
        </G>
        <Label x={300} y={950} text="d'un coup" size={60} o={draw(t, 0.2, 0.2)} />
        <G x={780} y={760}>
          <Ink d="M-170 120 q120 -10 170 -80 q60 -90 170 -160" width={10} color={ACCENT} p={draw(t, tl + 0.2, 0.6)} />
        </G>
        <Label x={780} y={950} text="petit à petit" size={60} color={ACCENT} o={draw(t, tl + 0.5, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="Les premiers signes" t={t} at={0} y={320} size={120} highlight="signes" />
        <Flash t={t} at={tl} strength={0.3} />
      </Screen>
      <Sfx at={0.2} file="click.wav" volume={0.5} />
      <Sfx at={tl} file="stamp.wav" volume={0.6} />
      <Sfx at={tl + 0.2} file="scribble.wav" volume={0.4} />
    </>
  );
};

// 2 — Discreet signs, months before
const S2 = () => {
  const t = useT();
  const tm = wt(1, "mois") - 0.2;
  const marks = [0, 1, 2, 3, 4];
  return (
    <>
      <Cam z={punch(t, 0.03) * tween(t, [0, 3], [1, 1.06])}>
        <G x={CX} y={780} s={1.9 * usePop(0.05, 9)}><Calendar marks={0} /></G>
        {marks.map((i) => (
          <G key={i} x={330 + i * 105} y={600 - (i % 2) * 40} o={draw(t, tm + i * 0.15, 0.1)}>
            <Mark text="!" size={110} />
          </G>
        ))}
        <Label x={CX} y={1100} text="des mois avant" size={74} color={ACCENT} o={draw(t, tm, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="discrets" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={0.05} file="page.wav" volume={0.45} />
      {marks.map((i) => (
        <Sfx key={i} at={tm + i * 0.15} file="tick.wav" volume={0.35} />
      ))}
    </>
  );
};

// 3 — Isolating, seeing friends less and less
const S3 = () => {
  const t = useT();
  const d = tween(t, [0.3, 2.4], [0, 1]);
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 0.95])}>
        <G x={300 - d * 60} y={800} s={1.4}><People /></G>
        <G x={600 + d * 240} y={800} s={1.0}><Head eyes="open" brows="worried" mouth="flat" look={[14, 6]} /></G>
        <Ink d={`M${420 - d * 60} 920 H${560 + d * 240}`} width={6} color={GREY} p={draw(t, 0.5, 1.2)} />
        <Label x={CX} y={1050} text={`${Math.round(5 - d * 4)} ami${Math.round(5 - d * 4) > 1 ? "s" : ""}`} size={64} color={ACCENT} o={draw(t, 0.4, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="on s'isole" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={0.3} file="whoosh.wav" volume={0.35} />
    </>
  );
};

// 4 — Grades or work drop, no clear reason
const S4 = () => {
  const t = useT();
  const tb = wt(3, "baissent") - 0.1;
  const tr = wt(3, "raison") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 2.8], [1, 1.07])}>
        <G x={CX} y={780} s={1.5}><ChartDown p={draw(t, tb, 0.8)} /></G>
        <Label x={300} y={560} text="15/20" size={70} o={draw(t, 0.1, 0.2)} />
        <Label x={790} y={1000} text="7/20" size={70} color={ACCENT} o={draw(t, tb + 0.7, 0.2)} />
        <G x={860} y={600} s={usePop(tr, 8)}>{t >= tr && <Mark text="?" size={180} />}</G>
      </Cam>
      <Screen>
        <KTitle text="ça baisse" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={tb} file="drain.wav" volume={0.4} />
      <Sfx at={tr} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 5 — Sleep goes haywire
const S5 = () => {
  const t = useT();
  const spin = t * 260;
  return (
    <>
      <Cam z={punch(t, 0.03)} shake={4}>
        <G x={260} y={640} s={1.2 * usePop(0.05, 9)}><Moon /></G>
        <G x={CX} y={700} s={0.6} r={Math.sin(t * 20) * 6}><Clock time={`0${Math.floor(2 + (t * 3) % 4)}:${String(Math.floor(spin) % 60).padStart(2, "0")}`} red /></G>
        <G x={CX} y={1000} s={1.2}><Head eyes="wide" brows="worried" mouth="flat" sweat={1} /></G>
      </Cam>
      <Screen>
        <KTitle text="le sommeil" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={0.1} file="tick.wav" volume={0.4} />
      <Sfx at={0.6} file="tick.wav" volume={0.4} />
      <Sfx at={1.1} file="tick.wav" volume={0.4} />
    </>
  );
};

// 6 — Becoming suspicious, as if something had changed
const S6 = () => {
  const t = useT();
  const tc = wt(5, "change") - 0.1;
  const look = Math.sin(t * 5) * 22;
  return (
    <>
      <Cam z={tween(t, [0, 3.4], [1, 1.08])}>
        <G x={CX} y={880} s={1.8}><Head eyes="open" brows="worried" mouth="flat" look={[look, -4]} /></G>
        <G x={220} y={560} s={usePop(0.3, 9)} r={-10}><CamIcon /></G>
        <G x={860} y={560} s={usePop(0.9, 9)} r={10}><CamIcon /></G>
        <G x={CX} y={560} s={usePop(tc, 8)}>{t >= tc && <Mark text="?" size={160} />}</G>
      </Cam>
      <Screen>
        <KTitle text="méfiant" t={t} at={0.05} y={320} size={150} />
      </Screen>
      <Sfx at={0.3} file="creak.wav" volume={0.4} />
      <Sfx at={0.9} file="whisper.wav" volume={0.35} />
      <Sfx at={tc} file="glitch.wav" volume={0.25} />
    </>
  );
};

// 7 — The trap: blaming it all on "teenage crisis"
const S7 = () => {
  const t = useT();
  const tc = wt(6, "crise") - 0.25;
  const b = usePop(tc, 8);
  return (
    <>
      <Cam z={tween(t, [0, 4], [1.05, 1])} shake={t < 0.3 ? 10 : 0}>
        <G x={300} y={980} s={1.3}><Head eyes="open" brows="none" mouth="smile" look={[14, 0]} /></G>
        <G x={790} y={1020} s={0.95}><Head eyes="open" brows="worried" mouth="flat" look={[-10, 6]} /></G>
        <Label x={790} y={1180} text="ado" size={56} color={GREY} o={draw(t, 0.4, 0.2)} />
        <G x={420} y={680} s={b} r={-4}>{t >= tc && <Bubble text="c'est la crise !" w={460} tail={-1} />}</G>
      </Cam>
      <Screen>
        <KTitle text="LE PIÈGE" t={t} at={0} y={320} size={170} color={ACCENT} />
        <Flash t={t} at={0} strength={0.5} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.5} />
      <Sfx at={tc} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 8 — One sign means nothing; it's when they pile up and last
const S8 = () => {
  const t = useT();
  const ta = wt(7, "accumulent") - 0.2;
  const tp = wt(7, "parler") - 0.2;
  const icons = [
    { x: 300, y: 720, I: () => <People /> },
    { x: 780, y: 720, I: () => <G s={0.8}><ChartDown /></G> },
    { x: 300, y: 1000, I: () => <Moon /> },
    { x: 780, y: 1000, I: () => <CamIcon /> },
  ];
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        {t < ta ? (
          <>
            <G x={CX} y={780} s={1.2}><Moon /></G>
            <Label x={CX} y={1010} text="1 signe = rien" size={76} o={draw(t, 0.3, 0.2)} />
          </>
        ) : (
          <G x={CX} y={860} s={popAt(t, tp)}><Ink d="M-60 0 h120 M30 -40 l40 40 l-40 40" width={12} color={ACCENT} /></G>
        )}
        {t >= ta && <Grid t={t} ta={ta} icons={icons} />}
      </Cam>
      <Screen>
        <KTitle text={t < ta ? "un seul signe" : "ils s'accumulent"} t={t} at={t < ta ? 0.05 : ta} y={320} size={125} highlight="accumulent" />
      </Screen>
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} at={ta + i * 0.18} file="pop2.wav" volume={0.4} />
      ))}
      <Sfx at={tp} file="ding2.wav" volume={0.45} />
    </>
  );
};
const popAt = (t: number, at: number) => (t < at ? 0 : Math.min(1, (t - at) / 0.12));
const Grid = ({ t, ta, icons }: { t: number; ta: number; icons: { x: number; y: number; I: React.FC }[] }) => (
  <>
    {icons.map((c, i) => (
      <G key={i} x={c.x} y={c.y} s={popAt(t, ta + i * 0.18)}>
        <c.I />
      </G>
    ))}
  </>
);

// 9 — The earlier you consult, the more treatment helps
const S9 = () => {
  const t = useT();
  const tt = wt(8, "traitement") - 0.1;
  const h1 = tween(t, [tt, tt + 0.5], [0, 380]);
  const h2 = tween(t, [tt + 0.2, tt + 0.7], [0, 180]);
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.06])}>
        <Ink d="M160 1080 H920" width={8} />
        <rect x={280} y={1080 - h1} width={180} height={h1} fill={ACCENT} stroke={INK} strokeWidth={7} />
        <rect x={620} y={1080 - h2} width={180} height={h2} fill={PAPER} stroke={INK} strokeWidth={7} />
        <Label x={370} y={1150} text="tôt" size={70} color={ACCENT} o={draw(t, 0.1, 0.2)} />
        <Label x={710} y={1150} text="tard" size={70} o={draw(t, 0.3, 0.2)} />
        <Burst x={370} y={1080 - h1} t={t} at={tt + 0.5} r={120} stars color={ACCENT} seed="s9" />
      </Cam>
      <Screen>
        <KTitle text="consulter tôt" t={t} at={0.05} y={320} size={140} highlight="tôt" />
      </Screen>
      <Sfx at={tt} file="riser.wav" volume={0.3} />
      <Sfx at={tt + 0.5} file="ding3.wav" volume={0.45} />
    </>
  );
};

// 10 — A GP can be the first door
const S10 = () => {
  const t = useT();
  const tp = wt(9, "porte") - 0.15;
  const open = tween(t, [tp, tp + 0.5], [0, 1]);
  return (
    <>
      <Cam z={punch(t, 0.025)}>
        <G x={380} y={820} s={1.5}><Door open={open} /></G>
        <G x={790} y={840} s={usePop(0.2, 9) * 1.1}><Doctor /></G>
        <Label x={790} y={1060} text="médecin généraliste" size={56} o={draw(t, 0.4, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="première porte" t={t} at={0.05} y={320} size={140} />
      </Screen>
      <Sfx at={0.2} file="pop.wav" volume={0.4} />
      <Sfx at={tp} file="creak.wav" volume={0.45} />
      <Sfx at={tp + 0.3} file="chime.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShot duration={VO.duration} start={S[10].start} tq={wt(10, "signes") - 0.1} seed="s11" />;

export const SIGNES_SECONDS = VO.duration + TAIL;
export const ShortSignes = () => (
  <VoShort
    VO={VO}
    voice="vo-signes.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["jamais", "lendemain", "discrets", "mois", "isole", "amis", "baissent", "sommeil", "mefiant", "piege", "crise", "accumulent", "durent", "parler", "tot", "porte", "signes"]}
    shots={[
      { C: S1, e: "none" }, { C: S2, e: "whipL" }, { C: S3, e: "whipR" }, { C: S4, e: "drop" }, { C: S5, e: "zoom" }, { C: S6, e: "whipL" },
      { C: S7, e: "punch" }, { C: S8, e: "zoom" }, { C: S9, e: "drop" }, { C: S10, e: "whipR" }, { C: S11, e: "zoom" },
    ]}
  />
);
