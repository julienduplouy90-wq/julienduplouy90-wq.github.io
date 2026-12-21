// Short viral « La dépression fait mal au corps ». Script et hooks A/B : vo/douleurs.txt.
// Aucun texte dans les plans, une métaphore par phrase, plan 1 complet dès l'image 0.
import React from "react";
import { ACCENT, Cam, Ink, INK, PAPER, tween, usePop, useT, circle } from "../film2/kit2";
import { Body, G, Head, Tangle, ThoughtBubble } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Cross, Doctor } from "./vicons";
import { Bulb, RainCloud } from "./vkit";
import { Bolt } from "./depkit";
import { Spot } from "./premium";
import { ease, Drop, Talks, Memo, Grid, Bone, Lens , Mind } from "./viralkit";
import { VOData } from "./voshort";
import { CX, Reveal, ViralShort, viralSeconds, word } from "./viral";
import VA from "../data/douleurs-a.vo.json";
import VB from "../data/douleurs-b.vo.json";

const Pain = ({ x, y, at }: { x: number; y: number; at: number }) => <G x={x} y={y} s={1.25 * usePop(at, 11)}><Bolt /></G>;

const build = (VO: VOData, variant: "A" | "B", tKey: number): { C: React.FC; r: Reveal }[] => {
  const w = (i: number, m: string) => word(VO, i, m) - 0.15;

  // Le corps entier, avec les points de douleur. B : la pelote apparaît au-dessus de la tête.
  const S1 = () => {
    const t = useT();
    const k = ease(t, tKey, 0.4);
    const b = (i: number) => 1 + 0.35 * Math.sin(k * Math.PI) + (t > tKey ? 0.08 * Math.sin(t * 10 + i * 2) : 0);
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Spot y={980} r={500} shadowY={1410} />
          <G x={CX} y={745} s={1.35}><Body /><Head eyes="open" brows="worried" mouth="wavy" look={[0, 5]} /></G>
          {[[790, 700], [290, 960], [800, 1060], [350, 1270]].map(([x, y], i) => <G key={i} x={x} y={y} s={1.2 * b(i)} r={[14, -16, 10, -8][i]}><Bolt /></G>)}
          {variant === "B" && <G x={CX} y={465} s={0.6 * k}><Tangle color={INK} width={10} /></G>}
        </Cam>
        <Sfx at={tKey} file="pulse.wav" volume={0.3} />
      </>
    );
  };
  // Le cerveau est relié à tout le corps : les douleurs s'allument une à une.
  const S2 = () => {
    const t = useT();
    const a = w(1, "douleurs");
    const pts: [number, number][] = [[190, 1230], [420, 1320], [660, 1320], [890, 1230]];
    return (
      <>
        <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
          <Spot y={690} r={420} />
          {pts.map(([x, y], i) => <Ink key={i} d={`M${CX + (i - 1.5) * 50} 830 Q${CX + (i - 1.5) * 90} 1040 ${x} ${y - 105}`} p={ease(t, w(1, "causer") + i * 0.1, 0.5)} width={8} />)}
          <G x={CX} y={690} s={1.75 * usePop(0.1, 13)}><Mind /></G>
          {pts.map(([x, y], i) => <Pain key={i} x={x} y={y} at={a + i * 0.16} />)}
        </Cam>
        {pts.map((_, i) => <Sfx key={i} at={a + i * 0.16} file="tick.wav" volume={0.25} />)}
      </>
    );
  };
  // Le masque des signes physiques se soulève.
  const S3 = () => {
    const t = useT();
    const k = ease(t, w(2, "masquée"), 0.6);
    return (
      <>
        <Cam z={tween(t, [0, 3.8], [1, 1.06])}>
          <Spot y={1000} r={500} shadowY={1390} />
          <G x={CX} y={1080} s={2.35}><Head eyes="open" brows="worried" mouth="wavy" look={[0, 5]} /><G x={62} y={34} s={0.28 * k}><Drop /></G></G>
          <G x={CX + 200 * k} y={1080 - 470 * k} s={2.35 - 1.05 * k} r={16 * k}>
            <Ink d="M-116 -76 q116 -50 232 0 q22 118 -116 190 q-138 -72 -116 -190 z" width={7} fill={PAPER} />
            <Ink d="M-60 -12 h28 M32 -12 h28 M-22 52 h44" width={7} />
            <G x={0} y={-56} s={0.4}><Bolt /></G>
          </G>
        </Cam>
        <Sfx at={w(2, "masquée")} file="whoosh.wav" volume={0.28} />
      </>
    );
  };
  // Pas dans l'imagination : la bulle de pensée est barrée.
  const S4 = () => {
    const t = useT();
    const a = w(3, "imaginaires");
    return (
      <>
        <Cam z={tween(t, [0, 2], [1, 1.05])}>
          <Spot y={1130} r={440} shadowY={1390} />
          <G x={CX} y={1190} s={1.7}><Head eyes="open" brows="worried" mouth="flat" look={[0, -7]} /></G>
          <Ink d={`${circle(CX + 60, 945, 15)} ${circle(CX + 100, 895, 24)}`} width={8} fill={PAPER} />
          <G x={CX + 20} y={660} s={1.1}><ThoughtBubble /></G>
          <G x={CX + 10} y={665} s={1.5}><Bolt color={INK} /></G>
          <G x={CX + 10} y={665}><Cross p={ease(t, a, 0.3)} size={210} /></G>
        </Cam>
        <Sfx at={a} file="pop2.wav" volume={0.3} />
      </>
    );
  };
  // La loupe : derrière la douleur, une autre cause possible.
  const S5 = () => {
    const t = useT();
    const k = ease(t, w(4, "autre"), 0.3);
    return (
      <>
        <Cam z={tween(t, [0, 3.4], [1, 1.05])}>
          <Spot y={760} r={460} />
          <G x={CX - 20 + 14 * Math.sin(t * 2)} y={720 + 10 * Math.cos(t * 2)} s={1.45 * usePop(0.05, 14)}>
            <Lens><G s={1.35 * (1 - k)}><Bolt /></G><G s={0.85 * k} r={-28}><Bone /></G></Lens>
          </G>
          <G x={270} y={1250} s={1.35}><Head eyes="open" brows={k > 0.5 ? "relaxed" : "worried"} mouth={k > 0.5 ? "o" : "flat"} look={[5, -8]} /></G>
        </Cam>
        <Sfx at={w(4, "autre")} file="ding2.wav" volume={0.28} />
      </>
    );
  };
  // Parler des deux au médecin : la douleur et le moral.
  const S6 = () => {
    const t = useT();
    const a = w(5, "douleur"), b = w(5, "moral");
    return (
      <>
        <Cam z={tween(t, [0, 3.6], [1, 1.04])}>
          <Spot y={1140} r={520} shadowY={1390} />
          <G x={260} y={1205} s={1.4}><Head eyes="open" brows="relaxed" mouth={t > a ? "o" : "flat"} look={[8, 0]} /></G>
          <G x={820} y={1205} s={1.4}><Doctor /></G>
          <G x={290} y={840} s={1.15 * usePop(a, 12)}><Talks w={220}><G s={0.85}><Bolt /></G></Talks></G>
          <G x={620} y={580} s={1.25 * usePop(b, 12)}><Talks w={250}><G x={10} y={20} s={0.52}><RainCloud p={0.999} /></G></Talks></G>
        </Cam>
        <Sfx at={a} file="pop.wav" volume={0.3} />
        <Sfx at={b} file="pop2.wav" volume={0.3} />
      </>
    );
  };
  // Le mémo, puis le rendez-vous entouré sur le calendrier.
  const S7 = () => {
    const t = useT();
    const r = w(6, "prochain");
    return (
      <>
        <Cam z={tween(t, [0, 2.6], [1, 1.04])}>
          <G x={300} y={670} s={1.25} r={-4}><Memo saved={ease(t, 0.35, 0.3)} /></G>
          <G x={710} y={1215} s={0.95 * usePop(r - 0.2, 13)}><Grid cols={4} rows={3} cell={112} /><Ink d={circle(56, 0, 60)} p={ease(t, w(6, "rendez-vous"), 0.35)} color={ACCENT} width={14} /></G>
        </Cam>
        <Sfx at={0.4} file="stamp.wav" volume={0.25} />
        <Sfx at={w(6, "rendez-vous")} file="scribble.wav" volume={0.22} />
      </>
    );
  };
  // Un petit rappel : l'ampoule s'allume.
  const S8 = () => {
    const t = useT();
    return (
      <Cam z={tween(t, [0, 1.8], [1.08, 1])}>
        <Spot y={1130} r={460} shadowY={1390} />
        <G x={CX} y={1160} s={1.8}><Head eyes="open" brows="relaxed" mouth="o" look={[0, -7]} /></G>
        <circle cx={CX} cy={680} r={300} fill="url(#halo2)" opacity={ease(t, 0.35, 0.4)} />
        <G x={CX} y={690} s={1.9 * usePop(0.2, 12)}><Bulb /></G>
      </Cam>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "top" }, { C: S3, r: "corner" }, { C: S4, r: "bottom" }, { C: S5, r: "diag" }, { C: S6, r: "corner" }, { C: S7, r: "bottom" }, { C: S8, r: "circle" },
  ];
};

const SA = build(VA, "A", word(VA, 0, "mal") - 0.1);
const SB = build(VB, "B", word(VB, 0, "physiques") - 0.1);
export const DOULEURSA_SECONDS = viralSeconds(VA);
export const DOULEURSB_SECONDS = viralSeconds(VB);
export const ShortDouleursA = () => <ViralShort VO={VA} shots={SA} voice="vo-douleurs-a.mp3" music="musique-douleurs-a.mp3" />;
export const ShortDouleursB = () => <ViralShort VO={VB} shots={SB} voice="vo-douleurs-b.mp3" music="musique-douleurs-b.mp3" />;
