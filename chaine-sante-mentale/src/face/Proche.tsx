// Short face caméra 7 : « Ne dis plus : appelle-moi si tu as besoin » (IMG_8051).
import React from "react";
import data from "../data/face-proche.vo.json";
import { ACCENT, INK, Ink, PAPER, useT } from "../film2/kit2";
import { Balance, Poids } from "../expl/commun";
import { ease, Pop, S } from "../long/engine";
import { Pers, Porte } from "../long/props";
import { Heart, Plane } from "../short/viralkit";
import { VOData } from "../short/voshort";
import { Colle, FaceShort, faceSeconds, mots } from "./engine";

const VO = data as VOData, at = mots(VO);
export const FACE_PROCHE_S = faceSeconds(VO);
const V = ({ children }: { children: React.ReactNode }) => <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>{children}</svg>;
const Tel = () => <Ink d="M-62 -118 h124 q20 0 20 20 v196 q0 20 -20 20 h-124 q-20 0 -20 -20 v-196 q0 -20 20 -20 z M-20 -96 h40 M-26 92 h52" width={8} fill={PAPER} />;
const Ondes = ({ t }: { t: number }) => <g opacity={0.5 + 0.5 * Math.sin(t * 12)}><Ink d="M106 -50 q26 50 0 100 M138 -76 q42 76 0 152 M-106 -50 q-26 50 0 100 M-138 -76 q-42 76 0 152" width={8} color={ACCENT} /></g>;
const Casserole = () => <g><Ink d="M-96 -40 H96 V44 q0 30 -30 30 H-66 q-30 0 -30 -30 z M-96 -14 h-40 M96 -14 h40" width={9} fill={PAPER} /><Ink d="M-106 -42 q106 -66 212 0 z M-12 -78 h24" width={9} fill={PAPER} /></g>;
const Vapeur = ({ t }: { t: number }) => <g>{[-44, 0, 44].map((x, i) => <Ink key={x} d={`M${x} -110 q${14 * Math.sin(t * 4 + i)} -22 0 -44 q${-14 * Math.sin(t * 4 + i)} -22 0 -44`} width={7} color={ACCENT} />)}</g>;

const Hook = () => { const t = useT(), x = at(0, "plus"); return (
  <V><g transform={`translate(850 330) rotate(${Math.sin(t * 40) * (t < x ? 5 : 0) + 8})`}><Colle><Tel /><Ondes t={t} /><Ink d="M-120 120 L120 -120" p={ease(t, x, x + 0.22)} color={ACCENT} width={20} /></Colle></g><S at={0} f="vibreur" v={0.16} /><S at={x} f="stamp" v={0.3} /></V>); };
const Gentil = () => { const t = useT(), a = at(1, "gentil"); return (
  <V><Pop at={a} x={870} y={350} s={1.25 + 0.06 * Math.sin(t * 9)} r={8}><Colle><Heart /></Colle></Pop><S at={a} f="pop" v={0.3} /></V>); };
const Effort = () => { const t = useT(), a = at(2, "autre"), e = at(2, "l'effort"), k = ease(t, e, e + 0.3), q = ease(t, a, a + 0.35); return (
  <V><Ink d="M90 800 H990" width={8} />
    <Pers x={330} y={560} s={0.5} arms={q > 0.5 ? "hip" : "front"} mouth="smile" eyes="open" />
    <Pers x={750} y={560 + k * 6} s={0.5} slump={k} brows="worried" mouth={k > 0.5 ? "wavy" : "flat"} eyes="open" arms={k > 0.5 ? "up" : "front"} />
    <g transform={`translate(${410 + q * 345} ${690 - q * 185 - Math.sin(q * Math.PI) * 60 + k * 6}) scale(${0.7 + k * 0.4})`}><Poids color={ACCENT} /></g>
    <S at={a} f="whoosh" v={0.2} /><S at={e} f="thump" v={0.4} /></V>); };
