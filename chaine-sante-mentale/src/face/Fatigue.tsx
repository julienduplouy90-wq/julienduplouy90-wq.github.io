// Short face caméra 3 : la fatigue que le repos ne répare pas (IMG_8047).
import React from "react";
import data from "../data/face-fatigue.vo.json";
import { Battery, Couverts, Dormeur, Lune, Montagne } from "./reexport";
import { Pers } from "../long/props";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cases, Cloche, ease, Ink, Loupe, PAPER, Pop, S, Stick, Table, Tete, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_FATIGUE_S = faceSeconds(VO);
const Hook = () => { const t = useT(), e = at(0, "épuisé"); return <V>{t < e - 0.2 ? <Stick at={-1} x={845} y={330} s={0.42} r={-3}><Dormeur mouth="smile" /></Stick> : <Stick at={e - 0.2} s={0.8} r={-4} f="deflate"><Battery level={0.55} /></Stick>}</V>; };
const Repos = ({ avant, a, d, m, plein }: { avant: React.ReactNode; a: number; d: number; m: number; plein: boolean }) => { const t = useT(), k = ease(t, d + 0.1, m + 0.3), w = !plein && t > m ? Math.sin((t - m) * 30) * 9 * Math.exp(-(t - m) * 4) : 0; return (
  <V>{t < d - 0.15 ? <Pop at={a} x={540} y={560} s={1.5}>{avant}</Pop> : <><Pop at={d - 0.15} x={540} y={440} s={0.8}><Dormeur mouth={plein ? "smile" : "flat"} /></Pop><Pop at={d - 0.05} x={540 + w} y={695} s={1.3}><Battery level={plein ? 0.6 + k * 3.4 : 0.55} /></Pop></>}
    <S at={d - 0.15} f="pop" v={0.25} />{plein && <S at={d + 0.1} f="remonte" v={0.2} />}<S at={m} f={plein ? "ding" : "deflate"} v={0.25} /></V>); };
const Rando = () => <Repos avant={<Montagne />} a={0.05} d={at(1, "dors")} m={at(1, "mieux")} plein />;
const Rien = () => <Repos avant={<Tete mood="triste" />} a={at(2, "dépression") - 0.4} d={at(2, "dors")} m={at(2, "rien")} plein={false} />;
const Signe = () => { const t = useT(), s = at(3, "sommeil"), a = at(3, "l'appétit"); const g = at(3, "signe"); return <V>{t < s - 0.12 && <Stick at={g - 0.12} s={0.72}><Battery level={0.6} /></Stick>}{t > s - 0.12 && t < a - 0.12 && <Stick at={s - 0.12} s={0.95}><Lune /></Stick>}<Stick at={a - 0.12} s={1}><Couverts /></Stick></V>; };
const Autre = () => { const t = useT(), c = at(4, "cause"), h = at(4, "thyroïde"), k = ease(t, 0.2, c, 250, 540); return (
  <V><At x={540} y={0}><Ink d="M-62 540 V640 q-150 24 -190 160 h504 q-40 -136 -190 -160 V540" width={9} fill={PAPER} /><At y={430} s={1.3}><Tete /></At></At>
    <Pop at={h - 0.15} x={540} y={612} s={0.62}><Ink d="M0 10 q-20 -10 -30 -46 q-40 -6 -44 44 q6 60 46 50 q22 -4 28 -26 q6 22 28 26 q40 10 46 -50 q-4 -50 -44 -44 q-10 36 -30 46 z" width={9} color={ACCENT} fill={ACCENT} /></Pop>
    <At x={k} y={612} s={0.75}><Ink d="M84 84 L190 190" width={24} /><Ink d="M-118 0 a118 118 0 1 0 236 0 a118 118 0 1 0 -236 0" width={13} /></At><S at={0.2} f="swish" v={0.12} /><S at={h - 0.1} f="ding2" v={0.28} /></V>); };
const Medecin = () => { const t = useT(), w = at(5, "semaines"), m = at(5, "parler"), k = ease(t, 0.1, w + 0.2); return (
  <V><Pop at={0} x={540} y={580}><Cases n={k * 14} c={118} /></Pop><Ink d="M40 1260 H1040" width={9} />{t > w + 0.2 && <g><Pop at={w + 0.25} x={270} y={0}><Pers x={0} y={840} s={0.88} brows={t > m ? "relaxed" : "worried"} mouth={t > m ? "smile" : "flat"} eyes="open" /></Pop><Pop at={w + 0.35} x={810} y={0}><Pers who="doc" x={0} y={840} s={0.88} flip mouth="smile" eyes="open" /></Pop><Pop at={w + 0.3} x={540} y={1090}><Table /></Pop></g>}
    {[0, 1, 2, 3, 4, 5].map((i) => <S key={i} at={0.15 + i * w / 6} f="tick" v={0.18} />)}<S at={w + 0.3} f="pop2" v={0.25} /></V>); };
const Fin = () => { const t = useT(), b = at(6, "abonne"), e = at(6, "s'explore"); return <V>{t < b - 0.12 && <Stick at={e - 0.3} s={0.8} y={380}><Loupe><At s={0.42}><Battery level={0.6} /></At></Loupe></Stick>}<Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>; };
export const FaceFatigue = () => <FaceShort VO={VO} slug="fatigue" musique="musique-face-fatigue.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Rando }, { cadre: "haut", C: Rien, z: [1.05, 1.1], suite: true }, { cadre: "plein", C: Signe, z: [1.1, 1.15] }, { cadre: "haut", C: Autre }, { cadre: "papier", C: Medecin }, { cadre: "plein", C: Fin, z: [1.08, 1.02] }]} />;
