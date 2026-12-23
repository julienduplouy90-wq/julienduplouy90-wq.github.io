// Partie 3 « Ce qui arrive à l'envie » : l'expérience du bouton, puis la balance.
import React from "react";
import { ACCENT, circle, GREY, HAND, INK, Ink, PAPER } from "../film2/kit2";
import { G } from "../film2/cast";
import { Heart, Lens } from "../short/viralkit";
import VO from "../data/expl-partie3.vo.json";
import { Chapter, chapterSeconds, CX, ease, Fade, Head1, Pop, Sc, Shot, Tx, Typed, useShot } from "../long/engine";
import { Cerveau, Croix, Fleche, Horloge, Pers } from "../long/props";
import { Assiette, Bureau, Enveloppe, Evier, Fiole, Tampon, Thermo } from "./dessins";
import { Balance, Barre, Coche, Groupe, Mini, osc, Poids, Sol, Sons, Ticket, VerreEau } from "./commun";

const Bouton = ({ s = 1, press = 0 }: { s?: number; press?: number }) => <g transform={`scale(${s})`}><Ink d="M-150 60 h300 v50 h-300 z" width={10} fill={PAPER} /><path d={`M-100 60 v${-46 + press * 26} q0 -50 100 -50 q100 0 100 50 v${46 - press * 26} z`} fill={ACCENT} stroke={INK} strokeWidth={10} strokeLinejoin="round" /></g>;
const Piece = ({ s = 1, text = "$" }: { s?: number; text?: string }) => <g transform={`scale(${s})`}><Ink d={circle(0, 0, 58)} width={8} fill="#F2C14E" /><text y={30} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={90} fill={INK}>{text}</text></g>;
const Main = ({ fin = false }: { fin?: boolean }) => { const w = fin ? 14 : 22; return <Ink d={`M${-w} -96 V-18 q0 18 ${w} 18 q${w} 0 ${w} -18 V-96 h${fin ? 14 : 44} q22 0 22 -22 v-60 q0 -34 -34 -34 h-84 q-34 0 -34 34 v52 q0 30 34 30 z M-30 -210 v-34 M44 -210 v-34`} width={9} fill={PAPER} />; };
const Exp = () => { const { t, at } = useShot(); const d = at(2, "deux") - 0.2; return (<>
  <Sc z={[1, 1.06]}><Ink d="M400 760 H1520" width={10} /><G x={CX} y={ease(t, 0, 0.35, 300, 562)} s={1.8}><Bouton /></G></Sc>
  <Head1 text={t < d ? "l'expérience du bouton" : "deux tâches au choix"} at={t < d ? 0.3 : d} hi={t < d ? "bouton" : "deux"} y={210} size={120} /><Sons l={[[0.32, "toc", 0.4], [d, "swish", 0.2]]} /></>); };
const Carte = ({ x, titre, color, n, max, sec, gain, t0, t1, tg, doigt = 1 }: { x: number; titre: string; color: string; n: string; max: number; sec: string; gain: string; t0: number; t1: number; tg: number; doigt?: number }) => { const { t } = useShot(); const k = Math.min(max, Math.max(0, Math.round((t - t0) / (t1 - t0) * max))); const tape = t > t0 && t < t1 ? Math.abs(Math.sin(t * (doigt === 1 ? 17 : 13))) : 0; return (
  <g transform={`translate(${x} 500)`}><rect x={-370} y={-330} width={740} height={650} rx={26} fill="#FBF8F1" stroke={INK} strokeWidth={9} /><Tx x={0} y={-230} text={titre} size={112} color={color} />
    <G x={-160} y={90} s={0.95}><Bouton press={tape} /></G><G x={-160} y={42 + tape * 26} s={0.8}><Main fin={doigt < 1} /></G>
    <Tx x={170} y={-60} text={`${k} ×`} size={120} color={color} /><Tx x={170} y={40} text={sec} size={76} />
    <Pop at={tg} x={-190} y={250} s={1}><Piece s={0.8} /><Tx x={66} y={24} text={gain} size={82} anchor="start" /></Pop>{void n}</g>); };
