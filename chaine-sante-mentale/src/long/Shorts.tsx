// 3 Shorts (1080×1920) tirés de la vidéo longue : mêmes voix, mêmes dessins, recadrés par une caméra qui suit l'action.
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Composition, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENT, HAND, INK, Ink, Paper, PAPER, useT } from "../film2/kit2";
import { BoilDefs, Drawn } from "../short/fx";
import type { VOData } from "../short/voshort";
import V0 from "../data/longdep-accroche.vo.json";
import V1 from "../data/longdep-acte1.vo.json";
import V2 from "../data/longdep-acte2.vo.json";
import V3 from "../data/longdep-acte3.vo.json";
import V4 from "../data/longdep-acte4.vo.json";
import VS from "../data/longdep-suite.vo.json";
import { Caps, chunksOf, Ctx, ease, norm, useFont, useShot } from "./engine";
import { P1, P2, P4, P5 } from "./Accroche";
import { Signes } from "./Acte1";
import { Couette, Cycle, Voiture, WeekEnds } from "./Acte2";
import { Envie } from "./Acte3";
import { Envoye, Mars, Notes, Ouverts, Reponse } from "./Acte4";
import { G } from "../film2/cast";
import { Visage } from "./props";

type At = (k?: number, w?: string, nth?: number) => number;
type Vue = [cx: number, cy: number, largeur: number];
type Plan = { slug: string; VO: VOData; s: number; n?: number; C: React.FC; vue: (t: number, at: At) => Vue; pause?: number; nuit?: boolean };
const FPS = 30, W = 1080, H = 1920, STAGE = 880, OVER = 8;
/** Passe d'un cadrage à l'autre à l'instant a (ou coupe franche si d = 0). */
const pan = (t: number, a: number, v0: Vue, v1: Vue, d = 0.7): Vue => { if (d === 0) return t < a ? v0 : v1; const k = ease(t, a, a + d); return [0, 1, 2].map((i) => v0[i] + (v1[i] - v0[i]) * k) as Vue; };

