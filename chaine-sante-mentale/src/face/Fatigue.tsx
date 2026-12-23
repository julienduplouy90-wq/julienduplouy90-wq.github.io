// Short face caméra 3 : la fatigue que le repos ne répare pas (IMG_8047).
import React from "react";
import data from "../data/face-fatigue.vo.json";
import { Battery, Couverts, Dormeur, Lune, Montagne } from "./reexport";
import { Pers } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cases, Cloche, ease, Ink, Loupe, PAPER, Pop, S, Stick, Table, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_FATIGUE_S = faceSeconds(VO);
const Hook = () => { const t = useT(); return <V><Stick at={-1} s={0.75} r={-4}><Battery level={0.55 + 0.25 * (Math.sin(t * 7) > 0 ? 1 : 0)} /></Stick></V>; };
const Rando = () => { const t = useT(), d = at(1, "dors"), m = at(1, "mieux"), k = ease(t, d, m + 0.3); return (
  <V><Pop at={0.05} x={260} y={460} s={1}><Montagne /></Pop><Pop at={d - 0.15} x={740} y={450} s={0.55}><Dormeur mouth="smile" /></Pop><Pop at={0.25} x={540} y={695} s={1.1}><Battery level={0.6 + k * 3.4} /></Pop><S at={d - 0.15} f="pop" v={0.25} /><S at={d} f="remonte" v={0.2} /><S at={m} f="ding" v={0.25} /></V>); };
const Rien = () => { const t = useT(), d = at(2, "dors"), m = at(2, "rien"), w = t > m ? Math.sin((t - m) * 30) * 8 * Math.exp(-(t - m) * 4) : 0; return (
  <V><Pop at={d - 0.2} x={540} y={440} s={0.7}><Dormeur mouth="flat" /></Pop><At x={540 + w} y={695} s={1.1}><Battery level={0.6 + 0.12 * Math.sin(t * 6)} /></At><S at={d - 0.15} f="pop" v={0.25} /><S at={m} f="deflate" v={0.25} /></V>); };
const Signe = () => { const t = useT(), s = at(3, "sommeil"), a = at(3, "l'appétit"); const g = at(3, "signe"); return <V>{t < s - 0.12 && <Stick at={g - 0.12} s={0.72}><Battery level={0.6} /></Stick>}{t > s - 0.12 && t < a - 0.12 && <Stick at={s - 0.12} s={0.95}><Lune /></Stick>}<Stick at={a - 0.12} s={1}><Couverts /></Stick></V>; };
const Autre = () => { const t = useT(), c = at(4, "cause"), h = at(4, "thyroïde"), k = ease(t, 0.2, c, 300, 660); return (
  <V><At x={740} y={560}><Ink d="M-140 -240 q-20 120 10 170 q-150 30 -190 160 v140 h640 v-140 q-40 -130 -190 -160 q30 -50 10 -170" width={9} fill={PAPER} /></At>
    <Pop at={h - 0.15} x={740} y={565} s={0.9}><Ink d="M0 10 q-20 -10 -30 -46 q-40 -6 -44 44 q6 60 46 50 q22 -4 28 -26 q6 22 28 26 q40 10 46 -50 q-4 -50 -44 -44 q-10 36 -30 46 z" width={9} color={ACCENT} fill={ACCENT} /></Pop>
    {t < h - 0.1 && <At x={k} y={540} s={0.9}><Loupe /></At>}<S at={0.2} f="swish" v={0.12} /><S at={h - 0.1} f="ding2" v={0.28} /></V>); };
const Medecin = () => { const t = useT(), w = at(5, "semaines"), m = at(5, "parler"), k = ease(t, 0.1, w + 0.2); return (
  <V><Pop at={0} x={540} y={580}><Cases n={k * 14} c={118} /></Pop><Ink d="M40 1260 H1040" width={9} />{t > w + 0.2 && <g><Pop at={w + 0.25} x={270} y={0}><Pers x={0} y={840} s={0.88} brows={t > m ? "relaxed" : "worried"} mouth={t > m ? "smile" : "flat"} eyes="open" /></Pop><Pop at={w + 0.35} x={810} y={0}><Pers who="doc" x={0} y={840} s={0.88} flip mouth="smile" eyes="open" /></Pop><Pop at={w + 0.3} x={540} y={1090}><Table /></Pop></g>}
    {[0, 1, 2, 3, 4, 5].map((i) => <S key={i} at={0.15 + i * w / 6} f="tick" v={0.18} />)}<S at={w + 0.3} f="pop2" v={0.25} /></V>); };
const Fin = () => { const t = useT(), b = at(6, "abonne"), e = at(6, "s'explore"); return <V>{t < b - 0.12 && <Stick at={e - 0.3} s={0.8} y={380}><Loupe><At s={0.42}><Battery level={0.6} /></At></Loupe></Stick>}<Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>; };
export const FaceFatigue = () => <FaceShort VO={VO} slug="fatigue" musique="musique-face-fatigue.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Rando }, { cadre: "haut", C: Rien, z: [1.05, 1.1], suite: true }, { cadre: "plein", C: Signe, z: [1.1, 1.15] }, { cadre: "haut", C: Autre }, { cadre: "papier", C: Medecin }, { cadre: "plein", C: Fin, z: [1.08, 1.02] }]} />;