const Taches = () => { const { t, at } = useShot(); const a = at(0, "appuyer"), a2 = at(0, "secondes"), g = at(1, "dollar") - 0.2, d = at(2) - 0.15, b = at(2, "appuyer"), b2 = at(2, "secondes"), m = at(2, "petit") - 0.1, g2 = at(3, "quatre") - 0.2; const c = at(4) - 0.1, w = at(4, "choisis"); return (<>
  <Sc z={[1, 1.02]}>
    <Pop at={-1} x={0} y={0}><Carte x={ease(t, d - 0.3, d + 0.2, CX, 540)} titre="facile" color={INK} n="" max={30} sec="7 secondes" gain="1 dollar" t0={a} t1={a2} tg={g} /></Pop>
    {t > d && <Fade at={d}><Carte x={1380} titre="difficile" color={ACCENT} n="" max={100} sec="21 secondes" gain="jusqu'à 4,30 $" t0={b} t1={b2 + 0.3} tg={g2} doigt={0.7} /></Fade>}
    <Fade at={m} until={g2}><Tx x={1380} y={790} text="avec le petit doigt" size={70} color={ACCENT} /></Fade>
    <Pop at={c} x={CX} y={520} s={0.9}><Tx x={0} y={40} text="?" size={260} color={ACCENT} /></Pop>
  </Sc><Sons l={[[a, "click", 0.25], [a + 0.5, "click", 0.2], [a + 1, "click", 0.2], [g, "ding1"], [d, "swish", 0.2], [b, "click", 0.2], [b + 0.7, "click", 0.2], [b + 1.4, "click", 0.2], [m, "pop"], [g2, "ding2"], [c, "pop"], [w, "tick"]]} /></>); };
const Etude = () => { const { at } = useShot(); const a = at(0, "personnes") - 0.1, b = at(0, "groupe") - 0.1; return (<>
  <Sc z={[1, 1.05]}><Groupe n={10} cols={5} at={a} x={520} y={520} s={1.05} triste color={ACCENT} /><Groupe n={10} cols={5} at={b} x={1400} y={520} s={1.05} /><Fade at={a + 0.4}><Tx x={520} y={810} text="en dépression" size={76} color={ACCENT} /></Fade><Fade at={b + 0.4}><Tx x={1400} y={810} text="groupe de comparaison" size={76} /></Fade></Sc>
  <Pop at={at(0, "chercheurs") - 0.2} until={a - 0.2} x={CX} y={580} s={1.2}><Fiole n={0.6} t={0} /></Pop><Head1 text="2012" at={at(0, "2012") - 0.1} y={210} size={150} /><Sons l={[[a, "pop2"], [b, "pop2"]]} /></>); };
const Premier = () => { const { t, at } = useShot(); const m = at(0, "moins") - 0.5; return (<>
  <Sc z={[1, 1.04]}><Ink d="M480 700 H1440" width={9} /><G x={720} y={700}><Barre h={390} l="comparaison" p={ease(t, 0.5, 1.6)} w={240} /></G><G x={1200} y={700}><Barre h={235} l="en dépression" color={ACCENT} p={ease(t, m, m + 1)} w={240} /></G></Sc>
  <Head1 text="choix de la tâche difficile" at={0.2} y={190} hi="difficile" /><Sons l={[[0.5, "riser", 0.15], [m, "deflate", 0.2]]} /></>); };
const Stade = () => { const { t, at } = useShot(); const v = at(0, "volonté") - 0.7; const y = ease(t, v, v + 0.7, -220, 430); return (<>
  <Sc z={[1, 1.06]}><g transform={`translate(${CX} ${y + Math.sin(t * 3) * 6}) rotate(-4)`}><Tampon text="manque de volonté ?" size={170} w={1230} /></g>
    <Fade at={-1} until={v}><Pers x={CX} y={390} s={0.83} mouth="flat" brows="worried" look={[0, -12]} /></Fade></Sc><Sons l={[[v, "riser", 0.2]]} /></>); };
const Deuxieme = () => { const { t, at } = useShot(); const o = at(0, "deuxième") - 0.1, c = at(1) - 0.1; return (<>
  <Sc z={[1, 1.06]}><Fade at={-1} until={c}><G x={CX} y={600} s={1.9}><Enveloppe ouverte={ease(t, o, o + 0.6)} />{t < o && <circle cy={16} r={20} fill={ACCENT} />}</G></Fade>
    {t > c && [0, 1, 2, 3, 4].map((i) => <g key={i}><Pop at={c + 0.1 + i * 0.12} x={480 + i * 240} y={460} s={1.7}><Coche p={ease(t, c + 0.7 + i * 0.35, c + 1 + i * 0.35)} /></Pop></g>)}
    <Fade at={at(1, "menées") - 0.1}><Tx y={720} text="menées jusqu'au bout ?" size={120} /></Fade></Sc>
  <Fade at={0}>{null}</Fade><Head1 text="résultat n° 2" at={o} hi="n° 2" y={170} size={120} /><Sons l={[[o, "boite", 0.35], ...[0, 1, 2, 3, 4].map((i) => [c + 0.7 + i * 0.35, "tick", 0.2] as [number, string, number])]} /></>); };
