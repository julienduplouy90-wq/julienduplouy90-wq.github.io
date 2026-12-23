// Test A: "Nuit douce", a flat rounded vector look with night blue and warm amber.
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Nunito";
import { Sfx, useBeatFrames, useCaption, Voiceover } from "../shared";

const { fontFamily } = loadFont("normal", { weights: ["700", "900"], subsets: ["latin"] });

const C = {
  bg1: "#141B3A",
  bg2: "#26305E",
  lav: "#B9B4F5",
  lavDark: "#8C86E0",
  amber: "#FFB547",
  cream: "#FFF4E0",
  blanket: "#4E5BA6",
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Stars = ({ dim }: { dim: number }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {new Array(40).fill(0).map((_, i) => {
        const x = random(`x${i}`) * 1920;
        const y = random(`y${i}`) * 560;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(frame / 25 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 4 + random(`s${i}`) * 4,
              height: 4 + random(`s${i}`) * 4,
              borderRadius: "50%",
              background: C.cream,
              opacity: tw * dim,
            }}
          />
        );
      })}
    </>
  );
};

const Bubble = ({ x, y, size, progress, children }: { x: number; y: number; size: number; progress: number; children?: React.ReactNode }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: C.cream,
      scale: String(progress),
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
    }}
  >
    {children}
  </div>
);

export const NuitDouce = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = useBeatFrames();

  const pop = (at: number, damping = 12) => spring({ frame: frame - at, fps, config: { damping } });

  const clockIn = pop(b.clock);
  const eyesOpen = frame >= b.eyes;
  const eyePop = pop(b.eyes, 9);
  const dim = interpolate(frame, [b.silence, b.silence + fps], [1, 0.55], clamp);
  const thought = pop(b.brain);
  const mailIn = pop(b.mail, 14);
  const phraseIn = pop(b.phrase, 8);
  const shake = frame > b.phrase ? Math.sin(frame * 1.6) * interpolate(frame, [b.phrase, b.phrase + 20], [6, 0], clamp) : 0;
  const breathe = Math.sin(frame / 22) * 6;
  const zoom = interpolate(frame, [0, 17 * fps], [1, 1.12], { ...clamp, easing: Easing.inOut(Easing.quad) });

  const { words, active } = useCaption(frame, fps);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg1}, ${C.bg2})`, fontFamily }}>
      <Voiceover />
      <Sfx at={b.clock} file="tick.wav" volume={0.5} />
      <Sfx at={b.eyes} file="pop.wav" />
      <Sfx at={b.silence} file="drone.wav" volume={0.5} />
      <Sfx at={b.brain} file="chime.wav" volume={0.35} />
      <Sfx at={b.mail} file="whoosh.wav" volume={0.5} />
      <Sfx at={b.phrase} file="heartbeat.wav" volume={0.8} />

      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: "50% 60%" }}>
        <Stars dim={dim} />
        {/* Moon (crescent drawn with an offset shadow) */}
        <div style={{ position: "absolute", right: 260, top: 110, width: 150, height: 150, borderRadius: "50%", boxShadow: `-34px 18px 0 0 ${C.cream}`, opacity: 0.9 * dim, filter: `drop-shadow(0 0 30px ${C.cream}66)` }} />
        {/* Bed */}
        <div style={{ position: "absolute", left: 360, top: 700, width: 1200, height: 260, borderRadius: 60, background: "#1D2550" }} />
        <div style={{ position: "absolute", left: 420, top: 600, width: 320, height: 150, borderRadius: 75, background: C.cream, opacity: 0.85 }} />
        {/* Head */}
        <div style={{ position: "absolute", left: 470, top: 470 + shake * 0.3, translate: `${shake}px 0px`, width: 220, height: 220, borderRadius: "50%", background: C.lav }}>
          {[70, 140].map((ex) =>
            eyesOpen ? (
              <div key={ex} style={{ position: "absolute", left: ex - 18, top: 90, width: 36, height: 36, borderRadius: "50%", background: C.cream, scale: String(0.6 + 0.4 * eyePop), display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: C.bg1, translate: `${interpolate(frame, [b.mail, b.mail + 10], [0, 8], clamp)}px -4px` }} />
              </div>
            ) : (
              <div key={ex} style={{ position: "absolute", left: ex - 18, top: 108, width: 36, height: 8, borderRadius: 4, background: C.lavDark }} />
            ),
          )}
        </div>
        {/* Blanket */}
        <div style={{ position: "absolute", left: 600, top: 640 + breathe, width: 900, height: 240, borderRadius: "120px 120px 60px 60px", background: C.blanket }} />

        {/* Nightstand + clock */}
        <div style={{ position: "absolute", left: 190, top: 760, width: 220, height: 200, borderRadius: 24, background: "#1D2550" }} />
        <div
          style={{
            position: "absolute",
            left: 175,
            top: 640,
            width: 250,
            height: 120,
            borderRadius: 28,
            background: "#0D1230",
            border: `6px solid ${C.blanket}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: C.amber,
            fontSize: 72,
            fontWeight: 900,
            scale: String(clockIn),
            textShadow: `0 0 30px ${C.amber}`,
          }}
        >
          3:12
        </div>

        {/* Thought bubbles */}
        <Bubble x={760} y={440} size={40} progress={thought} />
        <Bubble x={830} y={370} size={64} progress={pop(b.brain + 4)} />
        <Bubble x={1010} y={250} size={230} progress={pop(b.brain + 8)}>
          <svg width="150" height="110" viewBox="0 0 150 110" style={{ scale: String(mailIn), translate: `${interpolate(mailIn, [0, 1], [-120, 0])}px 0px` }}>
            <rect x="5" y="5" width="140" height="100" rx="14" fill={C.amber} />
            <path d="M8 12 L75 62 L142 12" stroke={C.bg1} strokeWidth="9" fill="none" strokeLinejoin="round" />
          </svg>
        </Bubble>
        <Bubble x={1330} y={300} size={210 * (1 + 0.06 * Math.sin(frame / 4))} progress={phraseIn}>
          <span style={{ fontSize: 110, fontWeight: 900, color: C.bg1 }}>?!</span>
        </Bubble>
      </AbsoluteFill>

      {/* Captions */}
      <div style={{ position: "absolute", bottom: 50, width: "100%", textAlign: "center", fontSize: 54, fontWeight: 800, color: C.cream, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: i === active ? C.amber : C.cream, marginRight: 14 }}>
            {w.word}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
