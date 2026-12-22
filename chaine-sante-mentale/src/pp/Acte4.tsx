// Acte 4 · « Le premier anniversaire » (le gâteau, le nuage blanc, le SMS à Sarah) et la fin « Si c'est toi, ou quelqu'un que tu aimes ».
import React from "react";
import { Sequence } from "remotion";
import { G } from "../film2/cast";
import VO from "../data/pp-acte4.vo.json";
import VOF from "../data/pp-fin.vo.json";
import { Chapter, chapterSeconds, CX, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Carte3114 } from "../long/props";
import { useT } from "../film2/kit2";
import { ACCENT, GRIS, Ink, INK, PAPER, Pers, PhraseH, SmsPhone, typing } from "./kit";
import { Bambin, CadreFin, Case, ChaiseHaute, IcoMedecin, IcoPmi, IcoSf, NuageB, PhotoSarah, ROSE } from "./kitB";
import { Gateau } from "./kit";

export const TAIL_FIN = 4.5;
const PH6 = "Tu dois être tellement heureuse…";
const MSG = ["Félicitations.", "Et toi, comment", "tu vas ?", "Pas le bébé. Toi.", "Tu as le droit de", "ne pas être sur", "un petit nuage."];
const REPLY = "Merci. Personne ne\nme l'avait demandé.";
const ROSE_F = "#d9839a";

