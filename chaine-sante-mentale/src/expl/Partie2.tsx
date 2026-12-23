// Partie 2 « Tristesse ou dépression ? »
import React from "react";
import { ACCENT, GREY, INK, Ink, PAPER } from "../film2/kit2";
import { G } from "../film2/cast";
import { Heart, Lens, Plate } from "../short/viralkit";
import { Tv } from "../short/vicons";
import VO from "../data/expl-partie2.vo.json";
import { Chapter, chapterSeconds, CX, Dim, ease, Fade, Head1, Pop, Sc, Shot, Tx, Typed, useShot } from "../long/engine";
import { Bulle, Croix, Fleche, Jours, NoteM, Nuage, Pers, Visage } from "../long/props";
import { Assiette, Bureau, Etiquette, Fiole, Tampon } from "./dessins";
import { Coche, Grille, Groupe, Larme, Maison, Mini, Orage, Poids, Rangee, Sol, Sons } from "./commun";

const Usage = () => { const { t, at } = useShot(); const f = at(1), m = at(2), d = at(2, "médecin") - 0.1, p = at(2, "précis") - 0.4; return (<>
  <Sc z={[1, 1.04]}>
    <Fade at={-1} until={d - 0.2}>
      <G x={560} y={360} s={1.5}><Nuage rain={1} /></G><Pop at={at(0, "déprime")} x={560} y={690} r={-5} s={1.2}><Etiquette text="dépression" color={ACCENT} /></Pop>
      <Pop at={f} x={1370} y={420} s={1.15}><Tv><Tx x={0} y={22} text="FIN" size={110} /></Tv></Pop><Pop at={at(1, "dépression")} x={1370} y={700} r={4} s={1.2}><Etiquette text="dépression" color={ACCENT} /></Pop>
    </Fade>
    <Fade at={d}><Pers who="doc" x={560} y={400} s={0.82} mouth="flat" brows="relaxed" /><Ink d="M300 794 H820" width={7} /></Fade>
    <Pop at={p} x={1230} y={470}><Tx x={0} y={0} text="dépression" size={190} color={ACCENT} /><Ink d="M-400 50 q400 -30 800 6" p={ease(t, p + 0.2, p + 0.7)} width={12} /><Tx x={0} y={160} text="un mot précis" size={92} /></Pop>
  </Sc><Sons l={[[at(0, "déprime"), "pop"], [f, "pop"], [at(1, "dépression"), "pop"], [d, "swish"], [p, "stamp", 0.3], [m, "tick", 0.1]]} /></>); };
const Tristesse = () => { const { t, at } = useShot(); const K = [at(0, "rupture"), at(0, "deuil"), at(0, "mauvaise")]; return (<>
  <Sc z={[1, 1.05]}>
    <Pers x={1400} y={400} s={0.82} mouth="wavy" brows="worried" look={[-10, 6]} tear={(t * 0.6) % 1} /><Ink d="M1140 794 H1660" width={7} />
    {["une rupture", "un deuil", "une mauvaise nouvelle"].map((w, i) => <g key={w}><Pop at={K[i] - 0.1} x={560} y={340 + i * 165} r={[-3, 2, -2][i]}><Etiquette text={w} size={78} /></Pop><Ink d={`M${[850, 780, 1010][i]} ${340 + i * 165} Q1080 ${360 + i * 110} 1250 470`} p={ease(t, K[i] + 0.15, K[i] + 0.7)} width={6} color={GREY} /></g>)}
  </Sc><Head1 text="la tristesse : une émotion" at={0.2} hi="une émotion" y={170} /><Sons l={K.map((k) => [k - 0.1, "pop"])} /></>); };
const VAG = "M160 620 q90 -260 180 0 t180 0 t180 0 t180 0 t180 0 t180 0 t180 0 t180 0 t180 0";
const Vagues = () => { const { t, at } = useShot(); const r = at(1, "rire") - 0.1, e = at(1, "repas") - 0.4; return (<>
  <Sc z={[1, 1.05]}>
    <Ink d={VAG} p={ease(t, 0, 2.2)} width={12} color={ACCENT} />
    <Pop at={r} x={740} y={345} s={0.9}><Visage mouth="smile" brows="relaxed" /></Pop><Pop at={r + 0.2} x={1030} y={300}><Bulle text="Ha ha !" size={70} /></Pop>
    <Pop at={e} x={1430} y={330} s={1.1}><Plate /></Pop>
  </Sc><Head1 text="elle vient par vagues" at={0.1} hi="vagues" y={150} /><Sons l={[[0, "whoosh", 0.2], [r, "laugh", 0.2], [e, "pop"]]} /></>); };
