// Short face caméra 4 : la pensée symptôme (IMG_8048).
import React from "react";
import data from "../data/face-nul.vo.json";
import { Dormeur, Thermo } from "./reexport";
import { Pers } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cloche, ease, GREY, Ink, Loupe, PAPER, Pensee, Pop, S, Sol, Stick, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_NUL_S = faceSeconds(VO);
const Hook = () => { const t = useT(), a = at(0, "symptôme"); return <V>{t < a - 0.1 ? <Stick at={-1} s={0.85} r={-3}><Pensee /></Stick> : <Stick at={a - 0.1} s={0.95} f="ding2"><Thermo v={0.4 + 0.55 * ease(t, a, a + 0.4)} /></Stick>}</V>; };
const Fievre = () => { const t = useT(), f = at(1, "fièvre"), c = at(1, "cloche"), k = ease(t, f - 0.3, f + 0.5); return (
  <V><Sol /><Pers x={400} y={560} s={0.5} brows="worried" mouth={t > c ? "wavy" : "flat"} eyes={t > c ? "wide" : "open"} sweat={k} /><Pop at={f - 0.35} x={740} y={570} s={1.3}><Thermo v={0.2 + k * 0.75} /></Pop>{t > c && <Pop at={c} x={540} y={400} s={1}><Ink d="M0 -60 V10 M0 44 v4" width={22} color={ACCENT} /></Pop>}<S at={f - 0.3} f="riser" v={0.14} /><S at={c} f="stamp" v={0.28} /></V>); };
const Lucide = () => { const t = useT(), n = at(2, "nul"), l = at(2, "lucide"), g = ease(t, l - 0.4, l); return (
  <V><Sol /><Pers x={350} y={560} s={0.5} mouth="flat" eyes="open" brows="none" /><Pop at={n - 0.3} x={710} y={440} s={1.15}><Pensee p={ease(t, n - 0.1, n + 0.5)} /></Pop>
    <At x={350} y={560 - (1 - g) * 160} s={0.5} o={g}><Ink d="M-74 -10 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 M6 -10 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 M-6 -10 h12" width={10} color={ACCENT} /></At><S at={n - 0.3} f="pop" v={0.25} /><S at={l - 0.1} f="ding1" v={0.22} /></V>); };
const Signe = () => { const s = at(3, "signe"), i = at(3, "l'insomnie"); return <V><Stick at={at(3, "dévaloriser") - 0.2} x={225} y={370} s={0.85} r={-3}><Pensee /></Stick><Stick at={i - 0.12} x={850} y={385} s={0.4}><Dormeur eyes="wide" /></Stick><S at={s} f="ding1" v={0.2} /></V>; };
const Interieur = () => { const t = useT(), d = at(4, "difficile"), k = ease(t, 0.2, d); return (
  <V><Ink d="M60 1260 H1020" width={9} /><Pers x={540} y={800} s={0.95} brows="worried" mouth="flat" eyes="open" look={[Math.sin(t * 2.4) * 14, 0]} />
    {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} opacity={k * 0.9} transform={`translate(${540 + Math.sin(t * 1.3 + i * 1.7) * 40} ${600 + i * 118})`}><Ink d="M-330 0 q55 -44 110 0 t110 0 t110 0 t110 0 t110 0 t110 0" width={16} color={i % 2 ? GREY : "#C9C2B4"} /></g>)}
    <Pop at={d} x={540} y={470} s={1.1}><Ink d="M-34 -46 q0 -44 42 -44 q42 0 42 42 q0 34 -50 52 v22 M0 66 v4" width={18} color={ACCENT} /></Pop><S at={0.2} f="whoosh" v={0.16} /><S at={d} f="pop2" v={0.28} /></V>); };
const Therapie = () => { const t = useT(), r = at(5, "remarquer"), v = at(5, "vérifier"), k = ease(t, r - 0.2, r + 0.4); return (
  <V><Pop at={0.05} x={540} y={540} s={1.7}><Pensee color={t > v ? GREY : ACCENT} /></Pop><At x={980 - k * 440} y={820 - k * 280} s={1.35}><Ink d="M84 84 L170 170" width={22} /><Ink d="M-118 0 a118 118 0 1 0 236 0 a118 118 0 1 0 -236 0" width={12} /></At>
    <Pop at={v} x={860} y={400} s={1.4}><Ink d="M-34 -46 q0 -44 42 -44 q42 0 42 42 q0 34 -50 52 v22 M0 66 v4" width={18} color={ACCENT} /></Pop><S at={r - 0.2} f="swish" v={0.2} /><S at={v} f="pop2" v={0.3} /></V>); };
const Fin = () => { const t = useT(), v = at(6, "vraie"), s = at(6, "symptôme"), b = at(6, "abonne"); return <V>{t < s - 0.12 && <Stick at={v - 0.5} s={0.85} r={-3}><Pensee /></Stick>}{t > s - 0.12 && t < b - 0.12 && <Stick at={s - 0.12} s={0.95}><Thermo v={0.95} /></Stick>}<Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>; };
void Loupe; void PAPER;
export const FaceNul = () => <FaceShort VO={VO} slug="nul" musique="musique-face-nul.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Fievre }, { cadre: "haut", C: Lucide, z: [1.05, 1.1], suite: true }, { cadre: "plein", C: Signe, z: [1.1, 1.15] }, { cadre: "papier", C: Interieur }, { cadre: "haut", C: Therapie }, { cadre: "plein", C: Fin, z: [1.08, 1.02] }]} />;
