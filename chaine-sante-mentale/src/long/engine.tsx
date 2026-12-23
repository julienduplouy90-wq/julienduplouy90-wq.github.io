// Moteur des vidéos longues 16:9 (style Carnet) : un chapitre = une composition.
// Titre en haut, scène au centre (y 200–840), sous-titres à y ≈ 935, batterie de Plume en bas à droite.
import React, { createContext, useContext } from "react";
import { loadFont } from "@remotion/google-fonts/Caveat";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { measureText } from "@remotion/layout-utils";
import { ACCENT, Cam, HAND, Ink, INK, Paper, PAPER, tween, usePop, useT } from "../film2/kit2";
import { Sfx } from "../film2/shots";
import { BoilDefs, Drawn, Word } from "./../short/fx";
import { VOData } from "../short/voshort";

export const W = 1920, H = 1080, CX = 960, CY = 500, CAP_Y = 938;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");

// ---------- Repères de temps d'un plan ----------
type ShotCtx = { at: (k?: number, word?: string, nth?: number) => number; dur: number };
export const Ctx = createContext<ShotCtx>({ at: () => 0, dur: 5 });
/** at(k, mot) = instant local du mot dans la k-ième phrase du plan ; at(k) = début de cette phrase. */
export const useShot = () => ({ t: useT(), ...useContext(Ctx) });

export type In = "cut" | "fade" | "ink" | "page";
export type Shot = { n?: number; C: React.FC; i?: In };

const Enter = ({ kind, children }: { kind: In; children: React.ReactNode }) => {
  const f = useCurrentFrame();
  if (kind === "cut") return <AbsoluteFill>{children}</AbsoluteFill>;
  if (kind === "fade") return <AbsoluteFill style={{ opacity: interpolate(f, [0, 9], [0, 1], clamp) }}>{children}</AbsoluteFill>;
  if (kind === "page") {
    const x = interpolate(f, [0, 13], [W, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    return <AbsoluteFill style={{ transform: `translateX(${x}px)`, boxShadow: x > 1 ? "-30px 0 60px rgba(0,0,0,0.2)" : "none" }}>{children}</AbsoluteFill>;
  }
  const k = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const R = 1250 * k;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: k < 1 ? `circle(${R}px at 960px 520px)` : undefined }}>{children}</AbsoluteFill>
      {k < 1 && <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><circle cx={960} cy={520} r={Math.max(1, R)} fill="none" stroke={INK} strokeWidth={16} /></svg>}
    </AbsoluteFill>
  );
};
export const OVER = 13;

// ---------- Couches fixes ----------
const Finish = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 78% at 50% 48%, rgba(0,0,0,0) 62%, rgba(70,48,30,0.17) 100%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.08 }}>
      <filter id="grainL"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} /><feColorMatrix type="saturate" values="0" /></filter>
      <rect width={W} height={H} filter="url(#grainL)" />
    </svg>
  </>
);

type Chunk = { words: Word[]; start: number; end: number };
/** Découpe en groupes lisibles : d'abord la ponctuation, puis des moitiés équilibrées (jamais un mot seul en fin de phrase). */
export const chunksOf = (VO: VOData, max = 36): Chunk[] => {
  const out: Chunk[] = [];
  const L = (ws: Word[]) => ws.reduce((n, x) => n + x.word.length + 1, -1);
  const push = (ws: Word[]) => {
    const total = L(ws);
    const parts = Math.ceil(total / max);
    let cur: Word[] = [], left = parts, rest = total;
    ws.forEach((w, i) => {
      cur.push(w);
      const nx = ws[i + 1];
      const goal = rest / left;
      if (!nx || (left > 1 && L(cur) + nx.word.length / 2 >= goal)) { out.push({ words: cur, start: cur[0].start, end: w.end }); rest -= L(cur) + 1; cur = []; left = Math.max(1, left - 1); }
    });
  };
  for (const s of VO.sentences) {
    let seg: Word[] = [], cursor = 0;
    for (const w of s.words) {
      const k = s.text.indexOf(w.word, cursor);
      if (k >= 0) cursor = k + w.word.length;
      const next = k >= 0 ? s.text.slice(cursor, cursor + 3) : "";
      const punct = (next.match(/^\s?[?!]|^[,.…]/) || [""])[0].replace(/^\s/, "\u00A0");
      seg.push({ ...w, word: w.word + punct });
      if (/[.?!…:]$/.test(w.word) || /^\s?[.?!…:»]/.test(next) || (/^,/.test(next) && L(seg) > 15)) { push(seg); seg = []; }
    }
    if (seg.length) push(seg);
  }
  return out;
};

