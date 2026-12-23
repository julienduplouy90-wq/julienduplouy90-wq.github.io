// Short viral « 3 phrases à ne jamais dire ». Script et hooks A/B : vo/jamaisdire.txt.
// Aucun texte dans les plans, une métaphore par phrase, plan 1 complet dès l'image 0.
import React from "react";
import { ACCENT, Cam, GREY, Ink, PAPER, tween, usePop, useT, circle } from "../film2/kit2";
import { Body, G, Head, Tangle } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Check, Cross, Doctor, Waves } from "./vicons";
import { PillBottle, RainCloud } from "./vkit";
import { Phone } from "./voshort";
import { Spot } from "./premium";
import { ease, Heart, Say, Talks, Plane, Boulder, Umbrella, Megaphone } from "./viralkit";
import { VOData } from "./voshort";
import { CX, Reveal, ViralShort, viralSeconds, word } from "./viral";
import VA from "../data/jamaisdire-a.vo.json";
import VB from "../data/jamaisdire-b.vo.json";

const build = (VO: VOData, variant: "A" | "B", tKey: number): { C: React.FC; r: Reveal }[] => {
  const w = (i: number, m: string) => word(VO, i, m) - 0.15;

  // A : « ça va passer », le nuage dans la bulle, barré. B : on croit rassurer, on ne voit plus la taille de sa peine.
  const S1 = () => {
    const t = useT();
    const k = ease(t, tKey, 0.4);
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.06])}>
          <Spot y={1130} r={520} shadowY={1375} />
          <G x={270} y={1190} s={1.45}><Head eyes="open" brows="relaxed" mouth="smile" look={[7, 0]} /></G>
          <G x={810} y={1190} s={1.45}><Head eyes="open" brows="worried" mouth={variant === "B" && k > 0.5 ? "wavy" : "flat"} look={[-7, variant === "B" ? 5 : 0]} /></G>
          {variant === "A" ? (
            <>
              <G x={400} y={690} s={1.45}><Talks w={330}><G x={-62} y={20} s={0.5}><RainCloud p={0.999} /></G><Ink d="M55 0 h75 m-26 -24 l26 24 l-26 24" width={8} /></Talks></G>
              <G x={400} y={690}><Cross p={k} size={230} /></G>
            </>
          ) : (
            <>
              <G x={285} y={700} s={1.25}><Talks w={220}><G y={2} s={0.62}><Heart /></G></Talks></G>
              <G x={810} y={760} s={1.05 - 0.78 * k}><Tangle width={7 + 8 * k} /></G>
            </>
          )}
        </Cam>
        <Sfx at={tKey} file={variant === "A" ? "pop2.wav" : "deflate.wav"} volume={0.3} />
      </>
    );
  };
  // L'iceberg : on n'en voit que la pointe.
  const S2 = () => {
    const t = useT();
    const a = w(1, "vraie");
    return (
      <>
        <Cam z={tween(t, [0, 2.8], [1.05, 1])}>
          <Ink d="M430 770 L520 600 L590 660 L660 770 z" width={9} fill={PAPER} />
          <g opacity={ease(t, a, 0.4)}><Ink d="M400 795 L300 960 L380 1180 L540 1390 L720 1200 L800 980 L690 795 z" width={10} fill="#dcd4c4" /><Ink d="M470 900 l60 130 l-40 120 M640 880 l-40 110" width={9} /></g>
          <Ink d={`M100 780 q55 ${-26 + 10 * Math.sin(t * 4)} 110 0 t110 0 t110 0 t110 0 t110 0 t110 0 t110 0 t110 0`} width={10} />
          <G x={240} y={580} s={1.0}><Head eyes="open" brows={t > a ? "worried" : "none"} mouth={t > a ? "o" : "flat"} look={[8, t > a ? 8 : 0]} /></G>
        </Cam>
        <Sfx at={a} file="subboom.wav" volume={0.25} />
      </>
    );
  };
  // « Bouge-toi, secoue-toi » : un mégaphone face à quelqu'un d'enchaîné.
  const S3 = () => {
    const t = useT();
    const a = w(2, "bouge"), s = w(2, "secoue");
    const sh = t > s && t < s + 0.6 ? Math.sin(t * 60) * 12 : 0;
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Ink d="M120 1385 H960" width={9} />
          <G x={285} y={800} s={1.4 * usePop(0.25, 12)} r={-4}><Megaphone /></G>
          <G x={420} y={800} o={ease(t, a, 0.15)}><Waves t={t} color={ACCENT} /></G>
          <G x={770 + sh} y={870} s={1.06}><Body /><Head eyes="open" brows="worried" mouth="wavy" look={[-7, 0]} sweat={1} /></G>
          <Ink d="M735 1372 q-40 -40 -80 -14 t-80 0 t-80 0" width={9} />
          <Ink d={circle(420, 1310, 72)} width={9} fill="#dcd4c4" />
        </Cam>
        <Sfx at={a} file="whip.wav" volume={0.22} />
        <Sfx at={s} file="glitch.wav" volume={0.15} />
      </>
    );
  };
  // Ce n'est pas la volonté qui manque : le rocher est énorme.
  const S4 = () => {
    const t = useT();
    const push = 14 * Math.sin(t * 5);
    return (
      <>
        <Cam z={tween(t, [0, 2.6], [1, 1.06])}>
          <Ink d="M100 1400 L980 960" width={11} />
          <G x={690 + push} y={890 - push / 2} s={1.45 * usePop(0.05, 14)} r={push / 3}><Boulder /></G>
          <G x={290 + push} y={890 - push / 2} s={0.8} r={14}><Ink d="M0 100 V330 M0 330 L-60 400 L-110 490 M0 330 L70 390 L50 480 M0 170 L150 120 M0 190 L150 190" width={10} /><Head eyes="closed" brows="worried" mouth="wavy" sweat={1} /></G>
        </Cam>
        <Sfx at={0.2} file="thump.wav" volume={0.25} />
      </>
    );
  };
  // Le traitement : on ne l'arrête pas sur un conseil, on en parle au médecin.
  const S5 = () => {
    const t = useT();
    const a = w(4, "médicaments"), d = w(4, "c'est"), m = w(4, "médecin");
    const k = ease(t, d, 0.6);
    return (
      <>
        <Cam z={tween(t, [0, 4.4], [1, 1.05])}>
          <Spot y={1040} r={500} shadowY={1375} />
          <G x={CX - 230 * k} y={1010 + 60 * k} s={2.3 - 0.6 * k}><PillBottle variant={1} /></G>
          <G x={CX} y={1010} o={1 - ease(t, d, 0.2)}><Cross p={ease(t, a, 0.3)} size={300} /></G>
          <G x={780} y={1120} s={1.65 * usePop(d + 0.35, 13)}><Doctor /></G>
          <G x={CX} y={620} s={1.5 * usePop(m, 12)}><Check p={ease(t, m + 0.1, 0.25)} /></G>
        </Cam>
        <Sfx at={a} file="pop2.wav" volume={0.3} />
        <Sfx at={m} file="ding1.wav" volume={0.3} />
      </>
    );
  };
  // Être là : un parapluie pour deux.
  const S6 = () => {
    const t = useT();
    const a = w(5, "là"), q = w(5, "t'aiderait");
    const u = usePop(a, 12);
    return (
      <>
        <Cam z={tween(t, [0, 4], [1, 1.05])}>
          {Array.from({ length: 14 }, (_, i) => {
            const x = 110 + i * 66, c = (t * 1.3 + i * 0.37) % 1, dry = u > 0.5 && x > 230 && x < 850;
            const y = 400 + c * (dry ? 100 : 850);
            return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={0.75 * (1 - c * 0.6)} />;
          })}
          <Spot y={1160} r={440} shadowY={1390} />
          <G x={CX} y={830} s={1.35 * u}><Umbrella /></G>
          <G x={350} y={1220} s={1.3}><Head eyes="open" brows="relaxed" mouth={t > q ? "o" : "smile"} look={[7, 0]} /></G>
          <G x={750} y={1220} s={1.3}><Head eyes="open" brows={t > a + 0.4 ? "relaxed" : "worried"} mouth={t > a + 0.4 ? "smile" : "flat"} look={[-7, 0]} /></G>
          <G x={300} y={970} s={0.72 * usePop(q, 12)}><Say text="?" /></G>
        </Cam>
        <Sfx at={a} file="puff.wav" volume={0.3} />
        <Sfx at={q} file="pop.wav" volume={0.3} />
      </>
    );
  };
  // L'avion en papier part du téléphone.
  const S7 = () => {
    const t = useT();
    const k = ease(t, 0.3, 1.1);
    return (
      <>
        <Cam z={tween(t, [0, 2.4], [1, 1.04])}>
          <Spot y={1100} r={520} shadowY={1390} />
          <G x={270} y={1130} s={1.15}><Phone><Heart /></Phone></G>
          <G x={810} y={1180} s={1.45}><Head eyes="open" brows="relaxed" mouth={k > 0.95 ? "smile" : "flat"} look={[-6, -6]} /></G>
          <G x={330 + 470 * k} y={800 - 60 * k - Math.sin(k * Math.PI) * 200} r={-10 + 28 * k} s={1.05}><Plane /></G>
        </Cam>
        <Sfx at={0.3} file="whoosh.wav" volume={0.25} />
        <Sfx at={1.4} file="ding3.wav" volume={0.28} />
      </>
    );
  };
  // Prêt à aider, on cherche ses mots.
  const S8 = () => {
    const t = useT();
    return (
      <Cam z={tween(t, [0, 2], [1.1, 1])}>
        <Spot y={1000} r={460} shadowY={1400} />
        <G x={CX - 90} y={840} s={1.13}><Body armsUp={0.6} /><Head eyes="open" brows="relaxed" mouth="flat" look={[7, -4]} /></G>
        <G x={CX + 95} y={1040} s={0.95 * usePop(0.1, 12)}><Heart /></G>
        <G x={CX + 215} y={620} s={1.2 * usePop(0.4, 12)}><Say text="…" /></G>
      </Cam>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "corner" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" }, { C: S7, r: "bottom" }, { C: S8, r: "circle" },
  ];
};

const SA = build(VA, "A", word(VA, 0, "passer") - 0.1);
const SB = build(VB, "B", word(VB, 0, "minimises") - 0.1);
export const JAMAISDIREA_SECONDS = viralSeconds(VA);
export const JAMAISDIREB_SECONDS = viralSeconds(VB);
export const ShortJamaisDireA = () => <ViralShort VO={VA} shots={SA} voice="vo-jamaisdire-a.mp3" music="musique-jamaisdire-a.mp3" />;
export const ShortJamaisDireB = () => <ViralShort VO={VB} shots={SB} voice="vo-jamaisdire-b.mp3" music="musique-jamaisdire-b.mp3" />;
