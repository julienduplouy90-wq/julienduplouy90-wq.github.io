// Shorts « viral » (demande du 21/12/2026) : 22 à 30 s, UN seul texte (sous-titres de 3 à 5 mots) + une métaphore animée,
// pas de titre ni d'écran de fin, 3114 en bandeau, et une boucle : la dernière image est exactement la première.
// premium.tsx ne change pas : les Shorts déjà faits l'utilisent.
import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ACCENT, HAND, INK, Paper, PAPER } from "../film2/kit2";
import { HaloDefs } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { BoilDefs, Drawn } from "./fx";
import { CChunk, makeChunksV2 } from "./chunks";
import { timing, VOData } from "./voshort";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const CX = 540;
// Mise en page aérée (retour de Julien, 21/12/2026) : bandeau en haut, dessins de y = 400 à 1420, sous-titres bas mais au-dessus de l'interface YouTube.
export const CAP_Y = 1600;
export const VTAIL = 0.3; // s après la voix : juste le temps de reboucler
const LOOP = 8; // images de raccord vers la première image
const OVER = 8;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");

export type Reveal = "circle" | "corner" | "bottom" | "top" | "diag";
const ORIGIN: Record<Reveal, [number, number]> = { circle: [540, 900], corner: [1080, 0], bottom: [540, 1920], top: [540, 0], diag: [0, 1920] };

const RevealIn = ({ kind, dur = OVER, children }: { kind: Reveal; dur?: number; children: React.ReactNode }) => {
  const f = useCurrentFrame();
  const [x, y] = ORIGIN[kind];
  const k = interpolate(f, [0, dur - 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const R = 2250 * k;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: k < 1 ? `circle(${R}px at ${x}px ${y}px)` : undefined }}>{children}</AbsoluteFill>
      {k < 1 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={x} cy={y} r={Math.max(1, R)} fill="none" stroke={INK} strokeWidth={22} opacity={0.9} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Sous-titres : le groupe entier s'affiche d'un coup et le mot prononcé passe en orange. Aucun mot n'arrive « trop tard ». */
export const VCaptions = ({ chunks, t, y = CAP_Y, size = 118 }: { chunks: CChunk[]; t: number; y?: number; size?: number }) => {
  let i = -1;
  chunks.forEach((c, k) => { if (t >= c.start - 0.06 || k === 0) i = k; });
  if (i < 0) return null;
  const c = chunks[i];
  // Largeur estimée et non mesurée : measureText peut tomber avant le chargement de Caveat, et l'espacement change alors d'une image à l'autre.
  const chars = c.words.reduce((a, w) => a + (w.show ?? w.word).length + 1, -1);
  const fs = Math.min(size, 890 / (chars * 0.39));
  const pop = i === 0 ? 1 : interpolate(t - c.start, [-0.06, 0.06], [0.92, 1], clamp);
  let cur = 0;
  c.words.forEach((w, k) => { if (t >= w.start - 0.03) cur = k; });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <text transform={`translate(540 ${y}) scale(${pop})`} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={fs} fill={INK} stroke={PAPER} strokeWidth={fs * 0.26} strokeLinejoin="round" paintOrder="stroke" style={{ whiteSpace: "pre" }}>
        {c.words.map((w, k) => (
          <tspan key={k} fill={k === cur ? ACCENT : INK}>{(k ? " " : "") + (w.show ?? w.word)}</tspan>
        ))}
      </text>
    </svg>
  );
};

/** Bandeau 3114 : discret, mais lisible sur un téléphone. `urgence` ajoute le 15 / 112 (sujet suicide). */
export const Bandeau3114 = ({ o = 1, urgence = false }: { o?: number; urgence?: boolean }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o }}>
    <g transform="translate(540 190)">
      <rect x={-430} y={-54} width={860} height={urgence ? 150 : 94} rx={26} fill={PAPER} stroke={INK} strokeWidth={5} />
      <text y={14} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={56} fill={INK}>
        Besoin d'aide ? <tspan fontSize={66}>3114</tspan> · gratuit, 24h/24
      </text>
      {urgence && (
        <text y={74} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={48} fill={INK}>Danger immédiat : 15 ou 112</text>
      )}
    </g>
  </svg>
);

const Grain = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.09 }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width={1080} height={1920} filter="url(#grain)" />
  </svg>
);

/** Instant (s, dans le plan i) d'un mot. Lève une erreur claire si le mot n'est pas dans la phrase. */
export const word = (VO: VOData, i: number, w: string) => {
  const s = VO.sentences[i];
  const hit = s.words.find((x) => norm(x.word).includes(norm(w)));
  if (!hit) throw new Error(`« ${w} » absent de la phrase ${i + 1} : ${s.text}`);
  return hit.start - (i === 0 ? 0 : s.start);
};

export const viralSeconds = (VO: VOData) => VO.duration + VTAIL;

/** Une phrase = un plan. Le plan 1 doit être complet dès l'image 0 (c'est aussi l'image de fin). */
export const ViralShort = ({ VO, shots, voice, music, bandeau = "fin", musicVolume = 0.1 }: {
  VO: VOData; shots: { C: React.FC; r: Reveal }[]; voice: string; music: string; bandeau?: "fin" | "toujours"; musicVolume?: number;
}) => {
  const { fps, durationInFrames: end } = useVideoConfig();
  const frame = useCurrentFrame();
  const { shotStart } = timing(VO);
  if (shots.length !== VO.sentences.length) throw new Error(`${shots.length} plans pour ${VO.sentences.length} phrases`);
  const chunks = React.useMemo(() => makeChunksV2(VO.sentences), [VO]);
  const looping = frame >= end - LOOP;
  const First = shots[0].C;
  const plan = (C: React.FC) => (
    <>
      <Paper />
      <Drawn><svg width={0} height={0}><HaloDefs /></svg><C /></Drawn>
    </>
  );
  // « fin » : le bandeau arrive à partir du 3e plan et s'efface avant le raccord.
  const b = bandeau === "toujours" ? 1 : interpolate(frame, [shotStart(2) * fps, shotStart(2) * fps + 12, end - LOOP - 8, end - LOOP], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* Tremblé du trait remis à zéro pendant le raccord, pour que la dernière image soit la première. */}
      {looping ? <Freeze frame={0}><BoilDefs /></Freeze> : <BoilDefs />}
      <Paper />
      <Audio src={staticFile(music)} volume={musicVolume} />
      <Audio src={staticFile(voice)} volume={1} />
      {shots.map(({ C, r }, i) => {
        const from = Math.round(shotStart(i) * fps);
        const to = i < shots.length - 1 ? Math.round(shotStart(i + 1) * fps) + OVER : end;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Plan ${i + 1}`}>
            {i === 0 ? plan(C) : <RevealIn kind={r}>{plan(C)}</RevealIn>}
            {i > 0 && <Sfx at={0} file="swish.wav" volume={0.2} />}
          </Sequence>
        );
      })}
      <Sequence from={end - LOOP} name="Raccord">
        <RevealIn kind="circle" dur={LOOP}><Freeze frame={0}>{plan(First)}</Freeze></RevealIn>
      </Sequence>
      <Drawn boil={false}><VCaptions chunks={chunks} t={looping ? 0 : frame / fps} /></Drawn>
      {b > 0 && <Bandeau3114 o={b} urgence={bandeau === "toujours"} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 60%, rgba(70,48,30,0.20) 100%)" }} />
      <Grain />
    </AbsoluteFill>
  );
};