const temps = (p: Plan) => {
  const S = p.VO.sentences, e = p.s + (p.n ?? 1);
  const t0 = Math.max(0, S[p.s].start - 0.06), next = e < S.length ? S[e].start - 0.06 : p.VO.duration;
  const t1 = Math.min(next, S[e - 1].end + (p.pause ?? 0.7));
  return { t0, d: Math.max(S[e - 1].end - t0 + 0.15, t1 - t0) };
};
const Scene = ({ p, d, t0 }: { p: Plan; d: number; t0: number }) => {
  const t = useT(), f = useCurrentFrame();
  const at: At = (q = 0, w, nth = 0) => {
    const s = p.VO.sentences[p.s + q];
    if (!w) return s.start - t0;
    const ex = s.words.filter((x) => norm(x.word) === norm(w)), hits = ex.length ? ex : s.words.filter((x) => norm(x.word).includes(norm(w)));
    if (!hits.length) throw new Error(`Short ${p.slug} : « ${w} » absent`);
    return (hits[nth] ?? hits[hits.length - 1]).start - t0;
  };
  const [cx, cy, l] = p.vue(t, at), k = W / l;
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [0, OVER], [0, 1], { extrapolateRight: "clamp" }), overflow: "hidden" }}>
      <Paper />
      <AbsoluteFill style={p.nuit ? undefined : { maskImage: "linear-gradient(transparent 440px, #000 470px)", WebkitMaskImage: "linear-gradient(transparent 440px, #000 470px)" }}>
      <div style={{ position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${W / 2 - cx * k}px, ${STAGE - cy * k}px) scale(${k})` }}>
        <Ctx.Provider value={{ at, dur: d }}><Sequence width={1920} height={1080} layout="none"><Drawn><p.C /></Drawn></Sequence></Ctx.Provider>
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Suite = () => {
  const { t } = useShot();
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <Ink d="M540 1030 V1330 M540 1100 L430 1230 M540 1100 L650 1230" width={14} /><G x={540} y={800} s={2.3}><Visage mouth="smile" brows="relaxed" /></G>
      <g opacity={ease(t, 0.3, 0.7)}>{["L'histoire complète", "sur ma chaîne"].map((l, i) => <text key={l} x={540} y={350 + i * 130} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={i ? 140 : 112} fill={i ? ACCENT : INK}>{l}</text>)}</g>
      <text x={540} y={1400} textAnchor="middle" fontFamily="sans-serif" fontWeight={600} fontSize={36} fill={INK} opacity={ease(t, 0.8, 1.2)}>Info, pas un diagnostic · 3114, gratuit, 24h/24</text>
    </svg>
  );
};
const FIN = VS.duration + 1.3;
const duree = (P: Plan[]) => P.reduce((s, p) => s + temps(p).d, 0) + FIN;
const ShortLong = ({ plans, titre, music, keywords }: { plans: Plan[]; titre: [string, string]; music: string; keywords: string[] }) => {
  const { fps } = useVideoConfig(), t = useT(), ok = useFont();
  if (!ok) return null;
  let a = 0;
  const L = plans.map((p) => { const { t0, d } = temps(p), deb = a; a += d; return { p, t0, d, deb }; });
  const nuit = L.filter(({ p }) => p.nuit).reduce((m, l) => Math.max(m, l.deb + l.d + 0.3), 0);
  const total = a + FIN, F = (x: number) => Math.round(x * fps);
  const caps = L.flatMap(({ p, t0, deb }) => chunksOf({ ...p.VO, sentences: p.VO.sentences.slice(p.s, p.s + (p.n ?? 1)) }, 24).map((c) => ({ start: c.start - t0 + deb, end: c.end - t0 + deb, words: c.words.map((w) => ({ ...w, start: w.start - t0 + deb, end: w.end - t0 + deb })) })));
  const capsFin = chunksOf(VS, 24).map((c) => ({ start: c.start + a, end: c.end + a, words: c.words.map((w) => ({ ...w, start: w.start + a, end: w.end + a })) }));
  const op = interpolate(t, [0, 0.01, a - 0.2, a], [1, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <style>{"svg{overflow:visible}"}</style><BoilDefs />
      <Audio src={staticFile(music)} volume={(f) => 0.09 * interpolate(f / fps, [0, 0.5, total - 0.8, total - 0.05], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {L.map(({ p, t0, d, deb }, i) => (
        <React.Fragment key={i}>
          <Sequence from={F(deb)} durationInFrames={F(deb + d) - F(deb) + OVER}><Scene p={p} d={d} t0={t0} /></Sequence>
          <Sequence from={F(deb)} durationInFrames={F(deb + d) - F(deb)}><Audio src={staticFile(`vo-longdep-${p.slug}.mp3`)} trimBefore={F(t0)} /></Sequence>
        </React.Fragment>
      ))}
      <Sequence from={F(a)}><AbsoluteFill><Paper /><Drawn><Ctx.Provider value={{ at: () => 0, dur: FIN }}><Suite /></Ctx.Provider></Drawn></AbsoluteFill><Audio src={staticFile("vo-longdep-suite.mp3")} /></Sequence>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }} opacity={op}>
        {t < nuit && <rect x={60} y={196} width={960} height={250} rx={36} fill={PAPER} />}
        {titre.map((l, i) => <text key={l} x={540} y={300 + i * 110} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={104} fill={i ? ACCENT : INK}>{l}</text>)}
      </svg>
      <Caps chunks={[...caps, ...capsFin]} keywords={keywords} size={92} x0={540} y0={1530} max={900} w={W} h={H} />
    </AbsoluteFill>
  );
};

const FACE: Vue = [960, 500, 900], TEL: Vue = [960, 480, 820];
const accroche: Plan = { slug: "accroche", VO: V0, s: 0, C: P1, nuit: true, vue: () => [950, 500, 1020] };
const vibre: Plan = { slug: "accroche", VO: V0, s: 1, n: 2, C: P2, nuit: true, vue: () => TEL };
const doigts: Plan = { slug: "accroche", VO: V0, s: 4, C: P4, nuit: true, vue: () => [960, 395, 820], pause: 1.3 };
const A: Plan[] = [accroche, vibre, doigts,
  { slug: "accroche", VO: V0, s: 5, n: 2, C: P5, nuit: true, vue: (t, at) => pan(t, at(1) - 0.05, [1060, 480, 1180], FACE, 0) },
  { slug: "acte1", VO: V1, s: 12, n: 4, C: Signes, vue: (t, at) => t < at(2) - 0.5 ? pan(t, at(1) - 0.5, [960, 480, 1560], [560, 520, 800]) : t < at(3) - 0.5 ? pan(t, at(2) - 0.5, [560, 520, 800], [1360, 520, 800]) : pan(t, at(3) - 0.5, [1360, 520, 800], [960, 470, 1560]) }];
const B: Plan[] = [
  { slug: "acte2", VO: V2, s: 5, C: Voiture, vue: () => [980, 520, 1560] }, { slug: "acte2", VO: V2, s: 6, C: WeekEnds, vue: () => [960, 510, 900] },
  { slug: "acte2", VO: V2, s: 7, C: Cycle, vue: (t, at) => { const g: Vue = [715, 490, 1000], d: Vue = [1225, 490, 1000]; return t < at(0, "Et") + 2.1 ? pan(t, at(0, "il", 3), d, g, 0.9) : pan(t, at(0, "Et") + 2.1, g, [1015, 510, 1560], 0.6); } }, { slug: "acte2", VO: V2, s: 8, C: Couette, vue: (t, at) => pan(t, at(0, "réalité") - 0.5, [710, 640, 1050], [1450, 560, 800]) },
  { slug: "acte3", VO: V3, s: 24, C: Envie, vue: (t, at) => pan(t, at(0, "dans") - 0.2, [960, 560, 800], [960, 440, 1420], 0) }];
const Cc: Plan[] = [accroche, vibre, doigts,
  { slug: "acte4", VO: V4, s: 0, C: Mars, vue: () => [890, 520, 1580] },
  { slug: "acte4", VO: V4, s: 6, n: 2, C: Ouverts, vue: (t, at) => pan(t, at(1, "Mais") - 0.6, [950, 500, 1020], [780, 500, 1020]) },
  { slug: "acte4", VO: V4, s: 8, n: 2, C: Reponse, vue: (t, at) => t < at(1, "Et") - 0.05 ? (t > at(1) ? FACE : TEL) : pan(t, at(1, "Et"), TEL, [960, 520, 1200]) },
  { slug: "acte4", VO: V4, s: 10, C: Envoye, vue: () => [945, 480, 1300] },
  { slug: "acte4", VO: V4, s: 11, n: 2, C: Notes, vue: (t, at) => pan(t, at(1, "sourit") - 0.15, [1120, 500, 1080], FACE, 0), pause: 1.8 }];
const K = ["rien", "envie", "plaisir", "piège", "action", "après", "ouverts", "Moyen", "sourit", "vrai", "dépression", "noir"];
const S: [string, Plan[], [string, string], string][] = [
  ["Short-Long-Accroche", A, ["Personne", "n'a rien vu"], "musique-longdep-acte1.mp3"],
  ["Short-Long-Piege", B, ["Le piège", "de la dépression"], "musique-longdep-acte2.mp3"],
  ["Short-Long-Moyen", Cc, ["« Ça va ? »", "un an plus tard"], "musique-longdep-acte4.mp3"]];
export const LongShortsRoot = () => <>{S.map(([id, plans, titre, music]) => <Composition key={id} id={id} component={() => <ShortLong plans={plans} titre={titre} music={music} keywords={K} />} durationInFrames={Math.round(duree(plans) * FPS)} fps={FPS} width={W} height={H} />)}</>;