const Egal = () => { const { t, at } = useShot(); const a = at(0, "99") - 0.5, b = at(1, "99") - 0.5, l = at(2) - 0.05; return (<>
  <Sc z={[1, 1.03]}><Ink d="M480 720 H1440" width={9} /><G x={700} y={720}><Barre h={395} l="sans dépression" v="99,5 %" p={ease(t, a, a + 0.7)} w={280} /></G><G x={1220} y={720}><Barre h={394} l="en dépression" v="99,4 %" color={ACCENT} p={ease(t, b, b + 0.7)} w={280} /></G>
    <Ink d="M500 322 H1420" p={ease(t, l, l + 0.5)} width={11} color={INK} /></Sc>
  {t > l && <Head1 text="aucune différence" at={l} y={130} size={120} hi="aucune" />}<Sons l={[[a + 0.6, "ding1", 0.3], [b + 0.6, "ding1", 0.3], [l, "scribble", 0.3]]} /></>); };
const Terminent = () => { const { t, at } = useShot(); const a = at(0, "commencée") - 0.3, b = at(0, "terminent") - 0.1; return (<>
  <Sc z={[1, 1.05]}><Ink d="M300 700 H1620" width={9} /><Pers x={ease(t, 0, b + 0.3, 420, 1360)} y={325} s={0.78} walk={t < b + 0.3 ? t * 9 : 0} mouth={t > b ? "smile" : "flat"} /><Ink d="M1540 700 V330 l150 50 l-150 50" width={10} fill={ACCENT} />
    <Fade at={a}><Tx x={430} y={800} text="commencée" size={84} /></Fade><Fade at={b}><Tx x={1500} y={800} text="terminée" size={84} color={ACCENT} /></Fade></Sc><Sons l={[[b + 0.2, "ding", 0.3]]} /></>); };
const Avant = () => { const { t, at } = useShot(); const a = at(0, "l'action") - 0.2, c = at(0, "choisir") - 0.5; const x = ease(t, c - 0.3, c + 0.3, 1400, 520); return (<>
  <Sc z={[1, 1.05]}><Tx x={520} y={540} text="choisir" size={150} color={t > c ? ACCENT : INK} /><Fleche x1={780} y1={495} x2={1130} y2={495} p={ease(t, 0.3, 0.9)} width={12} /><Tx x={1400} y={540} text="agir" size={150} />
    <g transform={`translate(${x} 495) scale(1.45)`}><Ink d="M120 120 L230 230" width={26} /><Ink d={circle(0, 0, 165)} width={14} /></g></Sc><Head1 text="tout se joue avant l'action" at={a} hi="avant" y={180} /><Sons l={[[c - 0.3, "swish"], [c + 0.3, "ding2", 0.2]]} /></>); };
const Bal = () => { const { t, at } = useShot(); const b = at(0, "balance") - 0.4, g = at(1, "coûter") - 0.3, d = at(1, "rapporter") - 0.4; return (<>
  <Sc z={[1, 1.05]}><G x={CX} y={400}><Balance p={ease(t, 0.05, b + 0.9)} tilt={t > b + 0.9 ? osc(t, b + 0.9, 7, 0) : 0} lg={t > g ? "coût" : undefined} ld={t > d ? "gain" : undefined} g={t > g ? <Poids s={0.8} color={ACCENT} /> : undefined} d={t > d ? <G y={-46}><Piece s={0.8} text="+" /></G> : undefined} /></G></Sc>
  <Sons l={[[0.1, "scribble", 0.25], [g, "toc", 0.3], [d, "ding1", 0.25]]} /></>); };
