// Short face caméra 5 : le cercle vicieux (IMG_8049).
import React from "react";
import data from "../data/face-cercle.vo.json";
import { Battery, Gelule } from "./reexport";
import { Pers } from "../long/props";
import { HeartLevel } from "../short/viralkit";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, Anneau, At, Chaussure, circle, ease, Etoile, GREY, Ink, PAPER, Pop, S, Sol, Stick, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_CERCLE_S = faceSeconds(VO);
const Billet = ({ x = 0 }: { x?: number }) => <g><Ink d="M-90 -80 h180 v170 h-180 z M-90 -36 h180 M-44 -104 v44 M44 -104 v44" width={9} fill={PAPER} /><At y={28} s={0.9}><Etoile /></At><Ink d="M-120 110 L120 -110" p={x} width={18} color={ACCENT} /></g>;
const Bulles = () => <g>{[-90, 90].map((x) => <g key={x} transform={`translate(${x} 0)`}><Ink d={circle(0, 0, 60)} width={8} fill={PAPER} /><Ink d="M-20 14 q20 18 40 0 M-18 -10 v2 M18 -10 v2" width={8} /></g>)}</g>;
const Hook = () => { const t = useT(), p = at(0, "piège"); return <V><Stick at={-1} s={1}><Billet x={ease(t, 0.1, 0.35)} /></Stick><S at={0.1} f="stamp" v={0.25} /><S at={p} f="subboom" v={0.25} /></V>; };
const Annule = () => { const t = useT(), a = at(1, "annules"), k = ease(t, 0.2, a - 0.2); return (
  <V><Pop at={0} x={300} y={560} s={1.1}><Battery level={3.4 - k * 2.8} /></Pop><Ink d="M500 560 H640 M610 530 L640 560 L610 590" p={ease(t, a - 0.5, a - 0.15)} width={12} /><Pop at={a - 0.3} x={800} y={560} s={1.45}><Billet x={ease(t, a, a + 0.25)} /></Pop><S at={0.2} f="drain" v={0.2} /><S at={a} f="stamp" v={0.28} /></V>); };
const Soulage = () => { const s = at(2, "soulage"); return <V><Stick at={s - 0.12} s={1.05}><g><Ink d={circle(0, 0, 90)} width={9} fill={PAPER} /><Ink d="M-46 -14 q14 16 28 0 M18 -14 q14 16 28 0 M-34 26 q34 36 68 0" width={9} /></g></Stick></V>; };
const Semaine = () => { const t = useT(), c = at(3, "contient"), m = at(3, "moins"), k = ease(t, m - 0.15, m + 0.45); return (
  <V>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 540 + (i - 3) * 134; return <g key={i}><Ink d={`M${x - 58} 470 h116 v150 h-116 z`} width={7} fill={PAPER} color={i === 4 && k > 0 ? GREY : INK2} />{[1, 4, 6].includes(i) && <Pop at={c - 0.4 + i * 0.05} x={x + (i === 4 ? k * 40 : 0)} y={545 + (i === 4 ? k * k * 330 : 0)} r={i === 4 ? k * 160 : 0} s={1.05}><g opacity={i === 4 ? 1 - k * 0.7 : 1}><Etoile /></g></Pop>}</g>; })}<S at={c - 0.3} f="sparkle" v={0.15} /><S at={m} f="sifflet" v={0.14} /></V>); };
const INK2 = "#222222";
const Baisse = () => { const t = useT(), h = at(4, "baisse"), e = at(4, "énergie"), a = at(4, "annuler"), k = ease(t, h - 0.3, h + 0.4), q = ease(t, e, e + 0.8); return (
  <V><Pop at={0} x={220} y={560} s={1.5}><HeartLevel level={1 - k * 0.75} id="fc-h" /></Pop><Pop at={e - 0.25} x={540} y={560} s={0.85}><Battery level={3 - q * 2.5} /></Pop><Pop at={a - 0.2} x={850} y={560} s={1.25}><Billet x={ease(t, a + 0.15, a + 0.4)} /></Pop>
    <S at={h - 0.2} f="deflate" v={0.2} /><S at={e} f="drain" v={0.18} /><S at={a + 0.15} f="stamp" v={0.28} /></V>); };
const Vicieux = () => { const t = useT(), f = at(5, "faute"); return (
  <V><At x={540} y={860} s={1.55}><Anneau rot={t * 1.5} /></At><Pers x={540} y={760} s={0.62} brows={t > f ? "relaxed" : "worried"} mouth={t > f ? "smile" : "wavy"} eyes="open" /><S at={0.1} f="whoosh" v={0.2} /><S at={f} f="ding1" v={0.2} /></V>); };
const Ouvre = () => { const t = useT(), v = at(6, "vertueux"), k = ease(t, v - 0.2, v + 0.4), L = [0, 1, 2, 3]; return (
  <V><At x={540} y={565} s={0.88}><Anneau rot={(1 - k) * t * 1.5 - k * 0.0} color={k > 0.5 ? INK2 : ACCENT} /></At>{L.map((i) => { const a = i * Math.PI / 2; return <Pop key={i} at={at(6, "plusieurs") + i * 0.12} x={540 + Math.sin(a) * 202} y={565 - Math.cos(a) * 202}><circle r={34} fill={ACCENT} stroke={PAPER} strokeWidth={10} /></Pop>; })}<S at={v} f="remonte" v={0.2} />{L.map((i) => <S key={i} at={at(6, "plusieurs") + i * 0.12} f="tick" v={0.3} />)}</V>); };
const Aides = () => { const a = at(7, "thérapie"), b = at(7, "traitement"), c = at(7, "gestes"), d = at(7, "proche"); return (
  <V><Pop at={a - 0.15} x={300} y={410} s={0.95}><Bulles /></Pop><Pop at={b - 0.15} x={780} y={410} s={1.1}><Gelule /></Pop><Pop at={c - 0.25} x={300} y={680} s={1}><Chaussure /></Pop><Pop at={d - 0.15} x={780} y={690} s={1}><g><Pers x={-60} y={-60} s={0.32} mouth="smile" eyes="open" /><Pers x={60} y={-60} s={0.32} mouth="smile" eyes="open" /></g></Pop>
    {[a, b, c, d].map((k, i) => <S key={i} at={k - 0.12} f="pop" v={0.27} />)}</V>); };
const Fin = () => { const t = useT(), s = at(8, "seul"), c = at(8, "commencer"); return <V><Stick at={s} s={0.85 + 0.12 * ease(t, c, c + 0.3)}><Chaussure color={t > c ? "#F2C14E" : PAPER} /></Stick><S at={c} f="ding2" v={0.25} /></V>; };
void Sol;
export const FaceCercle = () => <FaceShort VO={VO} slug="cercle" musique="musique-face-cercle.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Annule }, { cadre: "plein", C: Soulage, z: [1.12, 1.16] }, { cadre: "haut", C: Semaine }, { cadre: "haut", C: Baisse, z: [1.05, 1.1], suite: true }, { cadre: "papier", C: Vicieux }, { cadre: "haut", C: Ouvre }, { cadre: "haut", C: Aides, z: [1.05, 1.1], suite: true }, { cadre: "plein", C: Fin, z: [1.08, 1.02] }]} />;
