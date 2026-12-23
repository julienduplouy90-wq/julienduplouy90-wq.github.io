// Test C: "Néon", black background, glowing line icons and big kinetic words over a neuron network.
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Outfit";
import { Sfx, useBeatFrames, useCaption, Voiceover } from "../shared";

const { fontFamily } = loadFont("normal", { weights: ["300", "800"], subsets: ["latin"] });

const CYAN = "#4DE1FF";
const PINK = "#FF5FA2";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const glow = (c: string) => `drop-shadow(0 0 8px ${c}) drop-shadow(0 0 24px ${c})`;

const NODES = new Array(46).fill(0).map((_, i) => ({ x: random(`nx${i}`) * 1920, y: random(`ny${i}`) * 1080, p: random(`np${i}`) * 6.28 }));

const Network = ({ energy }: { energy: number }) => {
  const frame = useCurrentFrame();
  const pts = NODES.map((n) => ({ x: n.x + Math.sin(frame / 60 + n.p) * 18, y: n.y + Math.cos(frame / 70 + n.p) * 18 }));
  const links: [number, number][] = [];
  pts.forEach((a, i) => pts.forEach((c, j) => j > i && Math.hypot(a.x - c.x, a.y - c.y) < 260 && links.push([i, j])));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      {links.map(([i, j], k) => (
        <line key={k} x1={pts[i].x} y1={pts[i].y} x2={pts[j].x} y2={pts[j].y} stroke={CYAN} strokeWidth={1.5} opacity={0.08 + 0.35 * energy * Math.abs(Math.sin(frame / 8 + k))} />
      ))}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3 + 3 * energy} fill={CYAN} opacity={0.3 + 0.5 * energy} />
      ))}
    </svg>
  );
};

/** One big glowing word plus its icon, shown between `from` and `to` frames. */
const Beat = ({ from, to, word, color, icon }: { from: number; to: number; word: string; color: string; icon: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame >= to) return null;
  const s = spring({ frame: frame - from, fps, config: { damping: 14 } });
  const out = interpolate(frame, [to - 6, to], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ filter: glow(color), scale: String(0.7 + 0.3 * s), marginBottom: 30 }}>{icon}</div>
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 140,
          letterSpacing: interpolate(s, [0, 1], [40, 6]),
          color: "white",
          textShadow: `0 0 20px ${color}, 0 0 60px ${color}`,
          opacity: s,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

const stroke = { fill: "none", strokeWidth: 8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Neon = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const b = useBeatFrames();
  const energy = interpolate(frame, [b.silence, b.silence + 10, b.brain, b.brain + 8, b.phrase, b.phrase + 20], [0.3, 0.05, 0.05, 1, 0.6, 1], clamp);
  const flicker = frame >= b.brain && frame < b.brain + 6 ? (frame % 2 ? 0.4 : 1) : 1;
  const { words } = useCaption(frame, fps, 7);
  const vignette = interpolate(frame, [b.silence, b.silence + fps], [0.5, 0.85], { ...clamp, easing: Easing.out(Easing.quad) });

  return (
    <AbsoluteFill style={{ background: "#05060A" }}>
      <Voiceover />
      <Sfx at={b.clock} file="tick.wav" />
      <Sfx at={b.eyes} file="whoosh.wav" volume={0.4} />
      <Sfx at={b.silence} file="drone.wav" volume={0.6} />
      <Sfx at={b.brain} file="chime.wav" volume={0.4} />
      <Sfx at={b.mail} file="pop.wav" volume={0.5} />
      <Sfx at={b.phrase} file="heartbeat.wav" volume={0.9} />

      <div style={{ opacity: flicker }}>
        <Network energy={energy} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(circle, transparent 30%, rgba(0,0,0,${vignette}) 80%)` }} />

      <Beat from={b.clock} to={b.eyes} word="3:12" color={CYAN} icon={<svg width="160" height="160"><circle cx="80" cy="80" r="64" stroke={CYAN} {...stroke} /><path d="M80 80 L80 40 M80 80 L104 92" stroke={CYAN} {...stroke} /></svg>} />
      <Beat from={b.eyes} to={b.silence} word="ÉVEILLÉ" color={CYAN} icon={<svg width="260" height="140"><path d="M20 70 Q130 -10 240 70 Q130 150 20 70 Z" stroke={CYAN} {...stroke} /><circle cx="130" cy="70" r="26" stroke={PINK} {...stroke} /></svg>} />
      <Beat from={b.silence} to={b.brain} word="silence" color="#8A8FFF" icon={<svg width="160" height="140"><path d="M30 50 h30 l40 -35 v110 l-40 -35 h-30 z M120 50 l30 40 M150 50 l-30 40" stroke="#8A8FFF" {...stroke} /></svg>} />
      <Beat from={b.brain} to={b.mail} word="TON CERVEAU" color={PINK} icon={<svg width="200" height="160"><path d="M100 20 C40 20 20 60 30 90 C20 130 70 150 100 130 C130 150 180 130 170 90 C180 60 160 20 100 20 Z M100 20 V130 M60 60 q20 15 40 0 M100 85 q25 15 45 -5" stroke={PINK} {...stroke} /></svg>} />
      <Beat from={b.mail} to={b.phrase} word="CE MAIL" color={CYAN} icon={<svg width="220" height="160"><rect x="20" y="20" width="180" height="120" rx="12" stroke={CYAN} {...stroke} /><path d="M24 28 L110 90 L196 28" stroke={CYAN} {...stroke} /></svg>} />
      <Beat from={b.phrase} to={durationInFrames} word="CETTE PHRASE" color={PINK} icon={<svg width="220" height="170"><path d="M30 20 h160 q15 0 15 15 v80 q0 15 -15 15 h-110 l-35 35 v-35 h-15 q-15 0 -15 -15 v-80 q0 -15 15 -15 z" stroke={PINK} {...stroke} /><text x="110" y="100" textAnchor="middle" fontSize="64" fill={PINK} fontFamily={fontFamily} fontWeight={800}>?!</text></svg>} />

      <div style={{ position: "absolute", bottom: 50, width: "100%", textAlign: "center", fontFamily, fontWeight: 300, fontSize: 44, color: "rgba(255,255,255,0.75)" }}>
        {words.map((w) => w.word).join(" ")}
      </div>
    </AbsoluteFill>
  );
};
