// Short face caméra 1 : l'expérience du bouton (IMG_8045).
import React from "react";
import data from "../data/face-bouton.vo.json";
import { Balance } from "../expl/commun";
import { Cerveau } from "./reexport";
import { Pers } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cible, Cloche, Drapeau, ease, Fleche1, INK, Ink, Kilo, Loupe, Piece, Pop, QUESTION, S, Sol, Stick, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_BOUTON_S = faceSeconds(VO);
const Hook = () => { const t = useT(), b = at(0, "chercheurs"); return <V>{t < b - 0.12 ? <Stick at={-1} s={1.5}><Ink d={QUESTION} width={24} color={ACCENT} /></Stick> : <Stick at={b - 0.12} s={1} f="ding1"><Loupe /></Stick>}</V>; };
const Tache = ({ dur, pieces = 0, t }: { dur?: boolean; pieces?: number; t: number }) => <g><Pers x={0} y={560} s={0.5} arms={dur ? "up" : "front"} brows={dur ? "worried" : "relaxed"} mouth={dur ? "wavy" : "smile"} eyes="open" sweat={dur ? 1 : 0} />
  {dur ? <At y={508 + Math.sin(t * 22) * 4} s={1.25}><Kilo /></At> : <At x={78} y={694} s={0.42}><Kilo /></At>}
  {Array.from({ length: dur ? 4 : 1 }, (_, i) => pieces > i && <Pop key={i} at={-1} x={dur ? 190 : 185} y={764 - i * 62} s={0.85}><Piece /></Pop>)}</g>;
const Taches = () => { const t = useT(), a = at(1, "facile"), b = at(1, "pénible"), c = at(1, "peu"), d = at(1, "mieux"); return (
  <V><Sol /><Pop at={a - 0.35} x={250} y={800}><At y={-800}><Tache t={t} pieces={t > c ? 1 : 0} /></At></Pop><Pop at={b - 0.45} x={700} y={800}><At y={-800}><Tache dur t={t} pieces={t > d ? 1 + Math.floor((t - d) / 0.09) : 0} /></At></Pop>
    <S at={a - 0.3} f="pop" v={0.25} /><S at={b - 0.35} f="thump" v={0.35} /><S at={c} f="ding1" v={0.2} /><S at={d} f="ding3" v={0.25} /></V>); };
const Choix = () => { const t = useT(), m = at(2, "moins"), k = ease(t, m - 0.1, m + 0.6); return (
  <V><Sol /><At x={150} y={796} s={0.55}><Kilo /></At><At x={250} y={764} s={0.85}><Piece /></At>
    <g opacity={1 - k * 0.65}><At x={790} y={796} s={1.5}><Kilo /></At>{[0, 1, 2, 3].map((i) => <At key={i} x={975} y={764 - i * 62} s={0.85}><Piece /></At>)}</g>
    <Pers x={520 - k * 165} y={560} s={0.5} flip={k > 0} walk={k > 0 && k < 1 ? t * 14 : 0.5} brows="worried" mouth="flat" eyes="open" look={[t < m - 0.1 ? 12 : -10, 0]} /><S at={m} f="toc" v={0.3} /></V>); };
const Finit = () => { const t = useT(), a = at(3, "commencée"), b = at(3, "termine"), k = ease(t, a - 0.6, b + 0.5), f = ease(t, b + 0.5, b + 0.8); return (
  <V><Ink d="M60 1240 H1020" width={9} /><Ink d={`M190 1240 H${190 + k * 560}`} width={18} color={ACCENT} /><At x={850} y={1240} s={1.45} r={Math.sin(t * 6) * 2 * f}><Drapeau /></At>
    <Pers x={190 + k * 510} y={760} s={1} walk={k < 1 && k > 0 ? t * 15 : 0.5} arms="up" mouth={f > 0.3 ? "smile" : "wavy"} brows={f > 0.3 ? "relaxed" : "worried"} eyes="open" />
    <At x={190 + k * 510} y={640 + Math.sin(t * 15) * 5 * (1 - f)} s={1.9}><Kilo /></At>
    {[0, 1, 2, 3, 4, 5].map((i) => f > 0 && <At key={i} x={700 + Math.cos(i * 1.05) * 250 * f} y={640 + Math.sin(i * 1.05) * 210 * f} o={1 - f * 0.3}><Ink d="M-16 0 H16 M0 -16 V16" width={9} color="#F2C14E" /></At>)}<S at={b + 0.6} f="sparkle" v={0.3} /></V>); };
