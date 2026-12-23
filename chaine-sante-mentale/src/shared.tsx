import { Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import words from "./data/vo-test.words.json";

export type Word = { word: string; start: number; end: number };
export const WORDS = words as Word[];

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

/** Start time (seconds) of the first word matching `pattern` after `after` seconds. */
export const cueSec = (pattern: RegExp, after = 0): number => {
  const w = WORDS.find((x) => x.start >= after && pattern.test(norm(x.word)));
  if (!w) throw new Error(`Cue introuvable: ${pattern}`);
  return w.start;
};

// The beats of the 17-second hook, each tied to the word that triggers it.
export const beats = () => {
  const clock = cueSec(/^(il)$/);
  const eyes = cueSec(/^yeux$/);
  const silence = cueSec(/^silencieux$/);
  const brain = cueSec(/^cerveau$/);
  const mail = cueSec(/^mail$/);
  const phrase = cueSec(/^phrase$/);
  return { clock, eyes, silence, brain, mail, phrase };
};

export const useBeatFrames = () => {
  const { fps } = useVideoConfig();
  const b = beats();
  return Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v * fps)])) as Record<
    keyof ReturnType<typeof beats>,
    number
  >;
};

export const Sfx = ({ at, file, volume = 0.6 }: { at: number; file: string; volume?: number }) => (
  <Sequence from={at} layout="none" name={`sfx:${file}`}>
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const Voiceover = () => <Audio src={staticFile("vo-test.mp3")} />;

/** Words currently being spoken, grouped into a short caption line. */
export const useCaption = (frame: number, fps: number, maxWords = 6) => {
  const t = frame / fps;
  const idx = WORDS.findIndex((w) => w.start <= t && t < w.end + 0.35);
  if (idx < 0) return { words: [] as Word[], active: -1 };
  const groupStart = Math.floor(idx / maxWords) * maxWords;
  return { words: WORDS.slice(groupStart, groupStart + maxWords), active: idx - groupStart };
};
