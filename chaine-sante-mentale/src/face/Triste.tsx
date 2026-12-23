// Short face caméra 2 : tristesse ou dépression (IMG_8046).
import React from "react";
import data from "../data/face-triste.vo.json";
import { Battery, Brume, Coche, Couverts, Larme, Lune, Maison } from "./reexport";
import { Pers } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cases, circle, Cloche, ease, Ink, onde, PAPER, Pop, S, Sol, Stick, Table, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_TRISTE_S = faceSeconds(VO);
const Hook = () => <V><Stick at={-1} s={1.05}><Larme /></Stick></V>;
const Vagues = () => { const t = useT(), v = at(1, "vagues"), r = at(1, "rire"), p = ease(t, 0.3, v + 0.8), x = 110 + 860 * p, y = 640 - Math.sin(p * 3 * Math.PI * 2) * 110; return (
  <V><Ink d={onde(110, 3, 110, 970, 640)} p={p} width={13} color={ACCENT} />{p < 1 && p > 0 && <circle cx={x} cy={y} r={17} fill={ACCENT} />}
    <Pop at={r - 0.25} x={470} y={450} s={1.1}><g><Ink d={circle(0, 0, 76)} width={9} fill={PAPER} /><Ink d="M-38 -14 q12 -18 24 0 M14 -14 q12 -18 24 0 M-38 16 q38 50 76 0 z" width={8} /></g></Pop><S at={0.3} f="whoosh" v={0.15} /><S at={r - 0.2} f="pop2" v={0.3} /></V>); };
const Trois = () => { const c = at(2, "médecins"); return <V>{[0, 1, 2].map((i) => <Stick key={i} at={c + i * 0.14} x={900} y={370 + i * 125} r={0} s={0.95} f="tick"><Coche on={false} /></Stick>)}</V>; };
const Signes = () => { const L: [string, React.ReactNode, number][] = [["tristesse", <Larme />, 1], ["sommeil", <Lune />, 0.95], ["l'appétit", <Couverts />, 1], ["fatigue", <Battery level={0.7} />, 0.8], ["concentration", <Brume />, 0.85]]; return (
  <V>{L.map(([m, c, s], i) => <React.Fragment key={m}><Pop at={at(3, m) - 0.12} x={i < 3 ? 230 + i * 310 : 385 + (i - 3) * 330} y={i < 3 ? 440 : 690} s={s}>{c}</Pop><S at={at(3, m) - 0.12} f="pop" v={0.25} /></React.Fragment>)}</V>); };
const Duree = () => { const t = useT(), a = at(4, "tous"), b = at(4, "semaines"); return <V><At x={540} y={570}><Cases n={ease(t, a - 0.5, b + 0.2) * 14} c={128} /></At>{[0, 1, 2, 3, 4, 5].map((i) => <S key={i} at={a - 0.4 + i * (b - a + 0.5) / 6} f="tick" v={0.2} />)}</V>; };
const Vie = () => { const t = useT(), a = at(5, "conséquences"), k = ease(t, a, a + 0.6); return (
  <V><Ink d="M40 1240 H1040" width={9} /><Pop at={0.15} x={250} y={1098} s={1.35}><Maison /></Pop><Pop at={0.3} x={850} y={1082} s={0.9}><g><Table /><Ink d="M-80 -110 h160 v106 h-160 z M-110 0 h220" width={8} fill={PAPER} /></g></Pop>
    
    <Pers x={545} y={760 + k * 6} s={1} slump={k} brows="worried" mouth={k > 0.5 ? "wavy" : "flat"} eyes="open" />
    <At x={545} y={560 - k * 6} s={0.4 + k * 0.7} o={k}><Ink d="M-150 40 q-60 0 -60 -50 q0 -50 60 -50 q20 -70 100 -60 q60 -40 110 20 q80 -10 90 60 q50 10 40 50 q-10 34 -60 30 z M-90 80 l-16 40 M-10 80 l-16 40 M70 80 l-16 40" width={10} fill={PAPER} /></At><S at={a} f="thump" v={0.3} /></V>); };
const Parle = () => { const t = useT(), m = at(6, "médecin"), b = at(6, "abonne"); return (
  <V>{t < b - 0.15 && [0, 1, 2].map((i) => <g key={i} transform={`translate(${900} ${370 + i * 125})`}><Pop at={0.05 + i * 0.12} s={0.95}><g style={{ filter: "drop-shadow(0 0 5px #F5F0E6)" }}><Coche p={ease(t, 0.15 + i * 0.16, 0.35 + i * 0.16)} /></g></Pop></g>)}<S at={0.2} f="tick" v={0.3} /><S at={0.36} f="tick" v={0.3} /><S at={0.52} f="tick" v={0.3} /><S at={m} f="ding" v={0.15} /><Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>); };
export const FaceTriste = () => <FaceShort VO={VO} slug="triste" musique="musique-face-triste.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Vagues }, { cadre: "plein", C: Trois, z: [1.1, 1.14] }, { cadre: "haut", C: Signes }, { cadre: "haut", C: Duree, z: [1.05, 1.1], suite: true }, { cadre: "papier", C: Vie }, { cadre: "plein", C: Parle, z: [1.08, 1.02] }]} />;
void Sol;
