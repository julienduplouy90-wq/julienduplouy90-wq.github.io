// Shorts face caméra : Julien à l'image, dessins du Carnet autour de lui, sous-titres mot à mot, 3114.
// Trois cadrages : "plein" (lui seul, z = zoom), "haut" (dessin sur papier en haut, lui en bas), "papier" (dessin plein écran).
import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { INK, Paper, PAPER } from "../film2/kit2";
import { HaloDefs } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { BoilDefs, Drawn } from "../short/fx";
import { makeChunksV2 } from "../short/chunks";
import { Bandeau3114, VCaptions, word } from "../short/viral";
import { VOData } from "../short/voshort";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const PLI = 740; // bord bas du papier dans le cadrage "haut"
export type Cadre = "plein" | "haut" | "papier";
/** C : dessin du plan. z : zoom de début et de fin sur le visage. cy : hauteur du visage dans la vidéo, centre du zoom. */
export type Plan = { cadre: Cadre; C?: React.FC; z?: [number, number]; suite?: boolean };
export const FACE_TAIL = 0.15;
export const faceSeconds = (VO: VOData) => VO.duration + FACE_TAIL;
export const mots = (VO: VOData) => (i: number, w: string) => word(VO, i, w);

/** Une phrase = une unité de sous-titres : on ne mélange jamais la fin d'une phrase et le début de la suivante. */
const phrases = (S: VOData["sentences"]) => S.flatMap((s) => {
  let i = 0;
  return s.text.split(/(?<=[.?!…])\s+(?=[A-ZÀÉÈ«])/).map((text) => {
    const n = text.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length;
    const words = s.words.slice(i, i + n); i += n;
    return { ...s, text, words };
  }).filter((x) => x.words.length);
});
const bord = "M0 0 q90 -14 180 2 t180 -4 t180 6 t180 -6 t180 4 t180 -2";
export const FaceShort = ({ VO, plans, slug, musique, volume = 0.085, visageY = 690, fin3114 = true }: { VO: VOData & { coupes?: number[] }; plans: Plan[]; slug: string; musique: string; volume?: number; visageY?: number; fin3114?: boolean }) => {
  const { fps, durationInFrames: end } = useVideoConfig();
  const frame = useCurrentFrame();
  if (plans.length !== VO.sentences.length) throw new Error(`${plans.length} plans pour ${VO.sentences.length} phrases`);
  const chunks = React.useMemo(() => makeChunksV2(phrases(VO.sentences)), [VO]);
  const D = VO.sentences.map((s) => Math.round(s.start * fps));
  const F = (i: number) => (i < D.length - 1 ? D[i + 1] : end);
  let k = 0; D.forEach((d, i) => { if (frame >= d) k = i; });
  const P = plans[k], q = (frame - D[k]) / Math.max(1, F(k) - D[k]);
  // Papier du haut : descend quand un plan "haut" arrive, remonte quand il s'en va.
  const haut = (i: number) => (i >= 0 && plans[i]?.cadre === "haut" ? 1 : 0);
  const av = P.cadre === "papier" ? haut(k) : haut(k - 1);
  const h = interpolate(frame - D[k], [0, 9], [av, haut(k)], { ...clamp, easing: Easing.out(Easing.cubic) });
  // Léger recadrage à chaque coupe dans une phrase : la reprise se lit comme un choix de montage.
  const dans = (VO.coupes ?? []).filter((c) => Math.round(c * fps) > D[k] && Math.round(c * fps) <= frame).length;
  const z = interpolate(q, [0, 1], P.z ?? [1.02, 1.07], clamp) * (dans % 2 ? 1.055 : 1);
  const dy = h * 385; // la tête passe sous le papier
  const b = fin3114 ? interpolate(frame, [D[2], D[2] + 12], [0, 1], clamp) : 1;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <BoilDefs />
      <Audio src={staticFile(musique)} volume={(f) => volume * interpolate(f, [0, 6, end - 14, end], [0.4, 1, 1, 0.3], clamp)} />
      <Audio src={staticFile(`vo-face-${slug}.mp3`)} volume={1} />
      <AbsoluteFill style={{ transform: `translateY(${dy}px) scale(${z})`, transformOrigin: `540px ${visageY}px` }}>
        <OffthreadVideo src={staticFile(`face-${slug}.mp4`)} muted style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(20,14,8,0.34) 100%)" }} />
      {h > 0.01 && (
        <AbsoluteFill style={{ transform: `translateY(${(h - 1) * (PLI + 40)}px)` }}>
          <div style={{ position: "absolute", inset: 0, height: PLI, overflow: "hidden" }}><Paper /></div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <g transform={`translate(0 ${PLI})`}><path d={`${bord} V-30 H0 z`} fill={PAPER} /><path d={bord} fill="none" stroke={INK} strokeWidth={10} /></g>
          </svg>
        </AbsoluteFill>
      )}
      {plans.map(({ C, cadre, suite }, i) => (
        <Sequence key={i} from={D[i]} durationInFrames={F(i) - D[i]} name={`Plan ${i + 1}`}>
          {cadre === "papier" ? <Feuille d={F(i) - D[i]}>{C && <Drawn><svg width={0} height={0}><HaloDefs /></svg><C /></Drawn>}</Feuille> : C && <Drawn><svg width={0} height={0}><HaloDefs /></svg>{cadre === "haut" ? <AbsoluteFill style={{ transform: `translateY(${(h - 1) * (PLI + 40)}px) scale(0.77)`, transformOrigin: "540px 280px" }}><C /></AbsoluteFill> : <C />}</Drawn>}
          {i > 0 && !suite && <Sfx at={0} file="swish.wav" volume={0.16} />}
        </Sequence>
      ))}
      <Drawn boil={false}><VCaptions chunks={chunks} t={frame / fps} y={1545} size={112} /></Drawn>
      {b > 0 && <Bandeau3114 o={b} />}
    </AbsoluteFill>
  );
};
/** Feuille plein écran : arrive par la droite, repart par la gauche. */
const Feuille = ({ d, children }: { d: number; children: React.ReactNode }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [1100, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) + interpolate(f, [d - 5, d], [0, -1100], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ transform: `translateX(${x}px)`, boxShadow: "0 0 40px rgba(0,0,0,0.35)" }}><Paper />{children}</AbsoluteFill>;
};
/** Autocollant : contour papier épais autour d'un dessin, pour rester lisible par-dessus la vidéo. */
export const Colle = ({ children, e = 13 }: { children: React.ReactNode; e?: number }) => (
  <g style={{ filter: [[e, 0], [-e, 0], [0, e], [0, -e]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${PAPER})`).join(" ") + " drop-shadow(0 8px 10px rgba(0,0,0,0.25))" }}>{children}</g>
);
