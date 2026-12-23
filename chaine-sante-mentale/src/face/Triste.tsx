// Short face caméra 2 : tristesse ou dépression (IMG_8046).
import React from "react";
import data from "../data/face-triste.vo.json";
import { Battery, Coche, Couverts, Dormeur, Heart, Larme, Maison, Nuage } from "./reexport";
import { Pers, Visage } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cases, Cloche, ease, Ink, onde, PAPER, Pop, S, Sol, Stick, Table, Tete, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_TRISTE_S = faceSeconds(VO);
const Hook = () => { const t = useT(), d = at(0, "dépression"); return <V>{t < d - 0.12 ? <Stick at={-1} s={1.05}><Tete mood="triste" /></Stick> : <Stick at={d - 0.12} s={0.62} y={350}><Nuage dark rain={1} /></Stick>}</V>; };
const Vagues = () => { const t = useT(), v = at(1, "vagues"), r = at(1, "rire"), p = ease(t, 0.3, v + 0.8), hy = (k: number) => 650 - Math.sin(k * 3 * Math.PI * 2) * 120; return (
  <V><Ink d={onde(120, 3, 110, 970, 650)} p={p} width={13} color={ACCENT} />{[1, 5, 9].map((n) => p > n / 12 && <Pop key={n} at={-1} x={110 + 860 * n / 12} y={hy(n / 12) - 92} s={0.62}><Tete mood="triste" /></Pop>)}
    <Pop at={r - 0.35} x={110 + 860 * 7 / 12} y={hy(7 / 12) - 100} s={0.8}><Tete mood="rire" /></Pop><S at={0.3} f="whoosh" v={0.15} /><S at={r - 0.3} f="pop2" v={0.3} /></V>); };
const Trois = () => { const c = at(2, "médecins"); return <V>{[0, 1, 2].map((i) => <Stick key={i} at={c + i * 0.14} x={900} y={370 + i * 125} r={0} s={0.95} f="tick"><Coche on={false} /></Stick>)}</V>; };
const Signes = () => { const L: [string, React.ReactNode, number][] = [["tristesse", <Larme />, 1], ["d'envie", <g><Heart full={false} /><Ink d="M-84 74 L84 -74" width={15} color={ACCENT} /></g>, 1], ["sommeil", <Dormeur eyes="wide" />, 0.36], ["l'appétit", <Couverts />, 1], ["fatigue", <Battery level={0.7} />, 0.8], ["concentration", <Tete mood="brouille" />, 0.95]]; return (
  <V>{L.map(([m, c, s], i) => <React.Fragment key={m}><Pop at={at(3, m) - 0.12} x={230 + (i % 3) * 310} y={i < 3 ? 440 : 690} s={s}>{c}</Pop><S at={at(3, m) - 0.12} f="pop" v={0.25} /></React.Fragment>)}</V>); };
const Duree = () => { const t = useT(), a = at(4, "tous"), b = at(4, "semaines"); return <V><At x={540} y={570}><Cases n={ease(t, a - 0.5, b + 0.2) * 14} c={128} /></At>{[0, 1, 2, 3, 4, 5].map((i) => <S key={i} at={a - 0.4 + i * (b - a + 0.5) / 6} f="tick" v={0.2} />)}</V>; };
const Vie = () => { const t = useT(), a = at(5, "conséquences"), k = ease(t, a, a + 0.6); return (
  <V><Ink d="M40 1240 H1040" width={9} /><Pop at={0.15} x={250} y={1098} s={1.35}><Maison /></Pop><Pop at={0.3} x={850} y={1082} s={0.9}><g><Table /><Ink d="M-80 -110 h160 v106 h-160 z M-110 0 h220" width={8} fill={PAPER} /></g></Pop>
    
    <Pers x={545} y={760 + k * 6} s={1} slump={k} brows="worried" mouth={k > 0.5 ? "wavy" : "flat"} eyes="open" />
    <At x={545} y={560 - k * 6} s={0.4 + k * 0.7} o={k}><Ink d="M-150 40 q-60 0 -60 -50 q0 -50 60 -50 q20 -70 100 -60 q60 -40 110 20 q80 -10 90 60 q50 10 40 50 q-10 34 -60 30 z M-90 80 l-16 40 M-10 80 l-16 40 M70 80 l-16 40" width={10} fill={PAPER} /></At><S at={a} f="thump" v={0.3} /></V>); };
const Parle = () => { const t = useT(), m = at(6, "médecin"), b = at(6, "abonne"); return (
  <V>{t < m - 0.3 && [0, 1, 2].map((i) => <g key={i} transform={`translate(${900} ${370 + i * 125})`}><Pop at={0.05 + i * 0.12} s={0.95}><g style={{ filter: "drop-shadow(0 0 5px #F5F0E6)" }}><Coche p={ease(t, 0.15 + i * 0.16, 0.35 + i * 0.16)} /></g></Pop></g>)}{t > m - 0.3 && t < b - 0.12 && <Stick at={m - 0.3} s={0.95} r={0}><Visage who="doc" eyes="open" mouth="smile" /></Stick>}<S at={0.2} f="tick" v={0.3} /><S at={0.36} f="tick" v={0.3} /><S at={0.52} f="tick" v={0.3} /><Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>); };
export const FaceTriste = () => <FaceShort VO={VO} slug="triste" musique="musique-face-triste.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Vagues }, { cadre: "plein", C: Trois, z: [1.1, 1.14] }, { cadre: "haut", C: Signes }, { cadre: "haut", C: Duree, z: [1.05, 1.1], suite: true }, { cadre: "papier", C: Vie }, { cadre: "plein", C: Parle, z: [1.08, 1.02] }]} />;
void Sol;