// ---------- La fête ----------
const Fete = ({ cloud = 0.95, sun = 0.8, clara = {}, cream = 1, children }: { cloud?: number; sun?: number; clara?: Partial<React.ComponentProps<typeof Pers>>; cream?: number; children?: React.ReactNode }) => (
  <g>
    <Ink d="M100 800 H1820" width={7} />
    <Ink d="M1130 600 h420 v20 h-420 z M1160 620 V800 M1520 620 V800" width={8} fill="#EFE6D6" />
    <G x={1340} y={528} s={0.6}><Gateau /></G>
    <G x={960} y={560} s={0.8}><ChaiseHaute /></G>
    <G x={960} y={408} s={0.8}><Bambin cream={cream} arms={1} /></G>
    <Pers who="clara" x={640} y={464} s={0.7} arms="up" mouth="smile" brows="relaxed" look={[8, 4]} {...clara} />
    <Pers who="malik" x={1660} y={464} s={0.7} flip arms="hip" mouth="smile" brows="relaxed" look={[-8, 4]} />
    {cloud >= 0 && <G x={640} y={200} s={0.85}><NuageB clair={cloud} sun={sun} /></G>}
    {children}
  </g>
);
const B0 = () => {
  const { t, dur } = useShot();
  const k = ease(t, 0.45, dur - 0.1);
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Pop at={0.05} x={CX - k * 160} y={500} s={1 - k * 0.35}><Tx x={0} y={0} text="J+365" size={200} /></Pop>
        {k > 0 && <G x={CX + 280} y={560} s={k * 1.6}><Ink d="M-14 0 v-120 h28 v120 z" width={7} fill={ROSE} /><Ink d={`M0 -128 q-22 -34 0 -72 q22 38 0 72 z`} width={5} color="#E0A21B" fill="#F2C14E" /></G>}
      </Sc>
      <S at={0.45} f="bougie" v={0.5} />
    </>
  );
};
const B1 = () => {
  const { t, at } = useShot();
  const cr = at(0, "creme");
  if (t < cr - 0.1) return (
    <>
      <Sc z={[1.15, 1.2]} cx={1000} cy={500}><Fete cloud={-1} cream={0.4} /></Sc>
      <S at={0.2} f="laugh" v={0.3} />
    </>
  );
  return (
    <>
      <Sc z={[3.0, 3.15]} cx={960} cy={420}><Fete cloud={-1} cream={1} /></Sc>
      <S at={cr} f="puff" v={0.3} />
      <S at={cr + 0.4} f="laugh" v={0.35} />
    </>
  );
};
const B2 = () => {
  const { t, at } = useShot();
  const ma = at(0, "mais"), bl = at(0, "blanc"), so = at(0, "soleil");
  const sun = ease(t, so, so + 0.7);
  if (t < ma - 0.1) return <Sc z={[2.0, 2.0]} cx={660} cy={ease(t, 0.3, ma - 0.2, 460, 260)}><Fete cloud={0.75} sun={0} /></Sc>;
  if (t < bl - 0.1) return <Sc z={[2.3, 2.4]} cx={660} cy={220}><Fete cloud={0.75} sun={0} /></Sc>;
  if (t < so - 0.1) return <><Sc z={[2.1, 2.15]} cx={680} cy={230}><Fete cloud={ease(t, bl, bl + 0.3, 0.75, 1)} sun={0} /></Sc><S at={bl} f="pop" v={0.3} /></>;
  return (
    <>
      <Sc z={[1.35, 1.1]} cx={ease(t, so, so + 1.5, 700, CX)} cy={ease(t, so, so + 1.5, 330, 500)}><Fete cloud={1} sun={sun} /></Sc>
      <S at={so} f="sparkle" v={0.4} />
      <S at={so + 0.3} f="boite" v={0.3} />
    </>
  );
};
// Le message de Sarah, la phrase n°6 tapée puis effacée (miroir de l'accroche).
const Tel = ({ x = CX, y = 440, s = 0.74, msgs = [], draft, dots, photo = 0, shake = 0 }: { x?: number; y?: number; s?: number; msgs?: { txt: string; me?: boolean; o?: number }[]; draft?: string; dots?: boolean; photo?: number; shake?: number }) => {
  const t = useT();
  return (
    <G x={x + (shake ? Math.sin(t * 60) * shake : 0)} y={y} s={s}>
      <SmsPhone name="Sarah" time="16:40" msgs={msgs} draft={draft} dots={dots} />
      {photo > 0 && <G y={photo > 0.7 ? -40 : -130} s={photo}><PhotoSarah /></G>}
    </G>
  );
};
const short = (d: string) => (d.length > 24 ? "…" + d.slice(-23) : d);
const B3 = () => {
  const { t, at } = useShot();
  const sa = at(0, "sarah"), ac = at(0, "accoucher");
  if (t < sa - 0.1) return (
    <>
      <Sc z={[1.6, 1.7]} cy={560}>
        <Ink d="M300 700 H1620" width={8} />
        <G x={CX} y={640} s={1}><g transform={`translate(${t > 0.1 && t < 1.8 ? Math.sin(t * 70) * 6 : 0} 0) rotate(-90) scale(0.3)`}><SmsPhone lit={1} name="Sarah" time="16:40" /></g></G>
        {t > 0.1 && t < 1.8 && <Ink d="M1080 600 q14 40 0 80 M1110 590 q20 50 0 100 M840 600 q-14 40 0 80 M810 590 q-20 50 0 100" width={5} color={GRIS} />}
      </Sc>
      <S at={0.1} f="vibre" v={0.55} />
    </>
  );
  return (
    <>
      <Sc z={[1, 1.04]} cy={470}><Tel photo={1} /></Sc>
      <S at={sa} f="pop" v={0.3} />
      <S at={ac} f="sparkle" v={0.25} />
    </>
  );
};
const PhraseTapee = ({ d }: { d: string }) => {
  const a = d.slice(0, 12), b = d.slice(13);
  return (
    <>
      <G x={1330} y={380} s={0.72}><PhraseH k={6} text={a} /></G>
      {b && <G x={1330} y={560} s={0.72}><PhraseH k={6} text={b} /></G>}
    </>
  );
};
const B4 = () => {
  const { t, at } = useShot();
  const tu = at(0, "tu");
  const d = typing(t, PH6, tu, 15);
  return (
    <>
      <Sc z={[1.0, 1.05]} cy={470}>
        <Tel x={560} photo={0.55} draft={short(d)} />
        <PhraseTapee d={d} />
      </Sc>
      {new Array(10).fill(0).map((_, k) => <S key={k} at={tu + k * 0.21} f="touche" v={0.28} />)}
    </>
  );
};
const B5 = () => {
  const { t, at } = useShot();
  const ef = at(0, "efface");
  const d = typing(t, PH6, -9, 99, ef, 22);
  if (t < ef - 0.1) return <Sc z={[2.3, 2.4]} cx={600} cy={760}><Tel x={560} photo={0.55} draft={short(d)} /></Sc>;
  return (
    <>
      <Sc z={[1.05, 1.08]} cy={470}>
        <Tel x={560} photo={0.55} draft={short(d)} />
        <PhraseTapee d={d} />
      </Sc>
      {new Array(14).fill(0).map((_, k) => <S key={k} at={ef + k * 0.1} f="efface" v={0.28} />)}
    </>
  );
};
const B6 = () => {
  const { t, at } = useShot();
  const st = [at(0, "felicitations"), at(0, "toi"), at(0, "vas"), at(0, "pas"), at(0, "as"), at(0, "etre"), at(0, "petit")];
  const send = at(0, "nuage") + 0.55;
  const n = st.filter((a) => t >= a - 0.1).length;
  const sent = t >= send;
  const msgs = n > 0 ? [{ txt: MSG.slice(0, n).join("\n"), me: true, o: sent ? 1 : 0.55 }] : [];
  const z: [number, number] = n < 4 ? [1.55, 1.6] : [1.45, 1.5];
  return (
    <>
      <Sc z={z} cx={CX} cy={n < 4 ? 330 : 400}><Tel msgs={msgs} draft={sent ? "" : " "} /></Sc>
      {st.map((a, i) => <S key={i} at={a - 0.1} f="touche" v={0.25} />)}
      {st.map((a, i) => <S key={`b${i}`} at={a + 0.12} f="touche" v={0.2} />)}
      <S at={send} f="envoi" v={0.5} />
    </>
  );
};
const MINE = { txt: MSG.join("\n"), me: true };
const B7 = () => {
  const { t, at } = useShot();
  const pu = at(0, "puis");
  if (t < pu - 0.1) return (
    <>
      <Sc z={[2.2, 2.3]} cx={860} cy={590}><Tel msgs={[MINE]} dots draft="" /></Sc>
      <S at={0.2} f="heartbeat" v={0.25} /><S at={1.1} f="heartbeat" v={0.25} />
    </>
  );
  return (
    <>
      <Sc z={[1.8, 1.9]} cx={CX} cy={420}>
        <Ink d="M100 800 H1820" width={7} />
        <Pers who="clara" x={CX} y={330} s={0.8} arms="phone" eyes="wide" mouth="flat" brows="worried" look={[0, 12]} />
      </Sc>
      <S at={pu + 0.3} f="heartbeat" v={0.3} />
    </>
  );
};
const B8 = () => {
  const { t, at } = useShot();
  const me = at(0, "merci"), pe = at(0, "demande");
  if (t < pe - 0.1) return (
    <>
      <Sc z={[1.25, 1.3]} cy={560}><Tel msgs={t > me - 0.25 ? [MINE, { txt: REPLY }] : [MINE]} dots={t < me - 0.25} draft="" /></Sc>
      <S at={me - 0.25} f="ding" v={0.4} />
    </>
  );
  return (
    <>
      <Sc z={[1.9, 2.0]} cx={CX} cy={420}>
        <Ink d="M100 800 H1820" width={7} />
        <Pers who="clara" x={CX} y={330} s={0.8} arms="face" eyes="wide" mouth="o" brows="worried" tear={0.4} />
      </Sc>
      <S at={pe} f="tissu" v={0.3} />
    </>
  );
};
const B9 = () => {
  const { t, at } = useShot();
  const au = at(0, "aussi"), pa = at(0, "passee"), ri = at(0, "rien");
  if (t < ri - 0.1) {
    const cloud = t < au - 0.1 ? -1 : ease(t, pa, pa + 0.9, 0, 1);
    return (
      <>
        <Sc z={t < au - 0.1 ? [1.25, 1.3] : [1.0, 1.04]} cy={t < au - 0.1 ? 470 : 440}><G x={CX} y={520} s={1.1}><PhotoSarah cloud={cloud} /></G></Sc>
        <S at={au} f="pop" v={0.3} />
        <S at={pa + 0.4} f="sparkle" v={0.35} />
      </>
    );
  }
  return (
    <>
      <Sc z={[1.0, 1.05]} cy={470}>
        <Ink d="M960 120 V780" width={6} color={GRIS} />
        <Ink d="M120 800 H880 M1040 800 H1800" width={7} />
        <Pers who="clara" x={500} y={330} s={0.8} arms="phone" mouth="smile" brows="relaxed" look={[6, 8]} />
        <G x={500} y={170} s={0.75}><NuageB clair={1} sun={0.8} /></G>
        <Pers who="sarah" x={1420} y={330} s={0.8} flip arms="cradle" baby="dort" mouth="smile" brows="relaxed" look={[-6, 8]} />
        <G x={1420} y={170} s={0.75}><NuageB clair={1} sun={0.8} /></G>
      </Sc>
      <S at={ri} f="chime" v={0.3} />
    </>
  );
};
const shots4: Shot[] = [
  { C: B0 }, { C: B1, i: "ink" }, { C: B2, i: "cut" }, { C: B3, i: "cut" }, { C: B4, i: "cut" }, { C: B5, i: "cut" }, { C: B6, i: "cut" }, { C: B7, i: "cut" }, { C: B8, i: "cut" }, { C: B9, i: "fade" },
];
export const PpActe4 = () => (
  <Chapter prefix="pp" slug="acte4" VO={VO} shots={shots4} card={["Acte 4", "Le premier anniversaire"]} music="musique-pp-acte4.mp3" musicVolume={0.09}
    keywords={["gâteau", "blanc", "soleil", "efface", "toi", "merci", "aussi"]} />
);
export const PPACTE4_S = chapterSeconds(VO, true);

