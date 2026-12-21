// Short viral « Dépression sans tristesse ». Script et hooks A/B : vo/sanstristesse.txt.
// Aucun texte dans les plans, une métaphore par phrase, plan 1 complet dès l'image 0.
import React from "react";
import { Cam, Ink, INK, LIGHT, PAPER, tween, usePop, useT, circle } from "../film2/kit2";
import { Battery, Body, G, Head, Tangle, ThoughtBubble } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Cross, Doctor, Moon, Tv } from "./vicons";
import { People } from "./voshort";
import { Spot } from "./premium";
import { ease, Drop, HeartLevel, Frame, Memo, Grid, Plate, Sofa } from "./viralkit";
import { VOData } from "./voshort";
import { CX, Reveal, ViralShort, viralSeconds, word } from "./viral";
import VA from "../data/sanstristesse-a.vo.json";
import VB from "../data/sanstristesse-b.vo.json";

const build = (VO: VOData, variant: "A" | "B", tKey: number): { C: React.FC; r: Reveal }[] => {
  const w = (i: number, m: string) => word(VO, i, m) - 0.15;

  // A : la larme qu'on attend est barrée. B : pas la flemme, une batterie vide.
  const S1 = () => {
    const t = useT();
    const k = ease(t, tKey, 0.3);
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.06])}>
          {variant === "A" ? (
            <>
              <Spot y={1120} r={480} shadowY={1390} />
              <G x={CX} y={1160} s={1.95}><Head eyes="open" brows="none" mouth="flat" look={[0, -5]} /></G>
              <Ink d={`${circle(CX + 60, 900, 16)} ${circle(CX + 110, 850, 24)}`} width={8} fill={PAPER} />
              <G x={CX + 30} y={620} s={1.05}><ThoughtBubble /></G>
              <G x={CX + 15} y={625} s={1.35}><Drop /></G>
              <G x={CX + 15} y={625}><Cross p={k} size={190} /></G>
            </>
          ) : (
            <>
              <Spot y={1100} r={520} shadowY={1395} />
              <G x={CX} y={1190} s={1.05}><Sofa /></G>
              <G x={CX} y={1050} s={1.35} r={-12}><Head eyes="open" brows="worried" mouth="flat" look={[0, 6]} /></G>
              <G x={CX} y={620} s={1.35 + 0.12 * Math.sin(k * Math.PI)}><Battery level={1.4 - 1.1 * ease(t, 0.3, Math.max(0.6, tKey - 0.4))} /></G>
            </>
          )}
        </Cam>
        <Sfx at={tKey} file="pop2.wav" volume={0.35} />
      </>
    );
  };
  // Le plaisir : un cœur qui se vide.
  const S2 = () => {
    const t = useT();
    const a = w(1, "plaisir") - 0.5;
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Spot y={760} r={480} />
          <G x={CX} y={760} s={2.5 * usePop(0.1, 13)}><HeartLevel id="stv" level={1 - ease(t, a, 1)} /></G>
          <G x={CX} y={1240} s={1.4}><Head eyes="open" brows={t > a + 0.5 ? "worried" : "none"} mouth="flat" look={[0, -7]} /></G>
        </Cam>
        <Sfx at={a} file="drain.wav" volume={0.25} />
      </>
    );
  };
  // Tout ce qu'on aimait, puis les couleurs s'en vont.
  const S3 = () => {
    const t = useT();
    const e = ease(t, w(2, "devient"), 0.8);
    const f = 1 - 0.7 * e;
    const glow = (x: number, y: number, r: number, p: number) => <circle cx={x} cy={y} r={r * Math.max(0, p)} fill={LIGHT} opacity={0.75 * (1 - e)} />;
    const a = usePop(0.15, 12), b = usePop(w(2, "amis"), 12), d = usePop(w(2, "plat"), 12);
    return (
      <>
        <Cam z={tween(t, [0, 3.6], [1, 1.04])}>
          {glow(270, 600, 185, a)}{glow(810, 600, 185, b)}{glow(CX, 920, 170, d)}
          <G x={270} y={620} s={0.85 * a} o={f}><Tv /></G>
          <G x={810} y={600} s={1.6 * b} o={f}><People /></G>
          <G x={CX} y={945} s={0.8 * d} o={f}><Plate /></G>
          <G x={CX} y={1270} s={1.3}><Head eyes="open" brows={e > 0.4 ? "worried" : "none"} mouth="flat" look={[0, -7]} /></G>
        </Cam>
        <Sfx at={w(2, "amis")} file="pop.wav" volume={0.25} />
        <Sfx at={w(2, "plat")} file="pop.wav" volume={0.25} />
        <Sfx at={w(2, "devient")} file="deflate.wav" volume={0.22} />
      </>
    );
  };
  // Deux signes clés : la larme, ou le cœur vidé.
  const S4 = () => {
    const t = useT();
    const a = w(3, "tristesse"), b = w(3, "perte");
    return (
      <>
        <Cam z={tween(t, [0, 4], [1, 1.04])}>
          <G x={CX} y={680} s={1.35}><Doctor /></G>
          <G x={290} y={1190} s={1.05 * usePop(a, 12)}><Frame><G s={1.7} y={8}><Drop /></G></Frame></G>
          <G x={790} y={1190} s={1.05 * usePop(b, 12)}><Frame><G s={1.35} y={18}><HeartLevel id="stv4" level={0.12} /></G></Frame></G>
        </Cam>
        <Sfx at={a} file="pop.wav" volume={0.3} />
        <Sfx at={b} file="pop2.wav" volume={0.3} />
      </>
    );
  };
  // Un seul des deux, avec d'autres signes : lune, batterie, pelote.
  const S5 = () => {
    const t = useT();
    const a = w(4, "sommeil"), b = w(4, "fatigue"), c = w(4, "concentration");
    return (
      <>
        <Cam z={tween(t, [0, 4.4], [1, 1.04])}>
          <Spot y={680} r={400} />
          <G x={CX} y={680} s={1.2 * usePop(0.1, 13)}><Frame><G s={1.35} y={18}><HeartLevel id="stv5" level={0.12} /></G></Frame></G>
          <G x={210} y={1230} s={1.25 * usePop(a, 12)}><Moon /></G>
          <G x={CX} y={1230} s={0.75 * usePop(b, 12)}><Battery level={0.8} /></G>
          <G x={870} y={1230} s={0.62 * usePop(c, 12)}><Tangle color={INK} width={9} /></G>
        </Cam>
        <Sfx at={a} file="ding1.wav" volume={0.22} />
        <Sfx at={b} file="ding2.wav" volume={0.22} />
        <Sfx at={c} file="ding3.wav" volume={0.22} />
      </>
    );
  };
  // Deux semaines qui se remplissent, presque tous les jours.
  const S6 = () => {
    const t = useT();
    const on = Math.floor(14 * ease(t, w(5, "presque"), 1.7) + 0.001);
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.04])}>
          <G x={CX} y={760}><Grid cols={7} rows={2} cell={122} on={on} skip={[4, 10]} /></G>
          <G x={CX} y={1210} s={1.5}><Head eyes="open" brows="worried" mouth="flat" look={[-6 + 12 * ease(t, 0.4, 1.7), -7]} /></G>
        </Cam>
        <Sfx at={w(5, "presque")} file="tick.wav" volume={0.25} />
        <Sfx at={w(5, "semaines")} file="ding2.wav" volume={0.25} />
      </>
    );
  };
  // Le mémo enregistré part chez le médecin.
  const S7 = () => {
    const t = useT();
    const k = ease(t, w(6, "parles-en"), 0.7);
    return (
      <>
        <Cam z={tween(t, [0, 2.8], [1, 1.04])}>
          <Spot y={1130} r={520} shadowY={1375} />
          <G x={260} y={1190} s={1.4}><Head eyes="open" brows="relaxed" mouth="smile" look={[7, -4]} /></G>
          <G x={820} y={1190} s={1.4 * usePop(w(6, "parles-en") - 0.1, 13)}><Doctor /></G>
          <G x={300 + 240 * k} y={730 - 50 * Math.sin(k * Math.PI)} s={1.05} r={-5 + 10 * k}><Memo saved={ease(t, 0.35, 0.3)} /></G>
        </Cam>
        <Sfx at={0.4} file="stamp.wav" volume={0.25} />
        <Sfx at={w(6, "parles-en")} file="whoosh.wav" volume={0.22} />
      </>
    );
  };
  // On passe à côté du signe sans le voir.
  const S8 = () => {
    const t = useT();
    return (
      <Cam z={tween(t, [0, 2], [1.06, 1])}>
        <Ink d="M120 1385 H960" width={9} />
        <G x={760} y={1000}><Ink d="M0 120 V380" width={12} /><G s={0.85}><Frame><G s={1.35} y={18}><HeartLevel id="stv8" level={0.12} /></G></Frame></G></G>
        <G x={230 + 130 * ease(t, 0, 1.8)} y={860} s={1.08}><Body walk={t * 9} /><Head eyes="open" brows="none" mouth="flat" look={[-9, -4]} /></G>
      </Cam>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "top" }, { C: S5, r: "diag" }, { C: S6, r: "bottom" }, { C: S7, r: "corner" }, { C: S8, r: "circle" },
  ];
};

const SA = build(VA, "A", word(VA, 0, "triste") - 0.1);
const SB = build(VB, "B", word(VB, 0, "flemme") - 0.1);
export const SANSTRISTESSEA_SECONDS = viralSeconds(VA);
export const SANSTRISTESSEB_SECONDS = viralSeconds(VB);
export const ShortSansTristesseA = () => <ViralShort VO={VA} shots={SA} voice="vo-sanstristesse-a.mp3" music="musique-sanstristesse-a.mp3" />;
export const ShortSansTristesseB = () => <ViralShort VO={VB} shots={SB} voice="vo-sanstristesse-b.mp3" music="musique-sanstristesse-b.mp3" />;