const Soif = () => { const { t, at } = useShot(); const v = at(0, "verre") - 0.1, m = at(0, "vaut") - 0.1, l = at(0, "lèves") - 0.2, i = at(1) + 0.2; const T = t < v ? 0 : osc(t, v, 0, -9); return (<>
  <Sc z={[1, 1.05]}><G x={760} y={400}><Balance tilt={T} lg="coût" ld="gain" g={<Poids s={0.5} color={ACCENT} />} d={t > v ? <VerreEau /> : undefined} /></G>
    <Pers x={ease(t, l, l + 1.2, 1560, 1680)} y={t < l ? 392 : 380} s={0.8} sit={t < l} walk={t > l ? t * 9 : 0} mouth={t > m ? "smile" : "flat"} look={[-12, 0]} /><Ink d="M1400 768 H1860 M1490 676 h110 M1505 676 v90 M1585 676 v90" width={7} />
    <Pop at={i} x={1590} y={210}><Tx x={0} y={0} text="en un instant" size={88} color={ACCENT} /></Pop></Sc><Sons l={[[v, "verre", 0.2], [m, "ding", 0.25], [i, "pop"]]} /></>); };
const Fausse = () => { const { t, at } = useShot(); const e = at(1, "lourd") - 0.5, r = at(2, "légère") - 0.5, f = at(0, "faussée") - 0.2; const T = t < e ? osc(t, f, -9, -5) : osc(t, e, -5, 11); return (<>
  <Sc z={[1, 1.08]}><G x={CX} y={380}><Balance tilt={T} lg="coût" ld="gain" g={<Poids s={ease(t, e, e + 0.8, 0.5, 1.35)} color={ACCENT} />} d={<VerreEau o={ease(t, r, r + 0.8, 1, 0.22)} />} /></G>
    <Fade at={e + 0.2}><Tx x={430} y={810} text="l'effort paraît plus lourd" size={70} color={ACCENT} /></Fade><Fade at={r + 0.2}><Tx x={1490} y={810} text="la récompense, plus légère" size={70} /></Fade></Sc><Sons l={[[f, "creak", 0.25], [e, "thump", 0.4], [r, "deflate", 0.2]]} /></>); };
const Douche = () => { const { t, at } = useShot(); const u = at(1, "seule") - 0.2; return (<>
  <Sc z={[1, 1.05]}><Ink d="M560 780 V230 q0 -60 60 -60 h100 q50 0 50 50 v20" width={12} /><Ink d="M700 240 h140 l24 50 h-188 z" width={12} fill={PAPER} />{[0, 1, 2, 3, 4].map((i) => { const k = (t * 1.3 + i * 0.23) % 1; return <Ink key={i} d={`M${705 + i * 32} ${320 + k * 380} v44`} width={7} color="#7FA9B2" opacity={1 - k * 0.6} />; })}<Ink d="M480 790 H980" width={10} />
    <Pop at={u} x={1340} y={480} s={1.7}><Ticket text="1 action" size={90} /></Pop></Sc><Sons l={[[0.1, "nuit", 0.12], [u, "pop"]]} /></>); };
const Tickets = () => { const { t, at } = useShot(); const W: [string, string][] = [["lever", "se lever"], ["déshabiller", "se déshabiller"], ["froid", "avoir froid"], ["cheveux", "laver les cheveux"], ["sécher", "se sécher"], ["s'habiller", "s'habiller"]]; const K = W.map(([w]) => at(0, w) - 0.15), e = at(1) - 0.05, n = K.filter((k) => t > k).length; const last = n ? K[n - 1] : 0; return (<>
  <Sc z={[1, 1.04]}>{W.map(([, l], i) => <Pop key={l} at={K[i]} x={430} y={215 + i * 104}><Ticket text={l} size={70} w={520} color={i === n - 1 && t < e ? ACCENT : INK} /></Pop>)}
    <G x={1300} y={400} s={0.98}><Balance tilt={n ? osc(t, last, (n - 1) * 2.1, n * 2.1) : 0} lg="coût" ld="gain" g={n ? <Poids s={0.4 + n * 0.17} color={ACCENT} /> : undefined} d={t > e + 0.4 ? <Fade at={e + 0.4}><Tx x={0} y={-24} text="?" size={170} /></Fade> : undefined} /></G></Sc>
  <Sons l={[...K.map((k) => [k, "toc", 0.3] as [number, string, number]), [e + 0.4, "pop"]]} /></>); };
