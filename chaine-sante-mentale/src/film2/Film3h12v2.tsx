// "3h12" v2 — fast, wordless, shot-by-shot (scenes.md). Shots are hard cuts; two arrive with a page turn.
import React from "react";
import { AbsoluteFill, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { PAPER, Paper } from "./kit2";
import * as S from "./shots";

export const MUSIC_V2 = "musique-provisoire-v2.mp3"; // replace with a YouTube Audio Library track in public/

type Shot = { C: React.FC; d: number; turn?: boolean };
export const SHOTS: Shot[] = [
  { C: S.S1, d: 2.2 }, { C: S.S2, d: 2 }, { C: S.S3, d: 3 }, { C: S.S4, d: 1.2 }, { C: S.S5, d: 2.6 },
  { C: S.S6, d: 3 }, { C: S.S7, d: 3 }, { C: S.S8, d: 3 }, { C: S.S9, d: 3.2 }, { C: S.S10, d: 3 },
  { C: S.S11, d: 8 }, { C: S.S12, d: 1.2 }, { C: S.S13, d: 3 }, { C: S.S14, d: 4 }, { C: S.S15, d: 2.4 },
  { C: S.S16, d: 3, turn: true }, { C: S.S17, d: 10 }, { C: S.S18, d: 2.4 }, { C: S.S19, d: 4, turn: true },
  { C: S.S20, d: 4 }, { C: S.S21, d: 7 },
];
const TURN = 0.4;

export const timeline = () => {
  let s = 0;
  return SHOTS.map((sh) => {
    const start = sh.turn ? s - TURN : s;
    s = start + sh.d;
    return { ...sh, start };
  });
};
export const V2_SECONDS = timeline().reduce((m, x) => Math.max(m, x.start + x.d), 0);

export const Film3h12v2 = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Audio src={staticFile(MUSIC_V2)} volume={0.42} />
      {timeline().map((sh, i) => (
        <Sequence key={i} from={Math.round(sh.start * fps)} durationInFrames={Math.round(sh.d * fps)} name={`Plan ${i + 1}`}>
          {sh.turn ? (
            <S.PageIn>
              <Paper />
              <sh.C />
            </S.PageIn>
          ) : (
            <AbsoluteFill>
              <Paper />
              <sh.C />
            </AbsoluteFill>
          )}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