const Maladie = () => { const { t, at } = useShot(); const m = at(1, "trois") - 0.2; return (<>
  <Sc z={[1, 1.04]}>
    <g opacity={0.35} transform="translate(0 -170)"><Ink d={VAG} width={8} /></g>
    <Ink d="M160 500 C420 500 480 730 760 740 S1400 752 1780 744" p={ease(t, 0.3, 2.4)} width={13} color={ACCENT} />
    {[0, 1, 2].map((i) => <Pop key={i} at={m + i * 0.18} x={760 + i * 200} y={600} s={1.3}><Coche on={false} /></Pop>)}
  </Sc><Head1 text="la dépression : une maladie" at={0.2} hi="une maladie" y={160} /><Sons l={[[0.3, "deflate", 0.2], [m, "tick"], [m + 0.18, "tick"], [m + 0.36, "tick"]]} /></>); };
const Etape = ({ n, l, x = 330 }: { n: number; l: string; x?: number }) => { const { t } = useShot(); return <g>{["les signes", "la durée", "les conséquences"].map((w, i) => <g key={w} transform={`translate(${x} ${330 + i * 165})`} opacity={i < n ? 1 : 0.3}><Coche p={i === n - 1 ? ease(t, 0.25, 0.6) : 1} on={i < n} /><Tx x={74} y={24} text={w} size={74} anchor="start" color={w === l ? ACCENT : INK} /></g>)}</g>; };
const Signes0 = () => { const { t, at } = useShot(); return (<><Sc z={[1, 1.03]}><Etape n={1} l="les signes" x={240} /><g transform="translate(1310 490) scale(0.86)"><Grille x={0} y={0} on={() => 99} p={ease(t, at(1) - 0.2, at(1) + 1.6)} /></g></Sc><Sons l={[[0.3, "ding"], [at(1) - 0.1, "scribble", 0.2]]} /></>); };
const Neuf = () => { const { at } = useShot(); const K = [at(0, "triste"), at(0, "perte"), at(1, "sommeil"), at(1, "l'appétit"), at(1, "fatigue"), at(1, "ralenti"), at(2, "concentrer"), at(2, "culpabilité"), at(3, "mort")].map((k) => k - 0.12);
  return (<><Sc z={[1, 1.03]} cy={500}><Grille on={(i) => K[i]} s={1.02} y={490} /></Sc><Sons l={K.slice(0, 8).map((k) => [k, "pop", 0.22])} /></>); };
const Cinq = () => { const { t, at } = useShot(); const c = at(0, "cinq") - 0.7, H = [0, 2, 4, 6, 7]; const n = Math.max(0, Math.min(5, Math.floor((t - c) / 0.16) + 1)); return (<>
  <Sc z={[1, 1.03]}><Grille x={720} s={0.94} y={490} on={() => -1} hi={(i) => (H.indexOf(i) >= 0 && H.indexOf(i) < n ? 1 : 0)} />{n > 0 && <><Tx x={1580} y={500} text={`${n}`} size={330} color={ACCENT} /><Tx x={1580} y={610} text="sur 9" size={110} /></>}
    <Fade at={0.1}><Tx x={1580} y={790} text="une écoute, jour et nuit : 3114" size={46} color={GREY} /></Fade></Sc>
  <Sons l={[0, 1, 2, 3, 4].map((i) => [c + i * 0.16, "tick", 0.3])} /></>); };
