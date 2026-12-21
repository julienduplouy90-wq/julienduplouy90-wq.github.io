import React from "react";
import { ACCENT, GREY, INK, Ink, PAPER } from "../film2/kit2";
import { G } from "../film2/cast";
import V4 from "../data/longdep-acte4.vo.json";
import VF from "../data/longdep-fin.vo.json";
import { BatteryIcon, Chapter, chapterSeconds, CX, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "./engine";
import { Bulle, Carte3114, Chambre, Fil, Guitare, Horloge, NoteM, Page, Pers, Reveil, Tel, Visage } from "./props";

export const Mars = () => <><Sc z={[1, 1.06]}><Pop x={330} y={330} s={0.95}><Page month="mars" /></Pop><Ink d="M260 800 H1660" width={7} /><Pers x={CX} y={410} s={0.82} mouth="flat" brows="relaxed" /><Fade at={0.8}><Tx x={1360} y={420} text="un an après" size={110} color={ACCENT} /></Fade></Sc><S at={0} f="page" v={0.25} /></>;
const Bat = () => {
  const { t, at } = useShot();
  const a = at(0, "soixante-dix") - 0.3, b = at(0, "Certains") + 0.3, d = at(1) - 0.1;
  const v = t < b ? 70 : ease(t, b, b + 0.5, 70, 40) + ease(t, d - 0.4, d + 0.1, 0, 30);
  const look = t > d;
  return <><Sc z={[1, 1.06]}><Ink d="M200 820 H1720" width={7} /><Pers x={600} y={430} s={0.8} mouth={look ? "smile" : "flat"} brows={look ? "relaxed" : "none"} look={look ? [12, 0] : [-10, 0]} /><G x={1230} y={470} s={2.3}><BatteryIcon v={v} />{100 > v && <Ink d="M-88 -62 h176" width={3} color={GREY} />}</G>
    {t > 0.8 && t < a && <Fade at={0.8}><Tx x={1230} y={240} text="pas 100 %" size={90} color={ACCENT} /></Fade>}{look && <Fade at={d}><Ink d="M690 420 H930" width={6} color={ACCENT} /></Fade>}</Sc><S at={a} f="ding2" v={0.2} /><S at={b} f="drain" v={0.2} /><S at={d} f="ding3" v={0.2} /></>;
};
const Voyants = () => {
  const { t, at } = useShot();
  const T = [at(0, "réveil"), at(0, "messages"), at(0, "guitare")], on = at(1, "voyant"), p = at(1, "parle") - 0.4;
  return <><Sc z={[1, 1.04]}>{[0, 1, 2].map((i) => { const lit = i === 1 && t > on && t < p + 0.5; return <Pop key={i} at={0.1 + i * 0.22} x={460 + i * 500} y={470}><rect x={-200} y={-240} width={400} height={480} rx={40} fill={PAPER} stroke={INK} strokeWidth={9} /><circle cy={-180} r={24} fill={lit ? ACCENT : PAPER} stroke={INK} strokeWidth={7} />{lit && <circle cy={-180} r={54} fill={ACCENT} opacity={0.22} />}<g opacity={ease(t, T[i] - 0.2, T[i] + 0.15)}>{[<G key="a" y={30} s={0.9}><Reveil time="4:00" /></G>, <G key="b" y={40} s={0.42}><Tel msgs={[{ txt: "Ça va ?" }, { txt: "Allô ?" }]} cursor={false} /></G>, <G key="c" y={60} s={0.62} r={8}><Guitare dust={1} /></G>][i]}</g></Pop>; })}
    <Pop at={p} x={CX} y={170}><Bulle text="J'ai besoin d'en parler." size={74} /></Pop></Sc>{T.map((a) => <S key={a} at={a} f="pop" v={0.25} />)}<S at={on} f="ding1" v={0.3} /></>;
};
const Soeur = () => {
  const { t, at } = useShot();
  const a = at(0, "Je") - 0.1, e = at(0, "fatigué") + 0.7;
  if (t > e) return <Sc z={[1, 1.07]} cy={500}><G x={CX} y={500} s={2.7}><Visage mouth="smile" brows="worried" /></G><Ink d="M960 770 V1100" width={16} /></Sc>;
  return <><Sc z={[1, 1.06]}><Ink d="M620 580 Q960 640 1300 580" width={7} /><G x={480} y={500} s={1.6}><Visage who="soeur" mouth={t > a ? "wavy" : "flat"} brows="worried" look={[8, 0]} tear={ease(t, a + 1, a + 2)} /></G><G x={1440} y={500} s={1.6}><Visage mouth={t < a ? "o" : "flat"} brows="worried" look={[-8, 0]} /></G><Pop at={a} x={800} y={150}><Bulle text="Je croyais que t'étais juste fatigué." size={64} /></Pop></Sc><S at={a} f="pop" v={0.3} /></>;
};
export const Ouverts = () => {
  const { t, at } = useShot();
  const o = at(1, "Mais") - 0.1, u = ease(t, o, o + 1.1);
  return <><Sc z={[1, 1.09]} cy={520}><Chambre volets={u} sun={u} guitare={1}><Pop at={0.35} x={800} y={300}><Horloge h={15} r={92} /></Pop><Tx x={800} y={470} text="15:00" size={74} /><Pers x={1080} y={378} s={0.8} sit slump={0.3 * (1 - u)} brows="relaxed" mouth="flat" look={u > 0.3 ? [-10, 0] : [0, 0]} /></Chambre></Sc><S at={0.35} f="tick" v={0.3} /><S at={o} f="creak" v={0.25} /><S at={o + 0.7} f="chime" v={0.15} /></>;
};
export const Reponse = () => {
  const { t, at } = useShot();
  const m = at(0, "Ça") - 0.1, r = at(1), w = at(1, "Moyen") - 0.1;
  const vib = t < 0.9 ? Math.sin(t * 90) * 7 * (1 - t / 0.9) : 0;
  if (t > r && t < at(1, "Et") - 0.05) return <Sc z={[1, 1.04]} cy={500}><G x={CX} y={500} s={2.9}><Visage look={[8, -10]} mouth="flat" brows="relaxed" /></G><Ink d="M960 790 V1100" width={16} /></Sc>;
  const txt = "Moyen, aujourd'hui. Tu passes ?", n = Math.max(0, Math.floor((t - w) * 14));
  return <><Sc z={[1.02, 1.09]}><G x={CX + vib} y={470} s={0.84} r={-4}><Tel msgs={[{ txt: "Ça va ?", o: ease(t, m, m + 0.2) }]} draft={t > r ? "" : ""} cursor={t < w} /></G>
    {t > r && <Fade at={r + 0.5}><rect x={420} y={560} width={1080} height={170} rx={44} fill={PAPER} stroke={INK} strokeWidth={10} /><Tx x={480} y={672} text={txt.slice(0, n)} size={84} anchor="start" halo={false} /></Fade>}</Sc><S at={0} f="vibreur" v={0.35} /><S at={m} f="pop" /><S at={w} f="type" v={0.3} /><S at={w + 1} f="type" v={0.3} /></>;
};
export const Envoye = () => { const { t } = useShot(); return <><Sc z={[1, 1.05]}><G x={600} y={470} s={0.84}><Tel msgs={[{ txt: "Ça va ?" }, { txt: "Moyen,", me: true }, { txt: "aujourd'hui.", me: true }, { txt: "Tu passes ?", me: true }]} cursor={false} /></G><Pop at={0.2} x={690} y={645}><Tx x={0} y={0} text="envoyé" size={50} color={ACCENT} /></Pop><G x={1290} y={490 + ease(t, 0.8, 1.8) * 20} s={2}><Visage mouth="flat" brows="relaxed" eyes={t > 1 && t < 2 ? "closed" : "open"} /></G></Sc><S at={0.2} f="swish" v={0.3} /></>; };
export const Notes = () => {
  const { t, at } = useShot();
  const s = at(0, "souffle") - 0.1, j = at(0, "trois") - 0.1, sm = at(1, "sourit") - 0.15;
  if (t > sm) return <><Sc z={[1, 1.12]} cy={500}><G x={CX} y={500} s={2.9}><Visage mouth="smile" brows="relaxed" eyes={t > sm + 1.6 && t < sm + 2.4 ? "closed" : "open"} /></G><Ink d="M960 790 V1100" width={16} /></Sc></>;
  return <><Sc z={[1, 1.07]}><Ink d="M300 820 H1620 M780 690 h240 v130 M780 690 v130 M780 690 v-170" width={8} /><Pers x={900} y={330} s={1} sit mouth={t > s && t < s + 0.8 ? "o" : "flat"} brows="relaxed" /><G x={990} y={600} s={0.95} r={62}><Guitare dust={1 - ease(t, s, s + 0.7)} /></G>
    {t > s && t < s + 1.6 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={1180 + i * 40 + (t - s) * 190} cy={520 - i * 22 - (t - s) * 40} r={7} fill={GREY} opacity={1 - (t - s) / 1.6} />)}
    {[0, 1, 2].map((i) => { const u = t - j - i * 0.55; return u > 0 && <G key={i} x={1300 + i * 120} y={420 - Math.min(1, u) * 130 - (i % 2) * 40 + Math.sin(t * 1.4 + i) * 9} r={[-12, 10, -6][i]} s={1.15}><NoteM color={i === 1 ? ACCENT : INK} /></G>; })}</Sc><S at={s} f="puff" v={0.3} /><S at={j} f="guitare-notes" v={0.7} /></>;
};
const s4: Shot[] = [{ C: Mars }, { n: 2, C: Bat }, { n: 2, C: Voyants }, { C: Soeur }, { n: 2, C: Ouverts, i: "page" }, { n: 2, C: Reponse, i: "cut" }, { C: Envoye }, { n: 2, C: Notes, i: "ink" }];
export const LongActe4 = () => <Chapter slug="acte4" VO={V4} shots={s4} card={["Acte 4", "« Après »"]} music="musique-longdep-acte4.mp3" tail={1.9} battery={[[0, null, 70], [1, null, -1], [3, null, 70], [8, null, 55], [11, null, 60]]} keywords={["regarde", "parle", "ouverts", "Moyen", "courageuse", "sourit", "vrai"]} />;
export const ACTE4_S = chapterSeconds(V4, true, 1.9);

