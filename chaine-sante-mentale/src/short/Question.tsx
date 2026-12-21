// Short viral n° 1 « Oser la question du suicide » (Vrai / Faux). Script et hooks A/B : vo/question.txt.
// Modèle à copier pour les suivants : aucun texte dans les plans, une métaphore par phrase, plan 1 complet dès l'image 0.
import React from "react";
import { ACCENT, Cam, Ink, INK, tween, usePop, useT } from "../film2/kit2";
import { Body, G, HEART, Head, Lamp, Tangle } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Bulb } from "./vkit";
import { Mark, Phone, VOData } from "./voshort";
import { Bubble, Cross, Cup, Envelope, Moon, Waves } from "./vicons";
import { Shield } from "./depkit";
import { Spot } from "./premium";
import { CX, Reveal, ViralShort, viralSeconds, word } from "./viral";
import VA from "../data/question-a.vo.json";
import VB from "../data/question-b.vo.json";

const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);
const Sunny = () => <Ink d="M-46 0 a46 46 0 1 0 92 0 a46 46 0 1 0 -92 0 M0 -74 v-30 M0 74 v30 M-74 0 h-30 M74 0 h30 M-52 -52 l-22 -22 M52 52 l22 22 M52 -52 l22 -22 M-52 52 l-22 22" width={8} />;

/** Bulle avec un signe bien centré. */
const Say = ({ text, tail = -1 }: { text: string; tail?: number }) => (
  <g><Bubble text="" w={240} tail={tail} /><g transform={`translate(0 ${text === "…" ? -34 : -4})`}><Mark text={text} size={130} color={INK} /></g></g>
);