const Duree = () => { const { t, at } = useShot(); const a = at(0, "toute") - 0.1, b = at(0, "semaines"); const n = Math.floor(ease(t, a, b, 0, 14.01)); return (<>
  <Sc z={[1, 1.03]}><Etape n={2} l="la durée" x={190} /><G x={1280} y={470} s={1.12}><Jours n={n} c={125} /></G><Fade at={at(0, "deux") - 0.1}><Tx x={1280} y={740} text="au moins deux semaines" size={96} color={ACCENT} /></Fade></Sc>
  <Sons l={[[0.3, "ding"], ...new Array(7).fill(0).map((_, i) => [a + (b - a) * (i + 0.5) / 7, "tick", 0.18] as [number, string, number])]} /></>); };
const Consequences = () => { const { t, at } = useShot(); const K = [at(0, "travail"), at(0, "relations"), at(0, "vie")]; const C = [<G s={0.5} y={-10}><Bureau /></G>, <G y={95} s={1.05}><G x={-50}><Mini triste={t > K[1]} /></G><G x={50}><Mini triste={t > K[1]} /></G></G>, <Maison />]; return (<>
  <Sc z={[1, 1.03]}><Etape n={3} l="les conséquences" x={150} />
    {K.map((k, i) => { const x = 930 + i * 330, y = ease(t, k, k + 0.22, -200, i === 1 ? 420 : 440); return <g key={i}><Pop at={0.5 + i * 0.15} x={x} y={600}>{C[i]}</Pop>{t > k && <G x={x} y={y} s={0.95}><Poids color={ACCENT} /></G>}<Fade at={k + 0.1}><Tx x={x} y={790} text={["travail", "relations", "quotidien"][i]} size={74} /></Fade></g>; })}
  </Sc><Sons l={[[0.3, "ding"], ...K.map((k) => [k + 0.2, "thump", 0.35] as [number, string, number])]} /></>); };
const Loupe = () => { const { t } = useShot(); return (<><Sc z={[1, 1.12]}><Grille on={() => -1} y={490} /><G x={ease(t, 0, 2.2, 1450, 700)} y={ease(t, 0, 2.2, 620, 300)} s={1.1}><Ink d="M120 120 L230 230" width={26} /><Ink d="M0 -165 a165 165 0 1 1 -0.1 0" width={14} /></G></Sc><Sons l={[[0, "swish", 0.2]]} /></>); };
const Deux = () => { const { t, at } = useShot(); const a = at(0, "tristesse") - 0.1, b = at(0, "perte") - 0.1, o = at(1, "l'un") - 0.1, ou = at(1, "ou") - 0.1; return (<>
  <Sc z={[1, 1.05]}>
    <Fade at={-1} until={a - 0.4}><Grille on={() => -1} y={490} hi={(i) => (t > at(0, "deux") && i < 2 ? 1 : 0)} /></Fade>
    <Pop at={a} x={560} y={440} s={1.9}><Larme /></Pop><Pop at={b} x={1360} y={440} s={2}><Heart full={false} color={INK} /></Pop>
    <Fade at={a + 0.1}><Tx x={560} y={760} text="la tristesse" size={98} /></Fade><Fade at={b + 0.1}><Tx x={1360} y={760} text="la perte de plaisir" size={98} /></Fade>
    <Pop at={ou} x={CX} y={500}><Tx x={0} y={0} text="ou" size={230} color={ACCENT} /></Pop>
  </Sc><Sons l={[[at(0, "deux"), "tick"], [a, "pop"], [b, "pop"], [ou, "pop2", 0.35], [o, "tick", 0.1]]} /></>); };
const SansTriste = () => { const { t, at } = useShot(); const s = at(0, "sans") - 0.1; return (<>
  <Sc z={[1, 1.06]}><Fade at={-1} until={0.4} d={0.8}><G x={560} y={400} s={1.7}><Larme /></G></Fade><G x={ease(t, 0.3, 1.2, 1360, CX)} y={360} s={2}><Heart full={false} color={INK} /></G>
    <Typed y={665} text="en dépression," at={at(0, "dépression") - 0.3} cps={22} size={120} /><Typed y={780} text="sans se sentir triste" at={s} cps={20} size={120} color={ACCENT} /></Sc><Sons l={[[s, "type", 0.15]]} /></>); };
