// Short face caméra 6 : agir avant d'avoir envie (IMG_8050).
import React from "react";
import data from "../data/face-envie.vo.json";
import { Maison } from "../expl/commun";
import { Pers } from "../long/props";
import { HeartLevel } from "../short/viralkit";
import { VOData } from "../short/voshort";
import { FaceShort, faceSeconds, mots } from "./engine";
import { ACCENT, At, Cadran, Chaussure, Cloche, ease, Ink, PAPER, Parlent, Pop, S, Stick, useT, V } from "./kit";
const VO = data as VOData, at = mots(VO);
export const FACE_ENVIE_S = faceSeconds(VO);
const FL = ({ p = 1 }: { p?: number }) => <Ink d="M440 570 H620 M584 536 L620 570 L584 604" p={p} width={13} />;
const Hook = () => <V><Stick at={-1} s={1.05}><HeartLevel level={0.12} id="fe-a" /></Stick></V>;
const Avant = () => { const t = useT(), e = at(1, "envie"), g = at(1, "agit"); return <V><Pop at={e - 0.25} x={260} y={575} s={1.6}><HeartLevel level={ease(t, e - 0.1, e + 0.5)} id="fe-b" /></Pop><FL p={ease(t, g - 0.5, g - 0.15)} /><Pop at={g - 0.2} x={810} y={575} s={1.25}><Chaussure /></Pop><S at={e - 0.2} f="pop" v={0.25} /><S at={g - 0.2} f="pop2" v={0.27} /></V>; };
const Long = () => { const t = useT(), l = at(2, "longtemps"); return <V><At x={260} y={575} s={1.6}><HeartLevel level={0.08 + 0.03 * Math.sin(t * 5)} id="fe-c" /></At><g opacity={0.3}><FL /><At x={810} y={575} s={1.25}><Chaussure /></At></g><Pop at={l - 0.3} x={530} y={420} s={1.25}><Cadran t={t * 2} /></Pop>{[0, 0.35, 0.7, 1.05].map((k) => <S key={k} at={l - 0.2 + k} f="tick" v={0.25} />)}</V>; };
const Inverse = () => { const t = useT(), i = at(3, "inverse"), k = ease(t, i, i + 0.7), a = Math.PI * k; return <V><At x={535 - Math.cos(a) * 275} y={575 - Math.sin(a) * 130} s={1.6}><HeartLevel level={0.1} id="fe-d" /></At><At x={535 + Math.cos(a) * 275} y={575 + Math.sin(a) * 130} s={1.25}><Chaussure color={k > 0.9 ? "#F2C14E" : PAPER} /></At><g opacity={Math.abs(1 - 2 * k)}><FL /></g><S at={i} f="whoosh" v={0.28} /></V>; };
const Petite = () => { const t = useT(), p = at(4, "petite"), e = at(4, "l'envie"), j = Math.abs(Math.sin((t - p) * 8)) * 30 * (t > p && t < e ? 1 : 0); return <V><At x={260} y={575 - j} s={1.25}><Chaussure color="#F2C14E" /></At><FL p={ease(t, e - 0.4, e - 0.1)} /><At x={810} y={575} s={1.6 + 0.12 * ease(t, e, e + 0.4)}><HeartLevel level={0.1 + 0.9 * ease(t, e, e + 0.7)} id="fe-e" /></At><S at={p} f="toc" v={0.28} /><S at={e} f="remonte" v={0.25} /></V>; };
const Mini = () => { const v = at(5, "vraiment"); return <V><Stick at={v - 0.1} s={0.55} y={400}><Chaussure color="#F2C14E" /></Stick></V>; };
const Pate = () => { const t = useT(), c = at(6, "chaussures"), f = at(6, "tour"), k = ease(t, f - 0.2, f + 1.3), w = t > f - 0.2; return (
  <V><Ink d="M40 1240 H1040" width={9} />{[210, 540, 870].map((x, i) => <Pop key={x} at={f - 0.5 + i * 0.1} x={x} y={650} s={0.95}><Maison /></Pop>)}<Ink d="M40 746 H1040" p={ease(t, f - 0.6, f - 0.1)} width={7} /><Ink d={`M90 1240 H${90 + k * 850}`} width={16} color={ACCENT} />
    <Pers x={170 + k * 680} y={905} s={0.7} walk={w && k < 1 ? t * 15 : 0.5} mouth={t > c ? "smile" : "flat"} eyes="open" />{!w && <Pop at={c - 0.25} x={600} y={1130} s={1.35}><Chaussure color="#F2C14E" /></Pop>}<S at={c - 0.2} f="pop" v={0.28} />{[0, 0.3, 0.6, 0.9, 1.2].map((q) => <S key={q} at={f + q} f="toc" v={0.14} />)}</V>); };
const Etudes = () => { const t = useT(), d = at(7, "différence"), a = ease(t, d - 0.6, d); return <V><Pop at={0.2} x={230} y={600} s={1.3}><Chaussure color="#F2C14E" /></Pop><Pop at={0.45} x={850} y={590} s={1.05}><Parlent /></Pop><Ink d="M452 552 H588 M452 618 H588" p={a} width={26} color={ACCENT} /><S at={0.2} f="pop" v={0.25} /><S at={0.45} f="pop" v={0.25} /><S at={d - 0.3} f="ding" v={0.25} /></V>; };
const Pas = () => { const t = useT(), b = at(8, "abonne"), p = at(8, "premier"), k = ease(t, p - 0.1, p + 0.35); return <V>{t < b - 0.12 && <Stick at={p - 0.6} s={1} r={0}><g><Ink d="M-120 100 V50 H-20 V-20 H50 V-90 H120 V100 z" width={9} fill={PAPER} /><At x={-150 + k * 82} y={62 - k * 46 - Math.sin(k * Math.PI) * 40} s={0.4}><Chaussure color="#F2C14E" /></At></g></Stick>}<S at={p + 0.3} f="toc" v={0.25} /><Stick at={b - 0.12} f="ding2"><Cloche /></Stick></V>; };
export const FaceEnvie = () => <FaceShort VO={VO} slug="envie" musique="musique-face-envie.mp3" plans={[
  { cadre: "plein", C: Hook, z: [1.0, 1.06] }, { cadre: "haut", C: Avant }, { cadre: "haut", C: Long, z: [1.05, 1.1], suite: true }, { cadre: "haut", C: Inverse, suite: true }, { cadre: "haut", C: Petite, z: [1.05, 1.1], suite: true }, { cadre: "plein", C: Mini, z: [1.12, 1.17] }, { cadre: "papier", C: Pate }, { cadre: "haut", C: Etudes }, { cadre: "plein", C: Pas, z: [1.08, 1.02] }]} />;
