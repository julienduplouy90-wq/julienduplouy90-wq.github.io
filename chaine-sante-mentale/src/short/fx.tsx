// Motion & design layer for the voiced Shorts: line boil, paper-cut shadow, shot transitions,
// particle bursts, letter-by-letter titles and karaoke captions with a drawn underline.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { measureText } from "@remotion/layout-utils";
import { ACCENT, HAND, INK, Ink, PAPER } from "../film2/kit2";
import { Sfx } from "../film2/shots";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ---------- Line boil + shadow ----------

/** SVG filter defs: hand-drawn "boil" (re-rolled every 3 frames). Render once per video. */
export const BoilDefs = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3) % 7;
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={seed} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={4.5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
};

/** Wraps drawn content: boil + soft cut-paper shadow. */
export const Drawn = ({ children, boil = true }: { children: React.ReactNode; boil?: boolean }) => (
  <AbsoluteFill style={{ filter: `${boil ? "url(#boil) " : ""}drop-shadow(6px 9px 0 rgba(34,34,34,0.11))` }}>{children}</AbsoluteFill>
);

// ---------- Shot entries ----------

export type Entry = "whipL" | "whipR" | "zoom" | "drop" | "punch" | "none";

/** Entry transition starting at local second `at` (7 frames), plus a slow camera roll. */
export const ShotIn = ({ kind, at = 0, children, sfx = true }: { kind: Entry; at?: number; children: React.ReactNode; sfx?: boolean }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const f = frame - Math.round(at * fps);
  const k = interpolate(f, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const roll = Math.sin(frame / 45) * 0.45;
  let tf = "";
  let blur = 0;
  if (kind === "whipL" || kind === "whipR") {
    const dir = kind === "whipL" ? 1 : -1;
    tf = `translateX(${dir * width * 0.7 * (1 - k)}px) skewX(${dir * -12 * (1 - k)}deg)`;
    blur = 26 * (1 - k);
  } else if (kind === "zoom") {
    tf = `scale(${1 + 0.7 * (1 - k)})`;
    blur = 18 * (1 - k);
  } else if (kind === "drop") {
    const s = interpolate(f, [0, 5, 8, 11], [-height * 0.5, 30, -10, 0], clamp);
    tf = `translateY(${s}px)`;
    blur = interpolate(f, [0, 5], [16, 0], clamp);
  } else if (kind === "punch") {
    tf = `scale(${interpolate(f, [0, 3, 8], [0.82, 1.05, 1], clamp)})`;
  }
  const file = kind === "whipL" || kind === "whipR" ? "whip.wav" : kind === "zoom" || kind === "punch" ? "swish.wav" : kind === "drop" ? "swish.wav" : null;
  return (
    <AbsoluteFill style={{ transform: `${tf} rotate(${roll}deg)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transformOrigin: "50% 45%" }}>
      {children}
      {sfx && file && <Sfx at={at} file={file} volume={0.32} />}
    </AbsoluteFill>
  );
};

// ---------- Particles ----------

/** Ink burst: radiating strokes + flying dots (+ optional sparkle stars), in world coords. */
export const Burst = ({ x, y, t, at, r = 160, color = INK, n = 12, stars = false, seed = "b" }: {
  x: number; y: number; t: number; at: number; r?: number; color?: string; n?: number; stars?: boolean; seed?: string;
}) => {
  const lt = t - at;
  if (lt < 0 || lt > 0.7) return null;
  const p = interpolate(lt, [0, 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fade = interpolate(lt, [0.3, 0.7], [1, 0], clamp);
  return (
    <g opacity={fade}>
      {new Array(n).fill(0).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`${seed}a${i}`) * 0.4;
        const len = r * (0.7 + random(`${seed}l${i}`) * 0.6);
        const r1 = len * (0.35 + 0.65 * p);
        const r2 = len * (0.55 + 0.95 * p);
        return (
          <g key={i}>
            <Ink d={`M${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1} L${x + Math.cos(a) * r2} ${y + Math.sin(a) * r2}`} color={color} width={7} />
            <circle cx={x + Math.cos(a + 0.2) * r2 * 1.15} cy={y + Math.sin(a + 0.2) * r2 * 1.15 + 120 * lt * lt} r={7 * (1 - p * 0.5)} fill={color} />
          </g>
        );
      })}
      {stars &&
        [0, 1, 2].map((i) => {
          const a = random(`${seed}s${i}`) * Math.PI * 2;
          const d = r * (1.2 + 0.5 * random(`${seed}d${i}`));
          const sx = x + Math.cos(a) * d * p;
          const sy = y + Math.sin(a) * d * p;
          const s = 26 * Math.sin(Math.PI * Math.min(1, lt / 0.6));
          return <Ink key={i} d={`M${sx} ${sy - s} Q${sx} ${sy} ${sx + s} ${sy} Q${sx} ${sy} ${sx} ${sy + s} Q${sx} ${sy} ${sx - s} ${sy} Q${sx} ${sy} ${sx} ${sy - s} z`} color={color} width={4} fill={color} />;
        })}
    </g>
  );
};

/** Speed lines (vertical when `vertical`), for dives and whips. Screen coords. */
export const SpeedLines = ({ t, from, to, vertical = true, color = INK }: { t: number; from: number; to: number; vertical?: boolean; color?: string }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  if (t < from || t > to) return null;
  const o = interpolate(t, [from, from + 0.08, to - 0.1, to], [0, 0.55, 0.55, 0], clamp);
  return (
    <g opacity={o}>
      {new Array(14).fill(0).map((_, i) => {
        const a = random(`sl${i}`);
        const len = 180 + random(`sll${i}`) * 260;
        const off = ((frame * 90 + i * 377) % (vertical ? height + len : width + len)) - len;
        return vertical ? (
          <line key={i} x1={40 + a * (width - 80)} y1={height - off} x2={40 + a * (width - 80)} y2={height - off - len} stroke={color} strokeWidth={4} strokeLinecap="round" />
        ) : (
          <line key={i} y1={200 + a * (height - 400)} x1={off} y2={200 + a * (height - 400)} x2={off + len} stroke={color} strokeWidth={4} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

// ---------- Kinetic title: letters drop in one by one ----------

export const KTitle = ({ text, t, at, until = 999, y, size = 110, color = INK, rotate = -2, highlight }: {
  text: string; t: number; at: number; until?: number; y: number; size?: number; color?: string; rotate?: number; highlight?: string;
}) => {
  const { width } = useVideoConfig();
  if (t < at || t > until) return null;
  const X = width / 2;
  const out = interpolate(t, [until - 0.2, until], [1, 0], clamp);
  const lines = text.split("\n");
  const lh = size * 1.08;
  const y0 = y - ((lines.length - 1) * lh) / 2;
  const sq = interpolate(t - at, [0, 0.08, 0.2], [0.9, 1.06, 1], clamp);
  let idx = 0;
  const layer = (stroke: boolean) =>
    lines.map((l, li) => {
      const chars = Array.from(l);
      let prev = 0;
      const base = idx;
      const spans = chars.map((ch, ci) => {
        const lt = t - at - (base + ci) * 0.022;
        const off = lt < 0 ? -60 : -60 * Math.exp(-lt * 11) * Math.cos(lt * 24);
        const dy = off - prev;
        prev = off;
        return (
          <tspan key={ci} dy={dy} opacity={lt < 0 ? 0 : Math.min(1, lt * 25)}>
            {ch}
          </tspan>
        );
      });
      if (!stroke) idx += chars.length;
      return (
        <text key={li} x={X} y={y0 + li * lh} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={size}
          fill={stroke ? "none" : highlight && l.includes(highlight) ? ACCENT : color}
          stroke={stroke ? PAPER : "none"} strokeWidth={stroke ? size * 0.26 : 0} strokeLinejoin="round">
          {spans}
        </text>
      );
    });
  const strokeLayer = layer(true);
  idx = 0;
  const fillLayer = layer(false);
  return (
    <g transform={`translate(${X} ${y}) rotate(${rotate}) scale(${sq}) translate(${-X} ${-y})`} opacity={out}>
      {strokeLayer}
      {fillLayer}
    </g>
  );
};

// ---------- Karaoke captions ----------

export type Word = { word: string; start: number; end: number };
export type Chunk = { words: Word[]; start: number; end: number };

/** Split sentences into 1–3 word chunks (breaking on punctuation). */
export const makeChunks = (sentences: { text: string; words: Word[] }[]): Chunk[] => {
  const out: Chunk[] = [];
  for (const s of sentences) {
    let cur: Word[] = [];
    let cursor = 0;
    const flush = () => {
      if (cur.length) out.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    };
    for (const w of s.words) {
      cursor = s.text.indexOf(w.word, cursor);
      const next = cursor >= 0 ? s.text.slice(cursor + w.word.length, cursor + w.word.length + 2) : "";
      if (cursor >= 0) cursor += w.word.length;
      const len = cur.reduce((n, x) => n + x.word.length + 1, 0) + w.word.length;
      if (cur.length >= 3 || len > 18) flush();
      cur.push(w);
      if (/[,:.?…]/.test(next)) flush();
    }
    flush();
  }
  return out;
};

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");

/** Words pop in as they are spoken; the current word is red with a hand-drawn underline. Keywords stay red and bigger. */
export const Captions = ({ chunks, t, y = 1290, size = 100, keywords = [] }: { chunks: Chunk[]; t: number; y?: number; size?: number; keywords?: string[] }) => {
  const { width } = useVideoConfig();
  const i = chunks.findIndex((c, k) => t >= c.start - 0.05 && t < (chunks[k + 1]?.start ?? c.end + 0.5) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const kw = new Set(keywords.map(norm));
  const items = c.words.map((w) => {
    const big = kw.has(norm(w.word));
    const fs = big ? size * 1.16 : size;
    const m = measureText({ text: w.word, fontFamily: HAND, fontSize: fs, fontWeight: "700" });
    return { w, big, fs, width: m.width };
  });
  const gap = size * 0.28;
  const total = items.reduce((s, x) => s + x.width, 0) + gap * (items.length - 1);
  const fit = Math.min(1, (width - 140) / total);
  let x = -total / 2;
  return (
    <svg width={width} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${width / 2} ${y}) scale(${fit})`}>
        {items.map(({ w, big, fs, width: ww }, k) => {
          const x0 = x;
          x += ww + gap;
          const lt = t - w.start + 0.06;
          if (lt < 0) return null;
          const s = interpolate(lt, [0, 0.07, 0.16], [0.4, 1.18, 1], clamp);
          const rot = (random(`cr${w.start}`) * 2 - 1) * 4 * interpolate(lt, [0, 0.16], [1, 0.35], clamp);
          const current = t >= w.start - 0.03 && t < w.end + 0.08;
          const col = current || big ? ACCENT : INK;
          const ul = interpolate(t, [w.start, w.start + 0.16], [0, 1], clamp);
          const cx = x0 + ww / 2;
          return (
            <g key={k} transform={`translate(${cx} 0) rotate(${rot}) scale(${s}) translate(${-cx} 0)`}>
              <text x={x0} y={0} fontFamily={HAND} fontWeight={700} fontSize={fs} fill={col} stroke={PAPER} strokeWidth={fs * 0.28} strokeLinejoin="round" paintOrder="stroke">
                {w.word}
              </text>
              {current && <Ink d={`M${x0} ${fs * 0.22} q${ww * 0.25} ${-12} ${ww * 0.5} 0 t${ww * 0.5} -4`} p={ul} color={ACCENT} width={9} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