const PlusRien = () => { const { at } = useShot(); return (<><Sc z={[1, 1.08]}><G x={640} y={500} s={2.4}><Visage mouth="flat" /></G><Pop at={at(0, "je") - 0.1} x={1300} y={330}><Bulle text={"Je ne sens\nplus rien."} size={104} /></Pop></Sc><Sons l={[[at(0, "je") - 0.1, "pop"]]} /></>); };
const Plat = () => { const { t, at } = useShot(); const b = at(0, "bruit") - 0.1, p = at(1), n = at(1, "juste") - 0.1; return (<>
  <Sc z={[1, 1.05]}>
    <G x={560} y={520} s={1.5}><Visage mouth="flat" /><Ink d="M-108 10 a108 112 0 0 1 216 0" width={14} /><Ink d="M-128 -14 h36 v72 h-36 z M92 -14 h36 v72 h-36 z" width={8} fill={ACCENT} /></G>
    {[0, 1, 2].map((i) => { const k = ease(t, b + i * 0.15, b + i * 0.15 + 1.1); return <G key={i} x={300 - i * 40 + i * 260} y={230 + (i % 2) * 40 + k * 520} s={1.3} r={k * 60} o={1 - k * 0.5}><NoteM color={k > 0.05 ? GREY : ACCENT} /></G>; })}
    <Pop at={p} x={1380} y={540} s={1.5}><g opacity={t > n ? 0.45 : 1}><Plate /></g></Pop><Fade at={n + 0.1}><Tx x={1380} y={775} text="« de la nourriture »" size={84} color={GREY} /></Fade>
  </Sc><Sons l={[[0.1, "guitare-notes", 0.22], [b, "deflate", 0.2], [p, "pop"]]} /></>); };
const PasPleurer = () => { const { t, at } = useShot(); const k = at(0, "pensent") - 0.1; return (<>
  <Sc z={[1, 1.05]}><Sol /><Pers x={CX} y={400} s={0.83} mouth="flat" look={[0, ease(t, 0.4, 1, 0, -14)]} /><Fade at={0.5} max={0.3}><G x={CX} y={200} s={0.9}><Nuage /></G></Fade>
    <Pop at={k} x={1400} y={350}><Bulle text={"Ça ne peut pas\nêtre ça."} size={78} /></Pop></Sc><Sons l={[[0.5, "puff", 0.2], [k, "pop"]]} /></>); };
const VersLabo = () => { const { t, at } = useShot(); const c = at(0, "chercheurs") - 0.2; return (<>
  <Sc z={[1, 1.1]}><G x={ease(t, c - 0.4, c + 0.2, CX, 620)} y={470} s={1.45}><Lens><G s={1.05}><Heart full={false} color={INK} /></G></Lens></G><Pop at={c} x={1370} y={520} s={1.35}><Fiole n={0.6} t={t} /></Pop></Sc><Sons l={[[0.1, "swish", 0.2], [c, "toc", 0.3]]} /></>); };
void PAPER; void Croix; void Fleche; void Dim; void Tampon; void Assiette; void Groupe; void Orage; void Rangee;

const shots: Shot[] = [{ n: 3, C: Usage }, { C: Tristesse, i: "page" }, { n: 2, C: Vagues, i: "fade" }, { n: 2, C: Maladie, i: "ink" }, { n: 2, C: Signes0, i: "fade" }, { n: 4, C: Neuf, i: "fade" }, { C: Cinq, i: "cut" }, { C: Duree, i: "page" }, { C: Consequences, i: "fade" },
  { C: Loupe, i: "ink" }, { n: 2, C: Deux, i: "cut" }, { C: SansTriste, i: "cut" }, { C: PlusRien, i: "page" }, { n: 2, C: Plat, i: "fade" }, { C: PasPleurer, i: "fade" }, { C: VersLabo, i: "page" }];
export const EXPL2_S = chapterSeconds(VO, true, 0.6);
export const ExplPartie2 = () => <Chapter prefix="expl" slug="partie2" VO={VO} shots={shots} card={["partie 2", "Tristesse ou dépression ?"]} tail={0.6} music="musique-expl-curieuse.mp3" mutes={[[12, 14]]} keywords={["dépression", "tristesse", "maladie", "vagues", "signes", "neuf", "cinq", "semaines", "deux", "plaisir", "rien", "envie"]} />;