const Travail = () => { const { t } = useShot(); return (<><Sc z={[1, 1.06]}><Sol /><G x={CX} y={550}><Pers x={0} y={-218} s={0.95} sit mouth="flat" arms="front" look={[6, 8]} /><Bureau />{[0, 1, 2].map((i) => <G key={i} x={210 + i * 16} y={-90 - i * 76} s={0.52} r={[-4, 6, -8][i]}><Enveloppe /></G>)}</G><Pop at={0.2} x={1420} y={330}><Tx x={0} y={60} text="?" size={260} color={ACCENT} /></Pop>{void t}</Sc><Sons l={[[0.2, "pop"]]} /></>); };
const Appuis = () => { const { t, at } = useShot(); const K = [at(0, "horaires"), at(0, "collègues"), at(0, "salaire"), at(0, "conséquences")].map((k) => k - 0.15), n = K.filter((k) => t > k).length, b = at(1, "bon") - 0.2; const L = ["horaires", "collègues", "salaire", "conséquences"]; return (<>
  <Sc z={[1, 1.04]}><G x={CX} y={400}><Balance tilt={n ? osc(t, K[n - 1], 11 - (n - 1) * 4, 11 - n * 4) : 11} lg="coût" ld="gain" g={<Poids s={1.2} color={ACCENT} />} d={<>{t > K[0] && <Pop at={K[0]} x={-86} y={-52} s={0.44}><Horloge h={9} /></Pop>}{t > K[1] && <Pop at={K[1]} x={-14} y={-4} s={0.72}><Mini /></Pop>}{t > K[2] && <Pop at={K[2]} x={68} y={-44} s={0.72}><Piece /></Pop>}{t > K[3] && <Pop at={K[3]} x={10} y={-170} s={0.55}><Tx x={0} y={60} text="!" size={210} color={ACCENT} /></Pop>}</>} /></G>
    {L.map((l, i) => <Fade key={l} at={K[i]}><Tx x={[270, 600, 1300, 1640][i]} y={815} text={l} size={70} /></Fade>)}
    <Fade at={b}><Fleche x1={1700} y1={330} x2={1500} y2={470} color={ACCENT} /></Fade></Sc><Sons l={[...K.map((k) => [k, "toc", 0.3] as [number, string, number]), [b, "ding", 0.2]]} /></>); };
const Seule = () => { const { t, at } = useShot(); const p = at(0, "personne") - 0.2; return (<><Sc z={[1, 1.1]}><G x={CX} y={400}><Balance tilt={osc(t, 0.2, -3, 11)} lg="coût" ld="gain" g={<Poids s={1.2} color={ACCENT} />} d={<G y={-26}><Assiette /></G>} /></G><Fade at={p}><Tx x={1480} y={810} text="personne pour la défendre" size={72} /></Fade></Sc><Sons l={[[0.15, "verre", 0.2], [0.5, "creak", 0.2]]} /></>); };
const Reponse = () => { const { t, at } = useShot(); const b = at(1, "bureau") - 0.6, e = at(1, "caler") - 0.2, l = at(2) + 0.1; return (<>
  <Sc z={[1, 1.04]}><Sol /><Fade at={at(1) - 0.5}><G x={480} y={550}><Pers x={0} y={-218} s={0.95} sit mouth="smile" arms="front" /><Bureau /></G></Fade><Ink d="M960 300 V860" p={ease(t, 0.2, 0.7)} width={7} color={GREY} />
    <Fade at={e}><G x={1560} y={590}><Evier w={580} /><Ink d="M-290 0 V210 M290 0 V210" width={10} /></G><Pers x={1130} y={360} s={0.91} slump={0.8} mouth="flat" brows="worried" look={[12, 12]} /></Fade>
    <Ink d="M560 250 C760 150 960 160 1060 280" p={ease(t, l, l + 0.8)} color={ACCENT} width={12} /></Sc><Head1 text={t < l ? "réponse n° 1" : "la même personne"} at={t < l ? 0.2 : l} y={140} hi={t < l ? "n° 1" : "même"} /><Sons l={[[0.2, "ding", 0.3], [e, "swish", 0.2], [l, "scribble", 0.3]]} /></>); };
