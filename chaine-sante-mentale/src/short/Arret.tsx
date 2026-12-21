// Short viral « Arrêter ses antidépresseurs ». Script et hooks A/B : vo/arret.txt.
// Aucun texte dans les plans, une métaphore par phrase, plan 1 complet dès l'image 0.
import React from "react";
import { Cam, GREY, Ink, tween, usePop, useT, circle } from "../film2/kit2";
import { Body, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Cross, Doctor } from "./vicons";
import { Capsule, PillBottle, RainCloud } from "./vkit";
import { House } from "./depkit";
import { Spot } from "./premium";
import { ease, Heart, Sunny, Talks, Memo, Grid, Bin, Spiral } from "./viralkit";
import { VOData } from "./voshort";
import { CX, Reveal, ViralShort, viralSeconds, word } from "./viral";
import VA from "../data/arret-a.vo.json";
import VB from "../data/arret-b.vo.json";

const Dose = ({ x, y, s, at }: { x: number; y: number; s: number; at: number }) => <G x={x} y={y} s={s * usePop(at, 12)} r={-18}><Capsule /></G>;

const build = (VO: VOData, variant: "A" | "B", tKey: number): { C: React.FC; r: Reveal }[] => {
  const w = (i: number, m: string) => word(VO, i, m) - 0.15;

  // A : la boîte au-dessus de la poubelle, barrée. B : il manquait quelqu'un, le médecin.
  const S1 = () => {
    const t = useT();
    const k = ease(t, tKey, 0.3);
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Spot y={1120} r={520} shadowY={1385} />
          <G x={270} y={1190} s={1.45}><Head eyes="open" brows="relaxed" mouth="smile" look={[7, 0]} /></G>
          <G x={270} y={680} s={1.05}><Sunny /></G>
          {variant === "A" ? (
            <>
              <G x={800} y={1200} s={1.35}><Bin /></G>
              <G x={790} y={730 + 60 * ease(t, 0.3, Math.max(0.5, tKey - 0.4))} s={1.2} r={24}><PillBottle variant={1} /></G>
              <G x={800} y={1000}><Cross p={k} size={230} /></G>
            </>
          ) : (
            <>
              <G x={810} y={690} s={1.25}><PillBottle variant={1} /></G>
              <circle cx={810} cy={1190} r={145} fill="none" stroke={GREY} strokeWidth={8} strokeDasharray="26 26" opacity={1 - k} />
              <G x={810} y={1190} s={1.45 * k}><Doctor /></G>
            </>
          )}
        </Cam>
        <Sfx at={tKey} file="pop2.wav" volume={0.35} />
      </>
    );
  };
  // Il fait meilleur, mais l'abri est encore loin.
  const S2 = () => {
    const t = useT();
    const c = ease(t, w(1, "encore") - 0.3, 0.8);
    return (
      <>
        <Cam z={tween(t, [0, 2.4], [1, 1.04])}>
          <Ink d="M100 1385 H980" width={9} />
          <G x={810} y={1240} s={1.15}><House /></G>
          <G x={250 + 60 * ease(t, 0, 2.2)} y={890} s={1.02}><Body walk={t * 8} /><Head eyes="open" brows={c > 0.5 ? "worried" : "relaxed"} mouth={c > 0.5 ? "flat" : "smile"} look={[c > 0.5 ? 6 : 8, c > 0.5 ? -7 : 0]} /></G>
          <G x={240} y={540} s={0.95}><Sunny /></G>
          <G x={1000 - 290 * c} y={590} s={1.35} o={c}><RainCloud t={t} /></G>
        </Cam>
        <Sfx at={w(1, "encore")} file="drone.wav" volume={0.12} />
      </>
    );
  };
  // Le nuage revient.
  const S3 = () => {
    const t = useT();
    const k = ease(t, w(2, "revenir") - 0.4, 0.8);
    return (
      <>
        <Cam z={tween(t, [0, 2.2], [1, 1.06])}>
          <Spot y={1130} r={480} shadowY={1390} />
          <G x={CX} y={1190} s={1.75}><Head eyes="open" brows={k > 0.6 ? "worried" : "relaxed"} mouth={k > 0.6 ? "wavy" : "smile"} look={[7 * (1 - k), -7]} /></G>
          <G x={1300 - 760 * k} y={640} s={2.0}><RainCloud t={t} /></G>
        </Cam>
        <Sfx at={w(2, "revenir") - 0.3} file="whoosh.wav" volume={0.28} />
      </>
    );
  };
  // Douze mois : les six premiers en jaune, puis jusqu'à douze.
  const S4 = () => {
    const t = useT();
    const a = w(3, "six"), b = w(3, "douze");
    const on = Math.floor(6 * ease(t, a - 0.5, 0.6) + 6 * ease(t, b, 0.8) + 0.001);
    return (
      <>
        <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
          <G x={CX} y={790}><Grid cols={4} rows={3} cell={165} on={on} soft={6} /></G>
          <G x={CX} y={1275} s={1.25}><Head eyes="open" brows="relaxed" mouth="smile" look={[0, -8]} /></G>
        </Cam>
        <Sfx at={a} file="tick.wav" volume={0.28} />
        <Sfx at={b} file="ding1.wav" volume={0.25} />
      </>
    );
  };
  // La dose descend, marche après marche.
  const S5 = () => {
    const t = useT();
    const a = w(4, "baisse");
    const steps = [a - 0.6, a, w(4, "sur"), w(4, "semaines")];
    const pos = steps.reduce((n, s, i) => (i ? n + ease(t, s, 0.35) : n), 0);
    const hop = Math.abs(Math.sin((pos % 1) * Math.PI)) * 60;
    return (
      <>
        <Cam z={tween(t, [0, 3.4], [1, 1.03])}>
          <Ink d="M110 910 H330 V1065 H550 V1220 H770 V1375 H980" width={11} />
          <G x={220 + 220 * pos} y={822 + 155 * pos - hop} s={0.84}><Head eyes="open" brows="relaxed" mouth="smile" look={[6, 5]} /></G>
          {[0, 1, 2, 3].map((i) => <Dose key={i} x={[300, 510, 715, 905][i]} y={[560, 700, 860, 1030][i]} s={[2.0, 1.5, 1.05, 0.65][i]} at={steps[i]} />)}
        </Cam>
        {steps.map((s, i) => <Sfx key={i} at={Math.max(0, s)} file="tick.wav" volume={0.28} />)}
      </>
    );
  };
  // Côte à côte.
  const S6 = () => {
    const t = useT();
    return (
      <>
        <Cam z={tween(t, [0, 1.8], [1, 1.05])}>
          <Ink d="M110 1395 H970" width={9} />
          <G x={340} y={850} s={1.12}><Body walk={t * 8} /><Head eyes="open" brows="relaxed" mouth="smile" look={[7, 0]} /></G>
          <G x={740} y={850} s={1.12}><Body walk={t * 8 + 0.6} /><Doctor /></G>
          <G x={CX} y={600} s={0.9 * usePop(w(5, "médecin"), 12)}><Heart /></G>
        </Cam>
        <Sfx at={w(5, "médecin")} file="ding1.wav" volume={0.25} />
      </>
    );
  };
  // Un effet gênant (la spirale) : on le dit au médecin.
  const S7 = () => {
    const t = useT();
    const d = w(6, "Dis");
    const k = ease(t, d, 0.6);
    return (
      <>
        <Cam z={tween(t, [0, 3.4], [1, 1.04])}>
          <Spot y={1140} r={520} shadowY={1390} />
          <G x={270} y={1200} s={1.45}><Head eyes="open" brows={k > 0.9 ? "relaxed" : "worried"} mouth={k > 0.9 ? "smile" : "wavy"} look={[k > 0.2 ? 8 : 0, k > 0.2 ? 0 : -7]} /></G>
          <G x={810} y={1200} s={1.45 * usePop(d - 0.15, 13)}><Doctor /></G>
          <G x={270 + 150 * k} y={740} s={1.4}><g opacity={k}><Talks w={240} /></g><G x={-8 * k} s={1.5 - 0.6 * k}><Spiral t={t} /></G></G>
        </Cam>
        <Sfx at={0.2} file="whisper.wav" volume={0.15} />
        <Sfx at={d} file="pop.wav" volume={0.3} />
      </>
    );
  };
  // Le mémo attend le jour où le soleil se lève.
  const S8 = () => {
    const t = useT();
    const k = ease(t, w(7, "jour"), 0.9);
    return (
      <>
        <Cam z={tween(t, [0, 2.6], [1.05, 1])}>
          <circle cx={740} cy={700} r={380} fill="url(#halo2)" opacity={k} />
          <clipPath id="horizon"><rect x={0} y={0} width={1080} height={1026} /></clipPath>
          <g clipPath="url(#horizon)"><G x={740} y={1210 - 500 * k} s={1.5}><Sunny /></G></g>
          <Ink d="M90 1030 H990" width={9} />
          <G x={290} y={795} s={1.2} r={-3}><Memo saved={ease(t, 0.35, 0.3)} /></G>
          <G x={CX} y={1240} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" look={[0, -8]} /></G>
        </Cam>
        <Sfx at={0.4} file="stamp.wav" volume={0.25} />
        <Sfx at={w(7, "jour")} file="chime.wav" volume={0.25} />
      </>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "top" }, { C: S4, r: "diag" }, { C: S5, r: "corner" }, { C: S6, r: "bottom" }, { C: S7, r: "corner" }, { C: S8, r: "circle" },
  ];
};

const SA = build(VA, "A", word(VA, 0, "erreur") - 0.1);
const SB = build(VB, "B", word(VB, 0, "seul") - 0.1);
export const ARRETA_SECONDS = viralSeconds(VA);
export const ARRETB_SECONDS = viralSeconds(VB);
export const ShortArretA = () => <ViralShort VO={VA} shots={SA} voice="vo-arret-a.mp3" music="musique-arret-a.mp3" />;
export const ShortArretB = () => <ViralShort VO={VB} shots={SB} voice="vo-arret-b.mp3" music="musique-arret-b.mp3" />;