const FONT = loadFont("normal", { weights: ["700"], subsets: ["latin"] });
/** Attend Caveat avant de mesurer quoi que ce soit (sinon largeurs fausses, gardées en cache). */
export const useFont = () => {
  const [ok, setOk] = React.useState(false);
  const [h] = React.useState(() => delayRender("Caveat"));
  React.useEffect(() => { FONT.waitUntilDone().then(() => { setOk(true); }); }, []);
  React.useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok;
};

export const Caps = ({ chunks, keywords, size = 74, x0: cx0 = CX, y0 = CAP_Y, max = 1240, w: vw = W, h: vh = H }: { chunks: Chunk[]; keywords: string[]; size?: number; x0?: number; y0?: number; max?: number; w?: number; h?: number }) => {
  const t = useT();
  const i = chunks.findIndex((c, k) => t >= c.start - 0.05 && t < Math.min((chunks[k + 1]?.start ?? 1e9) - 0.05, c.end + 0.55));
  if (i < 0) return null;
  const c = chunks[i];
  const kw = new Set(keywords.map(norm));
  const items = c.words.map((w) => ({ w, big: kw.has(norm(w.word)), width: measureText({ text: w.word, fontFamily: HAND, fontSize: size, fontWeight: "700" }).width }));
  const gap = size * 0.27;
  const total = items.reduce((s, x) => s + x.width, 0) + gap * (items.length - 1);
  const fit = Math.min(1, max / total);
  let x = -total / 2;
  return (
    <svg width={vw} height={vh} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${cx0} ${y0}) scale(${fit})`}>
        <rect x={-total / 2 - 26} y={-size * 0.82} width={total + 52} height={size * 1.18} rx={18} fill={PAPER} opacity={0.93} />
        {items.map(({ w, big, width: ww }, k) => {
          const x0 = x;
          x += ww + gap;
          const on = t >= w.start - 0.05;
          const cur = t >= w.start - 0.03 && t < w.end + 0.06;
          const mk = interpolate(t, [w.start - 0.03, w.start + 0.12], [0, 1], clamp);
          return (
            <g key={k} opacity={on ? 1 : 0.32}>
              {cur && <rect x={x0 - 8} y={-size * 0.62} width={(ww + 16) * mk} height={size * 0.76} rx={10} fill={ACCENT} opacity={0.2} transform="skewX(-8)" />}
              <text x={x0} fontFamily={HAND} fontWeight={700} fontSize={size} fill={cur || (big && on) ? ACCENT : INK}>{w.word}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** Batterie (fil rouge). keys : [instant, niveau %] ; niveau < 0 = cachée. */
export type BatKey = [number, number];
export const BatteryIcon = ({ v, s = 1, label = true }: { v: number; s?: number; label?: boolean }) => {
  const col = v <= 30 ? ACCENT : INK;
  return (
    <g transform={`scale(${s})`}>
      <Ink d="M-100 -46 h186 q14 0 14 14 v64 q0 14 -14 14 h-186 q-14 0 -14 -14 v-64 q0 -14 14 -14 z M100 -18 h14 v36 h-14" width={8} fill={PAPER} />
      <rect x={-100} y={-32} width={Math.max(4, 186 * Math.min(1, v / 100))} height={64} rx={7} fill={col} />
      {label && <text y={104} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={60} fill={col} stroke={PAPER} strokeWidth={12} paintOrder="stroke">{Math.round(v)} %</text>}
    </g>
  );
};
/** Jauge de pression (manomètre) : 0–100, zone rouge à partir de 75. */
export const GaugeIcon = ({ v, s = 1 }: { v: number; s?: number }) => {
  const a = (-120 + 240 * Math.min(1, Math.max(0, v / 100))) * Math.PI / 180;
  const red = v >= 75;
  const arc = (a0: number, a1: number, r: number) => { const p = (d: number) => `${Math.sin(d * Math.PI / 180) * r} ${-Math.cos(d * Math.PI / 180) * r}`; return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`; };
  return (
    <g transform={`scale(${s})`}>
      <Ink d="M-108 0 a108 108 0 1 0 216 0 a108 108 0 1 0 -216 0 M-24 104 v30 h48 v-30" width={8} fill={PAPER} />
      <Ink d={arc(60, 120, 84)} width={16} color={ACCENT} />
      {[-120, -60, 0, 60, 120].map((d) => <Ink key={d} d={`M${Math.sin(d * Math.PI / 180) * 70} ${-Math.cos(d * Math.PI / 180) * 70} L${Math.sin(d * Math.PI / 180) * 92} ${-Math.cos(d * Math.PI / 180) * 92}`} width={5} />)}
      <Ink d={`M0 0 L${Math.sin(a) * 80} ${-Math.cos(a) * 80}`} width={10} color={red ? ACCENT : INK} />
      <circle r={13} fill={red ? ACCENT : INK} />
    </g>
  );
};
const Hud = ({ keys, gauge = false }: { keys: BatKey[]; gauge?: boolean }) => {
  const t = useT();
  let i = -1;
  keys.forEach((k, n) => { if (t >= k[0]) i = n; });
  if (i < 0 || keys[i][1] < 0) return null;
  const prev = i > 0 && keys[i - 1][1] >= 0 ? keys[i - 1][1] : keys[i][1];
  const lt = t - keys[i][0];
  const v = interpolate(lt, [0, 0.8], [prev, keys[i][1]], { ...clamp, easing: Easing.out(Easing.cubic) });
  const wob = prev !== keys[i][1] ? 1 + 0.12 * Math.exp(-lt * 4) : 1;
  const jit = gauge && keys[i][1] >= 75 ? Math.sin(lt * 47) * 2.5 : 0;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }} opacity={i === 0 || keys[i - 1][1] < 0 ? interpolate(lt, [0, 0.3], [0, 1], clamp) : 1}>
      {gauge ? <g transform={`translate(1770 905) scale(${0.72 * wob})`}><GaugeIcon v={v + jit} /></g> : <g transform={`translate(1762 880) scale(${0.78 * wob})`}><BatteryIcon v={v} /></g>}
    </svg>
  );
};