// ---------- Fin ----------
const F1 = () => <Sc z={[1, 1.08]}><Ink d="M960 740 V1100" width={16} /><G x={CX} y={480} s={2.5}><Visage mouth="smile" brows="relaxed" /></G></Sc>;
const F2 = () => { const { at } = useShot(); return <><Sc z={[1, 1.04]}><Pop at={at(0, "médecin") - 0.7} x={CX} y={470}><rect x={-640} y={-130} width={1280} height={260} rx={40} fill={PAPER} stroke={INK} strokeWidth={11} /><Tx x={0} y={45} text="Parles-en à un médecin" size={138} halo={false} /></Pop><Fade at={0.2} until={at(0, "médecin") - 0.8}><Tx x={CX} y={530} text="Info, pas un diagnostic." size={170} color={ACCENT} /></Fade><Fade at={at(0, "médecin") - 0.5}><Tx x={CX} y={720} text="Info, pas un diagnostic." size={84} color={ACCENT} /></Fade></Sc><S at={at(0, "médecin") - 0.7} f="pop" /></>; };
const F3 = () => <Sc z={[1, 1.03]}><Pop at={0.2} damping={20} x={CX} y={480} s={1.2}><Carte3114 /></Pop></Sc>;
const F4 = () => { const { t } = useShot(); return <><Sc z={[1, 1.05]}><Ink d="M200 820 H1720" width={7} /><Pers x={520} y={430} s={0.8} mouth="smile" look={[10, -4]} /><Pop at={0.2} x={1130} y={400}><Bulle text={" "} w={820} size={250} /></Pop>{Math.floor(t * 1.8) % 2 === 0 && <rect x={790} y={340} width={9} height={120} fill={ACCENT} />}</Sc><Fade at={1.4}><G><svg width={1920} height={1080}><Tx x={1130} y={690} text="la phrase qui t'a aidé" size={72} color={ACCENT} /></svg></G></Fade><S at={0.2} f="pop" v={0.3} /></>; };
// Écran de fin : textes en haut, deux emplacements libres pour les vidéos YouTube (derniers ~10 s).
const F5 = () => { const { t, at } = useShot(); const b = at(0, "demande") - 0.3; return <><Sc z={[1, 1.015]}><Pop at={at(0, "écris") - 0.3} x={560} y={210}><Bulle text="Ça va ?" size={96} /></Pop><Pop at={b} x={1290} y={210}><Bulle text="Et vraiment, ça va ?" size={96} color={ACCENT} tail={1} /></Pop>
  {t > b + 2.4 && <Fade at={b + 2.4}><rect x={190} y={390} width={720} height={405} rx={18} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="18 16" /><rect x={1010} y={390} width={720} height={405} rx={18} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="18 16" /><Tx x={CX} y={900} text="3114 · gratuit · 24h/24" size={58} /></Fade>}
  {t < b + 2.4 && <Fade until={b + 2}><G x={CX} y={610} s={1.5}><Visage mouth="smile" brows="relaxed" /></G></Fade>}</Sc><S at={at(0, "écris")} f="pop" v={0.3} /><S at={b} f="pop2" v={0.3} /></>; };
export const LongFin = () => <Chapter slug="fin" VO={VF} shots={[{ C: F1 }, { C: F2 }, { C: F3 }, { C: F4, i: "page" }, { C: F5 }]} music="musique-longdep-acte4.mp3" musicVolume={0.08} tail={9} keywords={["médecin", "confiance", "3114", "gratuit", "deux", "fois", "commentaire"]} />;
export const FIN_S = chapterSeconds(VF, false, 9);
