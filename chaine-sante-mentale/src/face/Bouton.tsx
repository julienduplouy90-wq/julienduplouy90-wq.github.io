// Short face caméra 1 : l'expérience du bouton (IMG_8045).
import React from "react";
import data from "../data/face-bouton.vo.json";
import { Balance, Barre, Poids } from "../expl/commun";
import { Pers } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Bouton, Cible, Cloche, Drapeau, ease, Fleche1, Ink, Piece, Pop, S, Sol, Stick, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_BOUTON_S = faceSeconds(VO);
const Hook = () => { const t = useT(), b = at(0, "chercheurs"), p = Math.max(0, Math.sin((t - b - 0.3) * 9)); return <V><Stick at={-1} s={0.95}><Bouton press={t > b ? p : 0} /></Stick><S at={b + 0.4} f="click" v={0.35} /><S at={b + 1} f="click" v={0.3} /></V>; };
const Taches = () => { const t = useT(), a = at(1, "facile"), b = at(1, "pénible"), c = at(1, "peu"), d = at(1, "mieux"); const pr = (z: number, v: number) => (t > z ? Math.max(0, Math.sin((t - z) * v)) : 0); return (
  <V><Pop at={a - 0.25} x={300} y={520} s={1.2}><Bouton press={pr(a, 7)} /></Pop><Pop at={b - 0.35} x={780} y={520} s={1.6}><Bouton press={pr(b - 0.2, 26)} /></Pop>
    <Pop at={c} x={300} y={730} s={1.15}><Piece /></Pop>{[0, 1, 2, 3].map((i) => <Pop key={i} at={d + i * 0.09} x={636 + i * 98} y={760} s={1.1}><Piece /></Pop>)}
    <S at={a} f="click" v={0.3} />{[0, 0.24, 0.48, 0.72].map((k) => <S key={k} at={b + k} f="click" v={0.22} />)}<S at={c} f="ding1" v={0.2} /><S at={d} f="ding3" v={0.25} /></V>); };
const Choix = () => { const t = useT(), m = at(2, "moins"), k = ease(t, m - 0.1, m + 0.5); return (
  <V><Sol /><At x={200} y={745} s={0.62}><Bouton press={k} /></At><At x={860} y={735} s={0.85} o={1 - k * 0.55}><Bouton /></At>{[0, 1, 2].map((i) => <At key={i} x={790 + i * 70} y={590} s={0.75} o={1 - k * 0.55}><Piece /></At>)}<At x={200} y={630} s={0.75}><Piece /></At>
    <Pers x={540 - k * 190} y={560} s={0.5} flip={t < m - 0.1 ? false : true} walk={k > 0 && k < 1 ? t * 14 : 0.5} brows="worried" mouth="flat" eyes="open" look={[t < m ? 10 : 8, 0]} /><S at={m} f="click" v={0.3} /></V>); };
const Finit = () => { const t = useT(), a = at(3, "commencée"), b = at(3, "termine"), k = ease(t, a - 0.6, b + 0.5), f = ease(t, b + 0.5, b + 0.8); return (
  <V><Ink d="M60 1240 H1020" width={9} /><Ink d={`M150 1240 H${150 + k * 640}`} width={18} color={ACCENT} /><At x={835} y={1240} s={1.5} r={Math.sin(t * 6) * 2 * f}><Drapeau /></At>
    <At x={170} y={1180} s={0.8}><Bouton press={t < a ? 1 : 0} /></At><Pers x={150 + k * 560} y={760} s={1} walk={k < 1 && k > 0 ? t * 15 : 0.5} arms={f > 0.5 ? "up" : "down"} mouth={f > 0.3 ? "smile" : "flat"} eyes="open" />
    {[0, 1, 2, 3, 4, 5].map((i) => f > 0 && <At key={i} x={710 + Math.cos(i * 1.05) * 170 * f} y={650 + Math.sin(i * 1.05) * 170 * f} o={1 - f * 0.4}><Ink d="M-14 0 H14 M0 -14 V14" width={8} color={ACCENT} /></At>)}<S at={b + 0.6} f="sparkle" v={0.3} /></V>); };
const Pareil = () => { const t = useT(), b = at(4, "99,5"), c = at(4, "même"), q = ease(t, 0.15, 0.6), p = ease(t, b - 0.2, b + 0.4), e = ease(t, c, c + 0.4); return (
  <V><Sol /><At x={370} y={800}><Barre h={400} w={210} color={ACCENT} p={q} /></At><At x={710} y={800}><Barre h={402} w={210} p={p} /></At><Ink d="M200 392 H880" p={e} width={10} color={ACCENT} /><S at={0.15} f="riser" v={0.12} /><S at={b} f="toc" v={0.3} /><S at={c} f="ding" v={0.25} /></V>); };
const Avant = () => { const t = useT(), e = at(5, "l'effort"), r = at(5, "récompense"), p = ease(t, 0.1, 0.9), k = ease(t, e, e + 0.3), q = ease(t, r, r + 0.3); return (
  <V><At x={540} y={560} s={0.74}><Balance p={p} tilt={(k - q) * 6 + Math.sin(t * 4) * 1.2} g={k > 0 ? <Poids s={0.8 * k} color={ACCENT} /> : null} d={q > 0 ? <At y={-46} s={q * 1.1}><Piece /></At> : null} /></At><S at={0.1} f="scribble" v={0.2} /><S at={e} f="thump" v={0.35} /><S at={r} f="ding2" v={0.25} /></V>); };
const Fausse = () => { const t = useT(), e = at(6, "lourd"), r = at(6, "faible"), k = ease(t, e - 0.3, e + 0.2), q = ease(t, r - 0.3, r + 0.2); return (
  <V><At x={540} y={560} s={0.74}><Balance tilt={k * 9 + q * 6 + Math.sin(t * 4) * 1.2} g={<Poids s={0.8 + k * 0.65} color={ACCENT} />} d={<At y={-46} s={1.1 - q * 0.5} o={1 - q * 0.5}><Piece /></At>} /></At><S at={e - 0.2} f="thump" v={0.4} /><S at={r - 0.2} f="deflate" v={0.22} /></V>); };
const Cote = () => { const t = useT(), a = at(7, "viser"), k = ease(t, a, a + 0.35), b = at(7, "abonne"); return (
  <V>{t < b - 0.15 && <><Stick at={at(7, "dire") + 0.3} x={880} y={390}><Cible /></Stick>{t > a && <At x={-100 + k * 800} y={330 + k * 10} r={4}><g style={{ filter: "drop-shadow(0 0 6px #F5F0E6)" }}><Fleche1 /></g></At>}</>}<S at={a} f="whip" v={0.3} /><Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>); };
export const FaceBouton = () => <FaceShort VO={VO} slug="bouton" musique="musique-face-bouton.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Taches }, { cadre: "haut", C: Choix, z: [1.05, 1.1], suite: true }, { cadre: "papier", C: Finit },
  { cadre: "haut", C: Pareil }, { cadre: "haut", C: Avant, z: [1.05, 1.1], suite: true }, { cadre: "haut", C: Fausse, z: [1.0, 1.05], suite: true }, { cadre: "plein", C: Cote, z: [1.08, 1.02] }]} />;
