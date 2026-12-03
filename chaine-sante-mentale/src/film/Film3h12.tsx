// "3h12" — wordless film built from scenes.md, following CLAUDE.md.
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { Bedroom } from "./Bedroom";
import { Salon } from "./Salon";
import { Paper, PAPER, useT } from "./kit";

export const FILM_SECONDS = 186;
export const MUSIC = "musique-provisoire.mp3"; // replace with a YouTube Audio Library track in public/

/** A page sliding in from the right over the previous one, with a soft shadow on its edge. */
const PageTurn = ({ at, children }: { at: number; children: React.ReactNode }) => {
  const t = useT();
  const x = interpolate(t, [at, at + 1], [1920, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ translate: `${x}px 0px`, boxShadow: x > 0 ? "-30px 0 60px rgba(0,0,0,0.18)" : "none" }}>
      <Paper>{children}</Paper>
    </AbsoluteFill>
  );
};

const Sfx = ({ at, file, volume = 0.6 }: { at: number; file: string; volume?: number }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} layout="none" name={`${file} @${at}s`}>
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
    </Sequence>
  );
};

/** Music: cut dead at the twist (80 s), silence, then back softly with the page turn. */
const musicVolume = (s: number) =>
  0.32 *
  interpolate(s, [0, 2, 79.9, 80, 100, 104, 183, 186], [0, 1, 1, 0, 0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Heartbeats speed up from 48 s to the twist, then slow down and stop.
const HEARTBEATS: number[] = (() => {
  const out: number[] = [];
  let s = 48;
  while (s < 88) {
    out.push(s);
    const bpm = s < 65 ? 60 + ((s - 48) / 17) * 50 : s < 80 ? 115 : 115 - (s - 80) * 6;
    s += 60 / bpm;
  }
  return out;
})();

export const Film3h12 = () => {
  const t = useT();
  const { fps } = useVideoConfig();
  const fadeOut = interpolate(t, [184.6, 186], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Audio src={staticFile(MUSIC)} volume={(f) => musicVolume(f / fps)} />

      {/* Scenes 1–2 */}
      {[13, 13.4, 13.8, 14.2, 14.6, 15, 15.4, 15.8].map((s) => (
        <Sfx key={s} at={s} file="tick.wav" volume={0.35} />
      ))}
      <Sfx at={16} file="tick.wav" volume={0.8} />
      <Sfx at={19} file="pop.wav" volume={0.7} />
      {/* Scene 3–5 */}
      <Sfx at={26} file="pop.wav" volume={0.4} />
      <Sfx at={32} file="pop.wav" volume={0.5} />
      <Sfx at={38} file="pop.wav" volume={0.6} />
      <Sfx at={28} file="drone.wav" volume={0.25} />
      <Sfx at={45} file="drone.wav" volume={0.35} />
      <Sfx at={51} file="drone.wav" volume={0.45} />
      <Sfx at={57} file="drone.wav" volume={0.55} />
      <Sfx at={63} file="drone.wav" volume={0.65} />
      <Sfx at={69} file="drone.wav" volume={0.75} />
      <Sfx at={74} file="drone.wav" volume={0.75} />
      {HEARTBEATS.map((s) => (
        <Sfx key={s} at={s} file="heartbeat.wav" volume={s < 80 ? 0.35 + (s - 48) / 80 : 0.5} />
      ))}
      <Sfx at={65} file="whoosh.wav" volume={0.5} />
      {/* Scene 6: twist */}
      <Sfx at={83.1} file="thump.wav" volume={1} />
      <Sfx at={90} file="whoosh.wav" volume={0.25} />
      {/* Scenes 7–8 */}
      <Sfx at={100} file="page.wav" volume={0.9} />
      <Sfx at={104} file="chime.wav" volume={0.3} />
      {[128, 135, 142].map((s) => (
        <Sfx key={s} at={s} file="whoosh.wav" volume={0.35} />
      ))}
      {[131, 138, 145].map((s) => (
        <Sfx key={s} at={s} file="pop.wav" volume={0.35} />
      ))}
      <Sfx at={146} file="chime.wav" volume={0.25} />
      {/* Scenes 9–10 */}
      <Sfx at={150} file="page.wav" volume={0.9} />
      <Sfx at={171} file="chime.wav" volume={0.3} />

      <Paper>{t < 101.2 && <Bedroom />}</Paper>
      {t >= 100 && t < 151.2 && (
        <PageTurn at={100}>
          <Salon />
        </PageTurn>
      )}
      {t >= 150 && (
        <PageTurn at={150}>
          <Bedroom />
        </PageTurn>
      )}
      <AbsoluteFill style={{ background: PAPER, opacity: fadeOut }} />
    </AbsoluteFill>
  );
};
