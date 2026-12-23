// Shared shell for voiced vertical Shorts: word timing, composition (paper, boil, entries, captions), common icons.
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { ACCENT, circle, HAND, Ink, INK, Paper, PAPER, useT } from "../film2/kit2";
import { G } from "../film2/cast";
import { BoilDefs, Captions, Drawn, Entry, makeChunks, ShotIn, Word } from "./fx";

export type VOData = { duration: number; sentences: { text: string; start: number; end: number; words: Word[] }[] };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");

/** Timing helpers for one voice-over: shot i starts on sentence i; wt(i, word, nth) = local time of that word. */
export const timing = (VO: VOData) => {
  const S = VO.sentences;
  const shotStart = (i: number) => (i === 0 ? 0 : S[i].start);
  const wt = (si: number, w: string, nth = 0) => {
    const hits = S[si].words.filter((x) => norm(x.word).includes(norm(w)));
    return (hits[nth] ?? hits[hits.length - 1]).start - shotStart(si);
  };
  return { S, shotStart, wt };
};

/** The whole Short: one Sequence per sentence, motion layer, voice, music, karaoke captions. */
export const VoShort = ({ VO, shots, voice, music, keywords, tail, musicVolume = 0.1 }: {
  VO: VOData; shots: { C: React.FC; e: Entry }[]; voice: string; music: string; keywords: string[]; tail: number; musicVolume?: number;
}) => {
  const { fps } = useVideoConfig();
  const { shotStart } = timing(VO);
  const total = VO.duration + tail;
  const chunks = React.useMemo(() => makeChunks(VO.sentences), [VO]);
  const CaptionLayer = () => <Captions chunks={chunks} t={useT()} keywords={keywords} />;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <BoilDefs />
      <Paper />
      <Audio src={staticFile(music)} volume={musicVolume} loop />
      <Audio src={staticFile(voice)} volume={1} />
      {shots.map(({ C, e }, i) => {
        const from = Math.round(shotStart(i) * fps);
        const to = Math.round((i < shots.length - 1 ? shotStart(i + 1) : total) * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Plan ${i + 1}`}>
            <Drawn>
              <ShotIn kind={e} sfx={i > 0}>
                <C />
              </ShotIn>
            </Drawn>
          </Sequence>
        );
      })}
      <Drawn boil={false}>
        <CaptionLayer />
      </Drawn>
    </AbsoluteFill>
  );
};

// ---------- Common icons ----------
export const Mark = ({ text, size = 200, color = ACCENT }: { text: string; size?: number; color?: string }) => (
  <text textAnchor="middle" y={size * 0.35} fontFamily={HAND} fontWeight={700} fontSize={size} fill={color} stroke={PAPER} strokeWidth={size * 0.12} paintOrder="stroke">
    {text}
  </text>
);
export const People = () => (
  <g>
    <G x={-60}><Ink d={`${circle(0, -30, 34)} M-50 60 q0 -50 50 -50 q50 0 50 50`} width={6} fill={PAPER} /></G>
    <G x={60}><Ink d={`${circle(0, -30, 34)} M-50 60 q0 -50 50 -50 q50 0 50 50`} width={6} fill={PAPER} /></G>
  </g>
);
export const Laptop = () => <Ink d="M-170 -110 h340 v220 h-340 z M-220 110 h440 l-30 40 h-380 z" width={7} fill={PAPER} />;
export const Phone = ({ children }: { children?: React.ReactNode }) => (
  <g>
    <Ink d="M-110 -200 h220 q24 0 24 24 v352 q0 24 -24 24 h-220 q-24 0 -24 -24 v-352 q0 -24 24 -24 z M-30 -180 h60" width={8} fill={PAPER} />
    {children}
  </g>
);
/** End card box with the 3114 line. */
export const Box3114 = () => (
  <g>
    <rect x={-380} y={-90} width={760} height={180} rx={30} fill={PAPER} stroke={ACCENT} strokeWidth={10} />
    <text y={30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={90} fill={ACCENT}>3114</text>
    <text y={75} textAnchor="middle" fontFamily="sans-serif" fontSize={30} fill={INK}>24h/24 · gratuit</text>
  </g>
);
