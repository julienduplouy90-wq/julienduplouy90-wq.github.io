// Couche « premium » des Shorts voix (v3) : plein écran (scène 420–1380, sous-titres à y≈1520),
// transitions en révélation d'encre avec chevauchement, caméra qui flotte, sous-titres au surligneur,
// poussière d'encre, grain papier et vignettage.
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { measureText } from "@remotion/layout-utils";
import { ACCENT, HAND, Ink, INK, Paper, PAPER, useT } from "../film2/kit2";
import { Sfx } from "../film2/shots";
import { BoilDefs, Chunk, Drawn, KTitle, makeChunks } from "./fx";
import { timing, VOData } from "./voshort";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const CX = 540;
export const STAGE_Y = 900; // centre of the stage
export const TITLE_Y = 290;
export const CAP_Y = 1530;
const OVER = 10; // frames of overlap for the ink reveal

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");

// ---------- Reveal transition ----------
export type Reveal = "circle" | "corner" | "bottom" | "top" | "diag";
const origin = (r: Reveal): [number, number] =>
  r === "corner" ? [1080, 0] : r === "bottom" ? [540, 1920] : r === "top" ? [540, 0] : r === "diag" ? [0, 1920] : [540, 900];

const RevealIn = ({ kind, children }: { kind: Reveal; children: React.ReactNode }) => {
  const f = useCurrentFrame();
  const [x, y] = origin(kind);
  const k = interpolate(f, [0, OVER], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const R = 2400 * k;
  const ring = interpolate(f, [0, OVER, OVER + 4], [1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: k < 1 ? `circle(${R}px at ${x}px ${y}px)` : undefined }}>{children}</AbsoluteFill>
      {ring > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "url(#boil)" }}>
          <circle cx={x} cy={y} r={Math.max(1, R)} fill="none" stroke={INK} strokeWidth={26 * ring} opacity={0.9} />
          <circle cx={x} cy={y} r={Math.max(1, R - 40)} fill="none" stroke={ACCENT} strokeWidth={10 * ring} opacity={0.7} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

/** Camera settle + gentle float for the whole shot. */
const Settle = ({ children }: { children: React.ReactNode }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 16], [1.07, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dy = Math.sin(f / 38) * 6;
  const rot = Math.sin(f / 52) * 0.35;
  return <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${s}) rotate(${rot}deg)`, transformOrigin: "50% 48%" }}>{children}</AbsoluteFill>;
};

// ---------- Overlays ----------
const Ambient = () => {
  const t = useT();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {new Array(22).fill(0).map((_, i) => {
        const x = random(`ax${i}`) * 1080 + Math.sin(t * 0.6 + i) * 18;
        const sp = 18 + random(`as${i}`) * 30;
        const y = (((random(`ay${i}`) * 2000 - t * sp) % 2000) + 2000) % 2000 - 40;
        const r = 2.5 + random(`ar${i}`) * 4.5;
        const star = i % 6 === 0;
        return star ? (
          <path key={i} d={`M${x} ${y - 9} L${x} ${y + 9} M${x - 9} ${y} L${x + 9} ${y}`} stroke={ACCENT} strokeWidth={3} strokeLinecap="round" opacity={0.35} />
        ) : (
          <circle key={i} cx={x} cy={y} r={r} fill={INK} opacity={0.12} />
        );
      })}
    </svg>
  );
};

const Grain = () => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.09 }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 6} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#grain)" />
    </svg>
  );
};

const Vignette = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 60%, rgba(70,48,30,0.20) 100%)", pointerEvents: "none" }} />
);

// ---------- Captions with a marker swipe ----------
export const PCaptions = ({ chunks, t, y = CAP_Y, size = 106, keywords = [] }: { chunks: Chunk[]; t: number; y?: number; size?: number; keywords?: string[] }) => {
  const i = chunks.findIndex((c, k) => t >= c.start - 0.05 && t < (chunks[k + 1]?.start ?? c.end + 0.5) - 0.05);
  if (i < 0) return null;
  const c = chunks[i];
  const kw = new Set(keywords.map(norm));
  const items = c.words.map((w) => {
    const big = kw.has(norm(w.word));
    const fs = big ? size * 1.15 : size;
    const m = measureText({ text: w.word, fontFamily: HAND, fontSize: fs, fontWeight: "700" });
    return { w, big, fs, width: m.width };
  });
  const gap = size * 0.28;
  const total = items.reduce((s, x) => s + x.width, 0) + gap * (items.length - 1);
  const fit = Math.min(1, 940 / total);
  const lift = interpolate(t - c.start, [-0.05, 0.12], [24, 0], clamp);
  let x = -total / 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(540 ${y + lift}) scale(${fit})`}>
        {items.map(({ w, big, fs, width: ww }, k) => {
          const x0 = x;
          x += ww + gap;
          const lt = t - w.start + 0.06;
          if (lt < 0) return null;
          const s = interpolate(lt, [0, 0.07, 0.16], [0.5, 1.14, 1], clamp);
          const rot = (random(`pc${w.start}`) * 2 - 1) * 3 * interpolate(lt, [0, 0.16], [1, 0.3], clamp);
          const current = t >= w.start - 0.03 && t < w.end + 0.08;
          const mk = interpolate(t, [w.start - 0.03, w.start + 0.12], [0, 1], clamp);
          const cx = x0 + ww / 2;
          return (
            <g key={k} transform={`translate(${cx} 0) rotate(${rot}) scale(${s}) translate(${-cx} 0)`}>
              {current && <rect x={x0 - 12} y={-fs * 0.66} width={(ww + 24) * mk} height={fs * 0.78} rx={14} fill={ACCENT} opacity={0.2} transform={`skewX(-8)`} />}
              <text x={x0} y={0} fontFamily={HAND} fontWeight={700} fontSize={fs} fill={current || big ? ACCENT : INK} stroke={PAPER} strokeWidth={fs * 0.24} strokeLinejoin="round" paintOrder="stroke">
                {w.word}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

// ---------- Title with an underline swoosh ----------
export const PTitle = ({ text, t, at = 0.05, size = 128, color = INK, highlight, y = TITLE_Y }: { text: string; t: number; at?: number; size?: number; color?: string; highlight?: string; y?: number }) => {
  const n = Array.from(text).length;
  const land = at + n * 0.022 + 0.15;
  const w = Math.min(900, measureText({ text: text.split("\n")[0], fontFamily: HAND, fontSize: size, fontWeight: "700" }).width);
  const p = interpolate(t, [land, land + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <KTitle text={text} t={t} at={at} y={y} size={size} color={color} highlight={highlight} />
      <Ink d={`M${540 - w / 2} ${y + size * 0.3} q${w * 0.5} ${-18} ${w} 4`} p={p} color={ACCENT} width={9} />
    </>
  );
};

/** Soft warm spotlight + ground shadow under the main subject. */
export const Spot = ({ x = CX, y = STAGE_Y, r = 420, shadowY }: { x?: number; y?: number; r?: number; shadowY?: number }) => (
  <g>
    <defs>
      <radialGradient id={`sp${x}${y}`}>
        <stop offset="0%" stopColor="#FFF6E2" stopOpacity={0.9} />
        <stop offset="100%" stopColor="#FFF6E2" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#sp${x}${y})`} />
    {shadowY !== undefined && <ellipse cx={x} cy={shadowY} rx={r * 0.42} ry={22} fill={INK} opacity={0.1} />}
  </g>
);

// ---------- Shell ----------
export const PremiumShort = ({ VO, shots, voice, music, keywords, tail, musicVolume = 0.1 }: {
  VO: VOData; shots: { C: React.FC; r: Reveal }[]; voice: string; music: string; keywords: string[]; tail: number; musicVolume?: number;
}) => {
  const { fps } = useVideoConfig();
  const { shotStart } = timing(VO);
  const total = VO.duration + tail;
  const chunks = React.useMemo(() => makeChunks(VO.sentences), [VO]);
  const CaptionLayer = () => <PCaptions chunks={chunks} t={useT()} keywords={keywords} />;
  const end = Math.round(total * fps);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <BoilDefs />
      <Paper />
      <Audio src={staticFile(music)} volume={musicVolume} loop />
      <Audio src={staticFile(voice)} volume={1} />
      {shots.map(({ C, r }, i) => {
        const from = Math.round(shotStart(i) * fps);
        const to = i < shots.length - 1 ? Math.min(end, Math.round(shotStart(i + 1) * fps) + OVER) : end;
        const body = (
          <>
            <Paper />
            <Drawn>
              <Settle>
                <C />
              </Settle>
            </Drawn>
          </>
        );
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Plan ${i + 1}`}>
            {i === 0 ? body : <RevealIn kind={r}>{body}</RevealIn>}
            {i > 0 && <Sfx at={0} file="swish.wav" volume={0.3} />}
          </Sequence>
        );
      })}
      <Ambient />
      <Drawn boil={false}>
        <CaptionLayer />
      </Drawn>
      <Vignette />
      <Grain />
    </AbsoluteFill>
  );
};