const Honnete = () => { const { t, at } = useShot(); const p = at(1, "étude") - 0.2, a = at(2, "équipes") - 0.2, n = Math.round(ease(t, p, p + 1.4, 0, 35)); return (<>
  <Sc z={[1.08, 1]}>{new Array(35).fill(0).map((_, i) => i < n && <circle key={i} cx={690 + (i % 9) * 68} cy={330 + Math.floor(i / 9) * 72} r={22} fill={ACCENT} />)}
    {[[290, 330], [290, 620], [1610, 330], [1610, 620]].map(([x, y], k) => <Fade key={k} at={a + k * 0.35}><g>{new Array(12).fill(0).map((_, i) => <circle key={i} cx={x - 90 + (i % 4) * 58} cy={y - 50 + Math.floor(i / 4) * 58} r={17} fill="none" stroke={INK} strokeWidth={6} />)}</g></Fade>)}
    <Pop at={0.4} until={p - 0.1} x={760} y={520}><Tx x={0} y={0} text="1" size={260} color={ACCENT} /></Pop><Pop at={0.8} until={p - 0.1} x={1160} y={520}><Tx x={0} y={0} text="2" size={260} /></Pop><Fade at={at(1, "trente") - 0.2}><Tx y={730} text="35 personnes" size={110} color={ACCENT} /></Fade></Sc><Head1 text="deux précisions" at={0.1} y={170} /><Sons l={[[p, "tick"], [p + 0.3, "tick"], [p + 0.6, "tick"], [a, "pop2"], [a + 0.7, "pop2"]]} /></>); };
const Image = () => { const { at } = useShot(); return (<><Sc z={[1, 1.05]}><G x={CX} y={480} s={0.88}><Balance dash tilt={0} /></G><Pop at={at(0, "image") - 0.2} x={CX} y={190} s={1}><Tx x={0} y={0} text="une image, pas une preuve" size={92} color={ACCENT} /></Pop><Fade at={at(1, "discutent") - 0.2}><Tx x={1610} y={330} text="?" size={240} /><Tx x={310} y={330} text="?" size={240} /></Fade></Sc><Sons l={[[0.1, "efface", 0.25], [at(1, "discutent") - 0.2, "pop"]]} /></>); };
const VersCorps = () => { const { t, at } = useShot(); const c = at(1, "corps") - 0.5; return (<><Sc z={[1, 1.08]}><G x={440} y={470} s={1.35}><Heart /></G><Pop at={0.3} x={560} y={330} s={0.9}><Coche p={ease(t, 0.5, 0.9)} /></Pop><G x={960} y={455} s={ease(t, c, c + 0.5, 1, 1.4)} o={t > c ? 1 : 0.4}><Thermo v={ease(t, c, c + 0.9, 0.1, 0.8)} /></G><G x={1480} y={460} s={1.35} o={0.35}><Cerveau /></G>
  {["l'envie", "le corps", "les pensées"].map((w, i) => <Tx key={w} x={[440, 960, 1480][i]} y={780} text={w} size={98} color={i === 1 && t > c ? ACCENT : i === 2 ? GREY : INK} />)}</Sc><Sons l={[[0.5, "ding"], [c, "ding2"]]} /></>); };
void Croix; void Typed; void Lens;
const shots: Shot[] = [{ n: 3, C: Exp }, { n: 5, C: Taches, i: "page" }, { C: Etude, i: "page" }, { C: Premier, i: "fade" }, { C: Stade, i: "cut" }, { n: 2, C: Deuxieme, i: "page" }, { n: 3, C: Egal, i: "fade" }, { C: Terminent, i: "page" }, { C: Avant, i: "fade" }, { n: 2, C: Bal, i: "ink" }, { n: 2, C: Soif, i: "fade" },
  { n: 3, C: Fausse, i: "cut" }, { n: 2, C: Douche, i: "page" }, { n: 2, C: Tickets, i: "fade" }, { n: 2, C: Travail, i: "page" }, { n: 2, C: Appuis, i: "fade" }, { C: Seule, i: "cut" }, { n: 3, C: Reponse, i: "page" }, { n: 3, C: Honnete, i: "fade" }, { n: 2, C: Image, i: "fade" }, { n: 2, C: VersCorps, i: "page" }];
export const EXPL3_S = chapterSeconds(VO, true, 0.6);
export const ExplPartie3 = () => <Chapter prefix="expl" slug="partie3" VO={VO} shots={shots} card={["partie 3", "Ce qui arrive à l'envie"]} tail={0.6} music="musique-expl-labo.mp3" mutes={[[13, 16]]} keywords={["facile", "difficile", "99,5%", "99,4%", "aucune", "avant", "balance", "coûter", "rapporter", "lourd", "légère", "assiette", "effort", "corps", "image"]} />;
