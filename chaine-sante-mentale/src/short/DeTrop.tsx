// Short viral « Se croire de trop ». Script et hooks A/B : vo/detrop.txt.
// Aucun texte dans les plans, une métaphore par phrase, plan 1 complet dès l'image 0.
import React from "react";
import { ACCENT, Cam, Ink, PAPER, tween, usePop, useT, circle } from "../film2/kit2";
import { Body, G, Head, Tangle } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Door, Envelope, Moon, Waves } from "./vicons";
import { RainCloud } from "./vkit";
import { Phone } from "./voshort";
import { Spot } from "./premium";
import { ease, Heart, Say, Talks, Scribble, Frame, Plane, Boulder } from "./viralkit";
import { VOData } from "./voshort";
import { CX, Reveal, ViralShort, viralSeconds, word } from "./viral";
import VA from "../data/detrop-a.vo.json";
import VB from "../data/detrop-b.vo.json";

const build = (VO: VOData, variant: "A" | "B", tKey: number): { C: React.FC; r: Reveal }[] => {
  const w = (i: number, m: string) => word(VO, i, m) - 0.15;

  // A : la dépression, un nuage qui murmure ; Plume rapetisse. B : pas de réponse, puis le « ? » laisse place au cœur.
  const S1 = () => {
    const t = useT();
    const k = ease(t, tKey, 0.4);
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.06])}>
          {variant === "A" ? (
            <>
              <Spot y={1130} r={480} shadowY={1390} />
              <G x={CX} y={1215 + 45 * k} s={1.6 - 0.45 * k}><Head eyes="open" brows="worried" mouth="flat" look={[0, -7]} /></G>
              <G x={CX} y={620} s={2 + 0.25 * k}><RainCloud p={0.999} /></G>
              <G x={CX} y={760} s={1.25} r={90}><Waves t={t} color={ACCENT} /></G>
            </>
          ) : (
            <>
              <Spot y={1000} r={520} shadowY={1390} />
              <G x={330} y={960} s={1.75}><Phone>{[-90, 10].map((y) => <G key={y} x={18} y={y} s={0.62}><Frame w={230} h={110}><Scribble n={1} w={4} /></Frame></G>)}</Phone></G>
              <G x={810} y={1180} s={1.4}><Head eyes="open" brows="worried" mouth="flat" look={[-8, -5]} /></G>
              <G x={800} y={720} s={1.1} o={1 - k}><Say text="?" tail={1} /></G>
              <G x={800} y={720} s={1.3 * k}><Heart /></G>
            </>
          )}
        </Cam>
        <Sfx at={tKey} file="pop2.wav" volume={0.3} />
      </>
    );
  };
  // Côté proches : une porte fermée, les lettres s'entassent.
  const S2 = () => {
    const t = useT();
    const times = [0.5, w(1, "message"), w(1, "sans")];
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Ink d="M110 1385 H970" width={9} />
          <G x={700} y={960} s={2.3}><Door /></G>
          <G x={260} y={860} s={1.08}><Body /><Head eyes="open" brows="worried" mouth="flat" look={[8, 3]} /></G>
          {times.map((a, i) => {
            const k = ease(t, a, 0.3);
            return <G key={i} x={[620, 780, 700][i]} y={[1335, 1340, 1262][i] - 260 * (1 - k)} s={0.68} r={[-7, 9, -3][i]} o={k}><Envelope /></G>;
          })}
        </Cam>
        {times.map((a, i) => <Sfx key={i} at={a + 0.2} file="page.wav" volume={0.22} />)}
      </>
    );
  };
  // Derrière : un poids énorme sur la tête.
  const S3 = () => {
    const t = useT();
    const a = w(2, "énorme");
    const k = ease(t, a, 0.5);
    return (
      <>
        <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
          <Spot y={1150} r={440} shadowY={1395} />
          <G x={CX} y={980 - 245 * k} s={(0.75 + 1.05 * k) * usePop(w(2, "culpabilité"), 13)}><Boulder /></G>
          <G x={CX} y={1215 + 25 * k} s={1.45}><Head eyes={k > 0.5 ? "closed" : "open"} brows="worried" mouth="wavy" look={[0, -7]} sweat={k > 0.5 ? 1 : 0} /></G>
        </Cam>
        <Sfx at={a} file="thump.wav" volume={0.35} />
      </>
    );
  };
  // On écrit, on efface.
  const S4 = () => {
    const t = useT();
    const a = w(3, "écrit"), b = w(3, "efface"), c = w(3, "embêter");
    return (
      <>
        <Cam z={tween(t, [0, 3.3], [1, 1.05])}>
          <G x={CX} y={760} s={1.6 * usePop(0.02, 14)}><Phone><Scribble n={3} w={4} p={ease(t, a, 0.5) * (1 - ease(t, b, 0.6))} /></Phone></G>
          <G x={250} y={1275} s={1.2}><Head eyes="open" brows="worried" mouth={t > c ? "wavy" : "flat"} look={[7, -7]} /></G>
          <G x={620} y={1255} s={1.1 * usePop(c, 12)}><Talks w={240}><G y={2} s={0.36}><Tangle width={14} /></G></Talks></G>
        </Cam>
        <Sfx at={a} file="type.wav" volume={0.25} />
        <Sfx at={b} file="scribble.wav" volume={0.22} />
        <Sfx at={c} file="pop.wav" volume={0.25} />
      </>
    );
  };
  // Le silence creuse la distance : le sol s'ouvre.
  const S5 = () => {
    const t = useT();
    const k = ease(t, w(4, "croient"), 0.9);
    return (
      <>
        <Cam>
          <Ink d={`M110 1385 H${500 - 70 * k} l-20 40 M970 1385 H${540 + 50 * k} l20 40`} width={10} />
          <G x={350 - 130 * k} y={970} s={0.85}><Body /><Head eyes="open" brows="worried" mouth="flat" look={[-6, 6]} /></G>
          <G x={630 + 30 * k} y={970} s={0.85}><Body /><Head eyes="open" brows="worried" mouth="flat" look={[-8, 0]} /></G>
          <G x={870 + 25 * k} y={970} s={0.85}><Body /><Head eyes="open" brows="none" mouth="flat" look={[-8, 0]} /></G>
          <G x={360 - 130 * k} y={680} s={0.95 * usePop(w(4, "tait"), 12)}><Say text="…" /></G>
        </Cam>
        <Sfx at={w(4, "distance")} file="creak.wav" volume={0.2} />
      </>
    );
  };
  // Un mot simple : la lettre arrive, le cœur en sort.
  const S6 = () => {
    const t = useT();
    const a = w(5, "Pas"), b = w(5, "pense");
    const k = ease(t, 0.2, 0.9);
    const beat = t > b ? 0.08 * Math.sin((t - b) * 7) : 0;
    return (
      <>
        <Cam z={tween(t, [0, 4], [1, 1.05])}>
          <circle cx={CX} cy={720} r={470} fill="url(#halo2)" opacity={ease(t, b, 0.6)} />
          <G x={CX} y={860 - 60 * Math.sin(k * Math.PI)} s={1.7 * (0.4 + 0.6 * k)} o={k}><Envelope /></G>
          <G x={CX} y={830 - 260 * ease(t, a, 0.5)} s={1.35 * ease(t, a, 0.4) + beat}><Heart /></G>
          <G x={CX} y={1235} s={1.5}><Head eyes="open" brows={t > b ? "relaxed" : "worried"} mouth={t > b ? "smile" : "flat"} look={[0, -7]} /></G>
        </Cam>
        <Sfx at={0.2} file="page.wav" volume={0.25} />
        <Sfx at={a} file="pop.wav" volume={0.28} />
        <Sfx at={b} file="chime.wav" volume={0.28} />
      </>
    );
  };
  // Un avion en papier vers la maison isolée.
  const S7 = () => {
    const t = useT();
    const k = ease(t, 0.2, 1.1);
    return (
      <>
        <Cam z={tween(t, [0, 2.2], [1, 1.05])}>
          <Ink d="M110 1385 H970" width={9} />
          <G x={690} y={1125} s={2.15}>
            <Ink d="M-110 120 V-50 L0 -150 L110 -50 V120 z M-62 -30 h124 v112 h-124 z" width={6} fill={PAPER} />
            <G y={26} s={0.4}><Head eyes="open" brows={k > 0.9 ? "relaxed" : "worried"} mouth={k > 0.9 ? "smile" : "flat"} look={[-8, -3]} /></G>
          </G>
          <G x={850} y={560} s={1.1}><Moon /></G>
          <G x={190 + 90 * k} y={960 + 130 * k - Math.sin(k * Math.PI) * 330} r={-20 + 34 * k} s={1.0}><Plane /></G>
        </Cam>
        <Sfx at={0.2} file="whoosh.wav" volume={0.25} />
        <Sfx at={1.3} file="ding3.wav" volume={0.25} />
      </>
    );
  };
  // Le silence dure, le cœur reste.
  const S8 = () => {
    const t = useT();
    return (
      <Cam z={tween(t, [0, 2.2], [1.1, 1])}>
        <Spot y={1130} r={500} shadowY={1375} />
        <G x={270} y={1180} s={1.4}><Head eyes="open" brows="worried" mouth="flat" look={[-6, 6]} /></G>
        <G x={810} y={1180} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" look={[-8, 0]} /></G>
        <G x={290} y={710} s={1.15 * usePop(0.2, 12)}><Say text="…" /></G>
        <G x={810} y={730} s={1.25 * usePop(0.7, 12)}><Heart /></G>
      </Cam>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "diag" }, { C: S4, r: "corner" }, { C: S5, r: "top" }, { C: S6, r: "corner" }, { C: S7, r: "bottom" }, { C: S8, r: "circle" },
  ];
};

const SA = build(VA, "A", word(VA, 0, "déranges") - 0.1);
const SB = build(VB, "B", word(VB, 0, "contre") - 0.1);
export const DETROPA_SECONDS = viralSeconds(VA);
export const DETROPB_SECONDS = viralSeconds(VB);
export const ShortDeTropA = () => <ViralShort VO={VA} shots={SA} voice="vo-detrop-a.mp3" music="musique-detrop-a.mp3" />;
export const ShortDeTropB = () => <ViralShort VO={VB} shots={SB} voice="vo-detrop-b.mp3" music="musique-detrop-b.mp3" />;