const Arrive = ({ k, triste, color }: { k: number; triste?: boolean; color: string }) => { const t = useT(); return <g><At x={155} y={800} s={1}><Ink d="M0 0 V-260" width={10} /><Ink d="M0 -256 L130 -210 L0 -160 z" width={8} fill={color} color={INK} /></At><Pers x={-90 + k * 150} y={560} s={0.5} walk={k < 1 && k > 0 ? t * 15 : 0.5} arms={k > 0.95 ? "up" : "down"} brows={triste ? "worried" : "relaxed"} mouth={triste ? "flat" : "smile"} eyes="open" /></g>; };
const Pareil = () => { const t = useT(), b = at(4, "99,5"), c = at(4, "même"); return (
  <V><Sol /><At x={250}><Arrive k={1} triste color={ACCENT} /></At><At x={730}><Arrive k={ease(t, 0.2, b)} color="#F2C14E" /></At><Pop at={c - 0.15} x={545} y={470} s={1.3}><Ink d="M-62 -26 H62 M-62 26 H62" width={24} color={ACCENT} /></Pop><S at={b} f="toc" v={0.3} /><S at={c - 0.1} f="ding" v={0.25} /></V>); };
const Avant = () => { const t = useT(), v = at(5, "cerveau"), e = at(5, "l'effort"), r = at(5, "récompense"), p = ease(t, v, v + 0.5), k = ease(t, e, e + 0.3), q = ease(t, r, r + 0.3); return (
  <V>{t < v ? <Pop at={0.1} x={540} y={540} s={1.35}><Cerveau /></Pop> : <At x={540} y={590} s={0.7}><Balance p={p} tilt={(k - q) * 6 + Math.sin(t * 4) * 1.2} g={k > 0 ? <Kilo s={0.8 * k} /> : null} d={q > 0 ? <At y={-46} s={q * 1.1}><Piece /></At> : null} /></At>}<S at={0.1} f="pop" v={0.25} /><S at={v} f="scribble" v={0.2} /><S at={e} f="thump" v={0.35} /><S at={r} f="ding2" v={0.25} /></V>); };
const Fausse = () => { const t = useT(), e = at(6, "lourd"), r = at(6, "faible"), k = ease(t, e - 0.3, e + 0.2), q = ease(t, r - 0.3, r + 0.2); return (
  <V><At x={540} y={560} s={0.74}><Balance tilt={k * 9 + q * 6 + Math.sin(t * 4) * 1.2} g={<Kilo s={0.8 + k * 0.65} />} d={<At y={-46} s={1.1 - q * 0.5} o={1 - q * 0.5}><Piece /></At>} /></At><S at={e - 0.2} f="thump" v={0.4} /><S at={r - 0.2} f="deflate" v={0.22} /></V>); };
const Cote = () => { const t = useT(), a = at(7, "viser"), k = ease(t, a, a + 0.3), b = at(7, "abonne"), w = k >= 1 ? Math.sin((t - a) * 40) * 5 * Math.exp(-(t - a - 0.3) * 5) : 0; return (
  <V>{t < b - 0.15 && <><Stick at={at(7, "dire") + 0.3} x={880} y={400}><Cible /></Stick>{t > a && <At x={-160 + k * 800} y={312 + (1 - k) * 60} r={-4 + w} s={1.1}><g style={{ filter: "drop-shadow(0 0 7px #F5F0E6)" }}><Fleche1 /></g></At>}{k >= 1 && <Pop at={a + 0.3} x={690} y={308} s={0.8}><g style={{ filter: "drop-shadow(0 0 7px #F5F0E6)" }}><Ink d="M-34 -34 L34 34 M34 -34 L-34 34" width={20} color={ACCENT} /></g></Pop>}</>}<S at={a} f="whip" v={0.3} /><S at={a + 0.3} f="stamp" v={0.25} /><Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>); };
export const FaceBouton = () => <FaceShort VO={VO} slug="bouton" musique="musique-face-bouton.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Taches }, { cadre: "haut", C: Choix, z: [1.05, 1.1], suite: true }, { cadre: "papier", C: Finit },
  { cadre: "haut", C: Pareil }, { cadre: "haut", C: Avant, z: [1.05, 1.1], suite: true }, { cadre: "haut", C: Fausse, z: [1.0, 1.05], suite: true }, { cadre: "plein", C: Cote, z: [1.08, 1.02] }]} />;
