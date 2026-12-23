// Test B: "Carnet", hand-drawn ink line art on paper. Every shape draws itself on its word.
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Caveat";
import { Sfx, useBeatFrames, useCaption, Voiceover } from "../shared";

const { fontFamily } = loadFont("normal", { weights: ["700"], subsets: ["latin"] });

const INK = "#222";
const ACCENT = "#E4572E";
const PAPER = "#F5F0E6";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A path that draws itself over `dur` frames starting at `at`. */
const Draw = ({ d, at, dur = 18, color = INK, width = 7, len = 1200 }: { d: string; at: number; dur?: number; color?: string; width?: number; len?: number }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};

const Label = ({ x, y, at, children, color = INK, size = 64 }: { x: number; y: number; at: number; children: string; color?: string; size?: number }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 8], [0, 1], clamp);
  return (
    <text x={x} y={y} fontFamily={fontFamily} fontSize={size} fill={color} opacity={o} textAnchor="middle">
      {children}
    </text>
  );
};

export const Carnet = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBeatFrames();

  // The camera moves gently from one drawing to the next across a page wider than the frame.
  const camX = interpolate(frame, [0, b.eyes, b.eyes + 15, b.brain, b.brain + 15, b.phrase, b.phrase + 15], [0, 0, -380, -380, -900, -900, -1180], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const wobble = Math.sin(frame / 30) * 1.5;
  const { words, active } = useCaption(frame, fps, 5);

  // Clock hands at 3:12.
  const handH = { x: 400 + Math.cos(((3.2 * 30 - 90) * Math.PI) / 180) * 70, y: 460 + Math.sin(((3.2 * 30 - 90) * Math.PI) / 180) * 70 };
  const handM = { x: 400 + Math.cos(((12 * 6 - 90) * Math.PI) / 180) * 110, y: 460 + Math.sin(((12 * 6 - 90) * Math.PI) / 180) * 110 };

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Voiceover />
      <Sfx at={b.clock} file="tick.wav" />
      <Sfx at={b.eyes} file="pop.wav" volume={0.4} />
      <Sfx at={b.silence} file="drone.wav" volume={0.35} />
      <Sfx at={b.brain} file="whoosh.wav" volume={0.4} />
      <Sfx at={b.mail} file="pop.wav" volume={0.4} />
      <Sfx at={b.phrase} file="heartbeat.wav" volume={0.8} />

      {/* Notebook lines */}
      {new Array(14).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 70 + i * 74, height: 2, background: "#D8CFBF" }} />
      ))}
      <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 3, background: "#E9A99A" }} />

      <svg width={3400} height={1080} style={{ position: "absolute", left: 0, top: 0, translate: `${camX}px ${wobble}px` }}>
        {/* Clock */}
        <Draw d="M400 300 a160 160 0 1 1 -0.1 0" at={b.clock} len={1010} />
        <Draw d={`M400 460 L${handH.x} ${handH.y}`} at={b.clock + 10} dur={8} width={10} color={ACCENT} len={80} />
        <Draw d={`M400 460 L${handM.x} ${handM.y}`} at={b.clock + 14} dur={8} width={7} len={120} />
        <Label x={400} y={720} at={b.clock + 6}>3h12</Label>

        {/* Wide open eyes */}
        <Draw d="M850 470 a80 80 0 1 1 -0.1 0" at={b.eyes} len={510} />
        <Draw d="M1060 470 a80 80 0 1 1 -0.1 0" at={b.eyes + 3} len={510} />
        <Draw d="M850 530 a20 20 0 1 1 -0.1 0" at={b.eyes + 10} width={22} len={130} />
        <Draw d="M1060 530 a20 20 0 1 1 -0.1 0" at={b.eyes + 12} width={22} len={130} />
        <Draw d="M780 440 q70 -60 140 -10 M990 430 q70 -60 140 -10" at={b.eyes + 14} dur={10} width={5} len={400} />
        <Label x={955} y={760} at={b.silence} color="#777" size={56}>chut…</Label>

        {/* Brain as a scribble cloud */}
        <Draw
          d="M1420 560 q-60 -10 -50 -80 q-10 -70 70 -80 q20 -70 100 -50 q60 -50 120 0 q80 -20 100 50 q70 20 50 90 q30 70 -50 90 q-20 60 -100 40 q-60 40 -120 0 q-80 20 -120 -60 z"
          at={b.brain}
          dur={22}
          len={1400}
        />
        <Draw d="M1480 470 q40 40 90 0 q40 -40 80 10 M1500 560 q60 -30 120 10" at={b.brain + 16} width={5} len={500} />

        {/* Unsent mail */}
        <Draw d="M1880 380 h260 v170 h-260 z" at={b.mail} dur={14} len={900} />
        <Draw d="M1880 380 l130 95 l130 -95" at={b.mail + 10} dur={10} len={400} />
        <Label x={2010} y={640} at={b.mail + 12} color={ACCENT}>pas envoyé</Label>

        {/* Odd sentence */}
        <Draw d="M2240 360 h360 q30 0 30 30 v150 q0 30 -30 30 h-260 l-60 60 v-60 h-40 q-30 0 -30 -30 v-150 q0 -30 30 -30 z" at={b.phrase} dur={18} len={1500} />
        <Label x={2420} y={505} at={b.phrase + 12} size={110} color={ACCENT}>?!</Label>
        <Draw d="M2100 840 h180 l30 -80 l40 160 l40 -200 l40 120 h400" at={b.phrase + 4} dur={20} color={ACCENT} width={6} len={1100} />
      </svg>

      <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", fontFamily, fontSize: 64, color: INK }}>
        {words.map((w, i) => (
          <span key={i} style={{ marginRight: 16, color: i === active ? ACCENT : INK, textDecoration: i === active ? "underline" : "none" }}>
            {w.word}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