// ---------- Fin ----------
const ENDS = 15.3; // les 20 dernières secondes (et un peu plus) : deux cadres libres pour l'écran de fin YouTube
const F0 = () => {
  const { t, at } = useShot();
  const mv = at(0, "mauvaise"), pe = at(0, "pere");
  return (
    <>
      <Sc z={[1, 1.06]} cy={480}>
        <Ink d="M100 800 H1820" width={7} />
        <Pers who="clara" x={620} y={330} s={0.8} arms="cradle" baby="sourit" mouth="smile" brows="relaxed" />
        <G x={620} y={170} s={0.7}><NuageB clair={1} sun={0.7} /></G>
        <Pop at={mv} x={1260} y={430} r={-3}><Tx x={0} y={0} text="mauvaise mère" size={110} color={GRIS} /></Pop>
        <Pop at={pe} x={1260} y={570} r={-3}><Tx x={0} y={0} text="mauvais père" size={90} color={GRIS} /></Pop>
        <Ink d="M960 410 L1560 450" p={ease(t, pe + 0.5, pe + 0.8)} color={ACCENT} width={14} />
        <Ink d="M1010 560 L1510 590" p={ease(t, pe + 0.8, pe + 1.1)} color={ACCENT} width={14} />
      </Sc>
      <S at={mv} f="pop2" v={0.3} />
      <S at={pe + 0.5} f="stamp" v={0.35} />
    </>
  );
};
const F1 = () => {
  const { t, at } = useShot();
  const sf = at(0, "sage-femme"), md = at(0, "medecin"), pm = at(0, "pmi");
  const box = (x: number, a: number, label: string, ico: React.ReactNode) => (
    <G x={x} y={450} s={1 + 0.12 * Math.max(0, 1 - Math.abs(t - a - 0.15) * 4)}><Case label={label} on={ease(t, a, a + 0.2)}>{ico}</Case></G>
  );
  return (
    <>
      <Sc z={[1, 1.05]} cy={500}>
        <Fade at={0.1}>{box(480, sf, "sage-femme", <IcoSf />)}{box(CX, md, "médecin", <IcoMedecin />)}{box(1440, pm, "PMI", <IcoPmi />)}</Fade>
      </Sc>
      {[sf, md, pm].map((a) => <S key={a} at={a} f="pop" v={0.3} />)}
    </>
  );
};
const F2 = () => {
  const { at } = useShot();
  const n = at(0, "trente-et-un");
  return (
    <>
      <Sc z={[1, 1.04]} cy={480}><Pop at={0.3} x={CX} y={420} s={0.66}><Carte3114 /></Pop></Sc>
      <S at={0.3} f="pop" v={0.3} /><S at={n} f="ding" v={0.35} />
    </>
  );
};
const F3 = () => {
  const { t, at } = useShot();
  const nu = at(0, "nuits"), de = at(0, "demande-lui"), co = at(0, "comment");
  if (t < co - 0.15) return (
    <>
      <Sc z={[1, 1.05]} cy={480}>
        <Pers who="sarah" x={CX} y={360} s={0.68} arms="cradle" baby="dort" mouth="flat" brows="worried" />
        <Pop at={nu - 0.3} x={CX} y={200} s={0.85}><Bulle text="Il fait ses nuits ?" size={60} tail={0} color={GRIS} /></Pop>
        <Ink d="M790 210 L1130 180" p={ease(t, de, de + 0.3)} color={ACCENT} width={12} />
      </Sc>
      <S at={nu - 0.3} f="pop" v={0.25} />
      <S at={de} f="scribble" v={0.3} />
    </>
  );
  return (
    <>
      <Sc z={[1, 1.06]} cy={470}>
        <Fade at={co - 0.15}><Tx x={CX} y={400} text="Et toi," size={110} color={ROSE_F} /></Fade>
        <Pop at={co + 0.2} x={CX} y={540} r={-2}><Tx x={0} y={0} text="comment tu vas ?" size={86} color={ROSE_F} /></Pop>
        <Ink d="M700 580 q260 -18 520 4" p={ease(t, co + 1.2, co + 1.6)} color={ROSE_F} width={9} />
      </Sc>
      <S at={co + 0.2} f="scribble" v={0.3} />
    </>
  );
};
const F4 = () => {
  const { t, at } = useShot();
  const en = at(0, "envoie-lui");
  const s = ease(t, en, en + 2.2, 0.42, 0.52);
  return (
    <>
      <Sc z={[1, 1.04]} cy={470}>
        <G x={CX} y={400} s={s} r={ease(t, en, en + 2.2, -6, 0)}><SmsPhone name="Sarah" time="16:41" msgs={[{ txt: "Et toi, comment\ntu vas ?", me: true }, { txt: REPLY }]} draft="" /></G>
        <Pop at={en + 0.4} x={CX + 230} y={210} s={0.9}><Ink d="M-40 30 q0 -60 60 -60 v-26 l50 46 l-50 46 v-26 q-40 0 -60 20 z" width={8} fill={PAPER} /></Pop>
      </Sc>
      <S at={en} f="whoosh" v={0.3} />
      <S at={en + 0.4} f="envoi" v={0.4} />
    </>
  );
};
const shotsF: Shot[] = [F0, F1, F2, F3, F4].map((C) => ({ C, i: "fade" as const }));
const EcranFin = () => (
  <Sequence from={Math.round(ENDS * 30)} name="Écran de fin">
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <Fade at={0} d={0.6}>
        <G x={370} y={380}><CadreFin label="vidéo de Tom" /></G>
        <G x={1550} y={380}><CadreFin label="vidéo de Plume" /></G>
        <rect x={420} y={752} width={1080} height={76} rx={24} fill={INK} />
        <text x={CX} y={803} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={36} fill={PAPER}>Info, pas un diagnostic · 3114, gratuit, 24h/24</text>
      </Fade>
    </svg>
  </Sequence>
);
export const PpFin = () => (
  <Chapter prefix="pp" slug="fin" VO={VOF} shots={shotsF} music="musique-pp-acte4.mp3" musicVolume={0.09} tail={TAIL_FIN}
    keywords={["mauvaise", "parler", "trente-et-un", "quatorze", "vraiment", "question"]} overlay={<EcranFin />} />
);
export const PPFIN_S = chapterSeconds(VOF, false, TAIL_FIN);