const build = (VO: VOData, variant: "A" | "B", tKey: number): { C: React.FC; r: Reveal }[] => {
  const w = (i: number, m: string) => word(VO, i, m) - 0.15;

  // Accroche A : l'ampoule (« l'idée ») au-dessus de l'autre est barrée. Accroche B : « … » devient « ? », Plume ose.
  const S1 = () => {
    const t = useT();
    const asked = variant === "B" ? ease(t, tKey, 0.3) : 0;
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.06])}>
          <Spot y={1130} r={520} shadowY={1365} />
          <G x={270} y={1180} s={1.45}><Head eyes="open" brows="worried" mouth="o" look={[7, 0]} sweat={1} /></G>
          <G x={810} y={1180} s={1.45}><Head eyes="open" brows="worried" mouth="flat" look={[-7, 0]} /></G>
          <G x={300} y={700} s={1.3 + 0.18 * asked * (1 - asked) * 4}><Say text={variant === "A" || asked > 0.5 ? "?" : "…"} /></G>
          {variant === "A" && <G x={810} y={710} s={1.4}><Bulb /></G>}
          {variant === "A" && <G x={810} y={710}><Cross p={ease(t, tKey, 0.3)} size={150} /></G>}
        </Cam>
        <Sfx at={tKey} file="pop2.wav" volume={0.35} />
      </>
    );
  };
  const S2 = () => {
    const t = useT();
    const a = w(1, "pousse");
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Spot y={990} r={480} shadowY={1370} />
          <G x={CX} y={1000} s={2.7 * usePop(0.1, 13)}><Shield /></G>
          <G x={CX} y={560 - 40 * ease(t, a, 0.5)} o={ease(t, a)} s={0.9}><Ink d={HEART} color={ACCENT} fill={ACCENT} width={8} /></G>
        </Cam>
        <Sfx at={a} file="ding1.wav" volume={0.3} />
      </>
    );
  };
  // L'angoisse (la pelote) se dénoue, le visage se détend.
  const S3 = () => {
    const t = useT();
    const a = w(2, "baisser");
    const calm = t > a + 0.35;
    return (
      <>
        <Cam z={tween(t, [0, 2.6], [1.06, 1])}>
          <Spot y={1130} r={440} shadowY={1370} />
          <G x={CX} y={620} s={1.1} o={1 - ease(t, a + 0.2, 0.4)}><Tangle p={1 - 0.99 * ease(t, a - 0.5, 1.1)} /></G>
          <G x={CX} y={1140} s={1.9}><Head eyes="open" brows={calm ? "relaxed" : "worried"} mouth={calm ? "smile" : "wavy"} /></G>
        </Cam>
        <Sfx at={a} file="chime.wav" volume={0.3} />
      </>
    );
  };
  // Un moment calme : deux tasses, une lampe, puis la question.
  const S4 = () => {
    const t = useT();
    const q = w(3, "penses");
    return (
      <>
        <Cam z={tween(t, [0, 5], [1, 1.07])}>
          <G x={CX} y={860} s={1.05}><Lamp on={ease(t, 0.15, 0.6)} /></G>
          <G x={235} y={1010} s={1.3}><Head eyes="open" brows="relaxed" mouth={t > q ? "o" : "smile"} look={[7, 0]} /></G>
          <G x={845} y={1010} s={1.3}><Head eyes="open" brows="worried" mouth="flat" look={[-7, 0]} /></G>
          <Ink d="M190 1382 H890" width={9} />
          <G x={370} y={1320} s={0.9}><Cup /></G>
          <G x={710} y={1320} s={0.9}><Cup /></G>
          <G x={225} y={700} s={0.85 * usePop(q, 12)}><Say text="?" /></G>
        </Cam>
        <Sfx at={0.15} file="click.wav" volume={0.35} />
        <Sfx at={q} file="pop.wav" volume={0.35} />
      </>
    );
  };
  // Écouter : l'autre parle (gribouillis), Plume se tait, le cœur apparaît.
  const S5 = () => {
    const t = useT();
    const h = w(4, "juger");
    return (
      <>
        <Cam z={tween(t, [0, 3.2], [1, 1.05])}>
          <Spot y={1130} r={520} shadowY={1365} />
          <G x={270} y={1180} s={1.5}><Head eyes="open" brows="relaxed" mouth="smile" look={[8, 0]} /></G>
          <G x={810} y={1180} s={1.4}><Head eyes="open" brows="worried" mouth="wavy" look={[-7, 0]} /></G>
          <G x={760} y={690} s={1.2 * usePop(0.2, 12)}>
            <Bubble text="" w={330} tail={1} />
            <Ink d="M-120 -20 q20 -26 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 M-120 24 q20 -26 40 0 t40 0 t40 0" p={ease(t, 0.35, 1.4)} width={6} />
          </G>
          <G x={270} y={740} s={1.15 * usePop(h, 12)}><Ink d={HEART} color={ACCENT} fill={ACCENT} width={8} /></G>
        </Cam>
        <Sfx at={h} file="pop.wav" volume={0.3} />
      </>
    );
  };
  // Appeler ensemble, jour et nuit.
  const S6 = () => {
    const t = useT();
    const j = w(5, "jour");
    const n = w(5, "nuit");
    return (
      <>
        <Cam z={tween(t, [0, 4], [1, 1.05])}>
          <Spot y={860} r={460} />
          <G x={CX} y={800} s={1.25 * usePop(0.1, 13)} r={Math.sin(t * 16) * (t < 1.4 ? 2.5 : 0)}>
            <Phone><g transform="translate(0 0) scale(1.1)"><Ink d={HEART} color={ACCENT} fill={ACCENT} width={8} /></g></Phone>
          </G>
          <G x={CX + 165} y={800} s={1.0}><Waves t={t} p={ease(t, 0.3)} /></G>
          <G x={CX - 165} y={800} s={1.0}><Waves t={t} side={-1} p={ease(t, 0.3)} /></G>
          <G x={190} y={510} s={0.95 * usePop(j, 12)}><Sunny /></G>
          <G x={885} y={510} s={0.95 * usePop(n, 12)}><Moon /></G>
          <G x={270} y={1290} s={1.1}><Head eyes="open" brows="relaxed" mouth="flat" look={[6, -5]} /></G>
          <G x={810} y={1290} s={1.1}><Head eyes="open" brows="relaxed" mouth="flat" look={[-6, -5]} /></G>
        </Cam>
        <Sfx at={0.2} file="pulse.wav" volume={0.25} />
        <Sfx at={j} file="ding1.wav" volume={0.25} />
        <Sfx at={n} file="ding2.wav" volume={0.25} />
      </>
    );
  };
  // Partager : l'enveloppe passe de l'un à l'autre.
  const S7 = () => {
    const t = useT();
    const k = ease(t, 0.25, 1.2);
    const got = k > 0.97;
    return (
      <>
        <Cam z={tween(t, [0, 3.2], [1, 1.04])}>
          <Spot y={1130} r={520} shadowY={1365} />
          <G x={260} y={1180} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" look={[7, 0]} /></G>
          <G x={820} y={1180} s={1.4}><Head eyes="open" brows={got ? "relaxed" : "worried"} mouth={got ? "smile" : "flat"} look={[-7, 0]} /></G>
          <G x={270 + 540 * k} y={800 - Math.sin(k * Math.PI) * 210} r={-8 + 16 * k} s={1.2}><Envelope /></G>
        </Cam>
        <Sfx at={0.25} file="whoosh.wav" volume={0.25} />
        <Sfx at={1.4} file="ding3.wav" volume={0.3} />
      </>
    );
  };
  // L'hésitation : même place que le plan 1, pour que la boucle soit douce.
  const S8 = () => {
    const t = useT();
    return (
      <Cam z={tween(t, [0, 2.4], [1.12, 1])}>
        <Spot y={1000} r={460} shadowY={1400} />
        <G x={CX - 60} y={830} s={1.15}>
          <Body />
          <Head eyes="open" brows="worried" mouth="wavy" look={[Math.sin(t * 3) * 7, 0]} sweat={1} />
        </G>
        <G x={CX + 230} y={600} s={1.2 * usePop(0.25, 12)}><Say text="…" /></G>
      </Cam>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "top" },
    { C: S5, r: "diag" }, { C: S6, r: "corner" }, { C: S7, r: "bottom" }, { C: S8, r: "circle" },
  ];
};

const SA = build(VA, "A", word(VA, 0, "idée") - 0.1);
const SB = build(VB, "B", word(VB, 0, "Pose-la") - 0.1);
export const QUESTIONA_SECONDS = viralSeconds(VA);
export const QUESTIONB_SECONDS = viralSeconds(VB);
export const ShortQuestionA = () => <ViralShort VO={VA} shots={SA} voice="vo-question-a.mp3" music="musique-question-a.mp3" bandeau="toujours" />;
export const ShortQuestionB = () => <ViralShort VO={VB} shots={SB} voice="vo-question-b.mp3" music="musique-question-b.mp3" bandeau="toujours" />;