const Cout = () => { const t = useT(), e = at(3, "l'effort"), c = at(3, "coûter"), k = ease(t, e, e + 0.35), m = ease(t, c, c + 0.35), p = ease(t, 0.1, 0.8); return (
  <V><g transform="translate(540 560) scale(0.74)"><Balance p={p} tilt={k * 10 + m * 6 + Math.sin(t * 5) * 1.2 * p} g={t > e ? <Poids s={0.7 + k * 0.4 + m * 0.35} color={ACCENT} /> : null} d={<g opacity={p * (1 - m * 0.55)}><g transform={`translate(0 -58) scale(${0.62 - m * 0.2})`}><Tel /></g></g>} /></g>
    <S at={0.1} f="scribble" v={0.2} /><S at={e} f="thump" v={0.38} /><S at={c} f="creak" v={0.25} /></V>); };
const Concret = () => { const t = useT(), a = at(4, "concret"); return (
  <V><Pop at={a - 0.1} x={860} y={370} s={0.95} r={-6 + Math.sin(t * 8) * 2}><Colle><Casserole /></Colle></Pop><S at={a - 0.1} f="pop2" v={0.3} /></V>); };
const Passe = () => { const t = useT(), m = at(5, "j'apporte"), o = ease(t, 0.2, 0.55), x = ease(t, 0.15, 0.75, 1240, 640), g = ease(t, m, m + 0.3); return (
  <V><Ink d="M-20 1290 H1100" width={9} />
    <g transform="translate(290 1290) scale(1.35)"><Porte open={o} w={280} h={560} /></g>
    {o > 0.4 && <Pers x={262} y={860} s={0.88} eyes="open" brows={g > 0.5 ? "relaxed" : "worried"} mouth={g > 0.5 ? "smile" : "flat"} look={[8, 0]} />}
    <Pers x={x + 120} y={860} s={0.88} flip walk={x > 642 ? t * 16 : 0.5} arms="front" mouth="smile" eyes="open" />
    <g transform={`translate(${x - 60 - g * 10} ${1050 - g * 14}) scale(${0.9 + g * 0.2})`}><Casserole />{t > m && <Vapeur t={t} />}</g>
    <S at={0.2} f="porte" v={0.3} /><S at={m} f="ding" v={0.25} /></V>); };
const Envoie = () => { const t = useT(), a = at(6, "envoie"), q = ease(t, a, a + 1.5), s = at(6, "abonne"), d = ease(t, s - 0.05, s + 0.15) * (1 - ease(t, s + 0.2, s + 0.4)); return (
  <V>{t > a && q < 1 && <g transform={`translate(${-160 + q * 1400} ${460 - q * 170 - Math.sin(q * Math.PI) * 40}) rotate(${-8 - q * 6})`}><Colle><Plane /></Colle></g>}
    {t > s - 0.1 && <Pop at={s - 0.1} x={860} y={380} s={1 - d * 0.14}><Colle><Ink d="M0 -96 q64 6 64 84 q0 56 30 84 h-188 q30 -28 30 -84 q0 -78 64 -84 z M-24 92 q24 30 48 0 M0 -96 v-18" width={9} color={INK} fill={ACCENT} /></Colle></Pop>}
    <S at={a} f="envoi" v={0.3} /><S at={s} f="ding2" v={0.25} /></V>); };

export const FaceProche = () => <FaceShort VO={VO} slug="proche" musique="musique-face-proche.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] },
  { cadre: "plein", C: Gentil, z: [1.14, 1.18] },
  { cadre: "haut", C: Effort, z: [1.0, 1.04] },
  { cadre: "haut", C: Cout, z: [1.06, 1.1], suite: true },
  { cadre: "plein", C: Concret, z: [1.12, 1.18] },
  { cadre: "papier", C: Passe },
  { cadre: "plein", C: Envoie, z: [1.04, 1.0] },
]} />;