const ChapterCard = ({ num, title }: { num: string; title: string }) => {
  const t = useT();
  const p = interpolate(t, [0.75, 1.15], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const w = Math.min(1200, measureText({ text: title, fontFamily: HAND, fontSize: 190, fontWeight: "700" }).width);
  return (
    <AbsoluteFill>
      <Paper />
      <Drawn>
        <Cam z={tween(t, [0, 2.6], [1, 1.05])}>
          <text x={CX} y={390} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={80} fill={ACCENT} opacity={interpolate(t, [0.3, 0.55], [0, 1], clamp)}>{num}</text>
          <text x={CX} y={590} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={Math.min(190, Math.round(2900 / Math.max(1, title.length)))} fill={INK} opacity={interpolate(t, [0.45, 0.75], [0, 1], clamp)}>{title}</text>
          <Ink d={`M${CX - w / 2} 650 q${w / 2} -26 ${w} 6`} p={p} color={ACCENT} width={11} />
        </Cam>
      </Drawn>
    </AbsoluteFill>
  );
};
export const CARD = 2.5;

export const Chapter = (p: React.ComponentProps<typeof Chapter0>) => (useFont() ? <Chapter0 {...p} /> : null);
const Chapter0 = ({ prefix = "longdep", lead = 0, gauge = false, slug, VO, shots, card, music, musicVolume = 0.09, tail = 0.4, battery = [], keywords = [], banner, mutes = [], overlay }: {
  slug: string; VO: VOData; shots: Shot[]; card?: [string, string]; music?: string; musicVolume?: number; tail?: number;
  battery?: [number, string | null, number][]; keywords?: string[]; banner?: string; mutes?: [number, number][]; overlay?: React.ReactNode; prefix?: string; lead?: number; gauge?: boolean;
}) => {
  const { fps } = useVideoConfig();
  const off = card ? CARD : lead;
  const chunks = React.useMemo(() => chunksOf(VO), [VO]);
  const S = VO.sentences;
  const word = (si: number, w?: string | null, nth = 0) => {
    if (!w) return S[si].start;
    const exact = S[si].words.filter((x) => norm(x.word) === norm(w));
    const hits = exact.length ? exact : S[si].words.filter((x) => norm(x.word).includes(norm(w)));
    if (!hits.length) throw new Error(`${slug} : « ${w} » absent de la phrase ${si}`);
    return (hits[nth] ?? hits[hits.length - 1]).start;
  };
  const batKeys: BatKey[] = battery.map(([si, w, v]) => [word(si, w), v]);
  // silences : la musique s'arrête à la fin de la phrase a et reprend au début de la phrase b
  const vol = (f: number) => {
    const t = f / fps - off;
    let v = musicVolume;
    for (const [a, b] of mutes) {
      const t0 = S[a].end - 0.5, t1 = S[b]?.start ?? 1e9;
      v = Math.min(v, interpolate(t, [t0, t0 + 0.5, t1 - 0.1, t1 + 1.6], [musicVolume, 0, 0, musicVolume], clamp));
    }
    const total = off + VO.duration + tail;
    return v * interpolate(f / fps, [0, 0.6, total - 0.7, total - 0.03], [0, 1, 1, 0], clamp);
  };
  let si = 0;
  const total = VO.duration + tail;
  const plan = shots.map((sh) => { const s = si; si += sh.n ?? 1; return { ...sh, s, e: si }; });
  if (si !== S.length) throw new Error(`${slug} : ${si} phrases couvertes sur ${S.length}`);
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <BoilDefs />
      <Paper />
      {music && <Audio src={staticFile(music)} volume={vol} />}
      {card && (
        <Sequence durationInFrames={Math.round(CARD * fps) + OVER}>
          <Enter kind="page"><ChapterCard num={card[0]} title={card[1]} /></Enter>
          <Sfx at={0} file="page.wav" volume={0.5} />
        </Sequence>
      )}
      {!card && lead > 0 && plan.length > 0 && (() => {
        // le premier plan commence avant la voix (lead) : on le montre dès l'image 0
        const P0 = plan[0].C, t1 = plan.length > 1 ? S[plan[0].e].start - 0.06 : total;
        return (
          <Sequence durationInFrames={Math.round(lead * fps)} name="Avant la voix">
            <Ctx.Provider value={{ at: (q = 0, w, nth) => word(q, w, nth) + lead, dur: t1 + lead }}>
              <AbsoluteFill><Paper /><Drawn><P0 /></Drawn></AbsoluteFill>
            </Ctx.Provider>
          </Sequence>
        );
      })()}
      <Sequence from={Math.round(off * fps)}>
        <Audio src={staticFile(`vo-${prefix}-${slug}.mp3`)} volume={1} />
        {plan.map(({ C, i = "fade", s, e }, k) => {
          const t0 = s === 0 ? (card ? 0 : -lead) : S[s].start - 0.06;
          const t1 = e < S.length ? S[e].start - 0.06 : total;
          const from = Math.round(t0 * fps);
          const len = Math.round(t1 * fps) - from + (k < plan.length - 1 ? OVER : 0);
          const kind = k === 0 ? (card ? "page" : "cut") : i;
          return (
            <Sequence key={k} from={from} durationInFrames={len} name={`Plan ${k + 1} (${s})`}>
              <Ctx.Provider value={{ at: (q = 0, w, nth) => word(s + q, w, nth) - t0, dur: t1 - t0 }}>
                <Enter kind={kind}>
                  <Paper />
                  <Drawn><C /></Drawn>
                </Enter>
                {kind === "page" && <Sfx at={0} file="page.wav" volume={0.3} />}
              </Ctx.Provider>
            </Sequence>
          );
        })}
        <Drawn boil={false}><Hud keys={batKeys} gauge={gauge} /></Drawn>
        <Caps chunks={chunks} keywords={keywords} />
      </Sequence>
      {banner && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center" }}>
          <span style={{ fontFamily: "sans-serif", fontWeight: 700, fontSize: 34, color: PAPER, background: INK, padding: "10px 28px", borderRadius: 12 }}>{banner}</span>
        </div>
      )}
      {overlay}
      <Finish />
    </AbsoluteFill>
  );
};
export const chapterSeconds = (VO: VOData, card: boolean, tail = 0.4, lead = 0) => (card ? CARD : lead) + VO.duration + tail;

// ---------- Aides de scène ----------
/** Cadre d'un plan : zoom lent + titre facultatif. */
export const Sc = ({ z = [1, 1.05], cx = CX, cy = 540, shake = 0, title, titleAt = 0.1, titleY = 150, size = 104, hi, children }: {
  z?: [number, number]; cx?: number; cy?: number; shake?: number; title?: string; titleAt?: number; titleY?: number; size?: number; hi?: string; children?: React.ReactNode;
}) => {
  const { t, dur } = useShot();
  return (
    <>
      <Cam cx={cx} cy={cy} z={interpolate(t, [0, dur], z, clamp)} shake={shake}>{children}</Cam>
      {title && <Head1 text={title} at={titleAt} y={titleY} size={size} hi={hi} />}
    </>
  );
};
/** Titre manuscrit : écriture lettre à lettre, trait rouge. `hi` = partie en rouge. */
export const Head1 = ({ text, at = 0.1, y = 150, size = 104, hi }: { text: string; at?: number; y?: number; size?: number; hi?: string }) => {
  const { t } = useShot();
  if (t < at) return null;
  const n = Math.ceil((t - at) * 38);
  const w = measureText({ text, fontFamily: HAND, fontSize: size, fontWeight: "700" }).width;
  const s = Math.min(1, 1560 / w);
  const hs = hi ? text.indexOf(hi) : -1;
  const done = at + text.length / 38;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${CX} ${y}) scale(${s}) rotate(-1)`}>
        {/* Halo d'abord, lettres ensuite : sinon le halo d'une lettre mange le haut de la précédente. */}
        <text x={-w / 2} fontFamily={HAND} fontWeight={700} fontSize={size} fill={PAPER} stroke={PAPER} strokeWidth={size * 0.2} strokeLinejoin="round">
          {Array.from(text).map((c, i) => <tspan key={i} opacity={i < n ? 1 : 0}>{c}</tspan>)}
        </text>
        <text x={-w / 2} fontFamily={HAND} fontWeight={700} fontSize={size}>
          {Array.from(text).map((c, i) => <tspan key={i} fill={hs >= 0 && i >= hs && i < hs + hi!.length ? ACCENT : INK} opacity={i < n ? 1 : 0}>{c}</tspan>)}
        </text>
        <Ink d={`M${-w / 2} ${size * 0.3} q${w / 2} -18 ${w} 4`} p={interpolate(t, [done, done + 0.35], [0, 1], clamp)} color={ACCENT} width={8} />
      </g>
    </svg>
  );
};
/** Apparition « pop » unique. */
export const Pop = ({ at = 0, x = 0, y = 0, s = 1, r = 0, damping = 12, until, children }: { at?: number; x?: number; y?: number; s?: number; r?: number; damping?: number; until?: number; children: React.ReactNode }) => {
  const p = usePop(at, damping);
  const t = useT();
  if (t < at) return null;
  const o = until === undefined ? 1 : interpolate(t, [until, until + 0.3], [1, 0], clamp);
  if (o <= 0) return null;
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s * p})`} opacity={o}>{children}</g>;
};
export const Fade = ({ at = 0, until, d = 0.35, max = 1, children }: { at?: number; until?: number; d?: number; max?: number; children: React.ReactNode }) => {
  const t = useT();
  const o = Math.min(interpolate(t, [at, at + d], [0, max], clamp), until === undefined ? 1 : interpolate(t, [until, until + d], [max, 0], clamp));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
export const Tx = ({ x = CX, y, text, size = 64, color = INK, anchor = "middle", halo = true }: { x?: number; y: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; halo?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={HAND} fontWeight={700} fontSize={size} fill={color} stroke={halo ? PAPER : "none"} strokeWidth={halo ? size * 0.2 : 0} paintOrder="stroke" strokeLinejoin="round">{text}</text>
);
/** Texte écrit lettre par lettre. */
export const Typed = ({ x = CX, y, text, at, cps = 16, ...r }: { x?: number; y: number; text: string; at: number; cps?: number; size?: number; color?: string; anchor?: "start" | "middle" | "end"; halo?: boolean }) => {
  const t = useT();
  const n = Math.floor((t - at) * cps);
  return n <= 0 ? null : <Tx x={x} y={y} text={text.slice(0, n)} {...r} />;
};
export const S = ({ at, f, v = 0.35 }: { at: number; f: string; v?: number }) => <Sfx at={Math.max(0, at)} file={`${f}.wav`} volume={v} />;
export const ease = (t: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(t, [a, b], [v0, v1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
/** Page qui s'assombrit (nuit, volets fermés), avec un halo clair en (x, y). */
export const Dim = ({ o = 0.5, x = CX, y = 500, r = 0, color = "#23222b" }: { o?: number; x?: number; y?: number; r?: number; color?: string }) => (
  <g>
    <defs><radialGradient id={`dim${Math.round(x)}-${Math.round(y)}`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={Math.max(1, r)}>
      {[0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.88, 1].map((k) => <stop key={k} offset={`${k * 100}%`} stopColor={color} stopOpacity={0.05 + 0.95 * k * k * (3 - 2 * k)} />)}
    </radialGradient></defs>
    <rect x={-2400} y={-2400} width={6800} height={6000} fill={r > 0 ? `url(#dim${Math.round(x)}-${Math.round(y)})` : color} opacity={o} />
  </g>
);
export { random };
