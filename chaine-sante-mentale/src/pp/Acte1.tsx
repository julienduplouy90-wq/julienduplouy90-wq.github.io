// Acte 1 · « Le petit nuage » : la naissance, le baby blues, la maison, le carnet, la marge, les nuits, les pensées, le nuage gris.
import React from "react";
import { interpolate } from "remotion";
import { Cam, Flash } from "../film2/kit2";
import { G } from "../film2/cast";
import VO from "../data/pp-acte1.vo.json";
import { CARD, Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Shot, Tx, useShot } from "../long/engine";
import { ACCENT, Bebe, BLEU_CLAIR, Calendrier, Carnet, CARNET_L, CARNET_M, Couffin, FaceP, Fleurs, GREY, GRIS, Ink, INK, Pastille, PAPER, Pers, PetitNuage, PhraseH, Reveil, Stylo, Tele, Ballon } from "./kit";
import { Babyphone, BLEU, BoitePeurs, Canape, ClaraCouchee, ClaraLit, Compteur, CourbeHormones, Maternite, MereC, Mouches, NuageTache, Porte, PostPhoto, Salon, SOL, Sonnette } from "./kitA";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NUIT = "#1d2238";
/** Caméra d'un temps fort à l'intérieur d'un plan : zoom z[0] → z[1] entre a et b. */
const Cm = ({ a, b, z = [1, 1.05], cx = CX, cy = 540, shake = 0, children }: { a: number; b: number; z?: [number, number]; cx?: number | [number, number]; cy?: number | [number, number]; shake?: number; children: React.ReactNode }) => {
  const { t } = useShot();
  const k = interpolate(t, [a, b], [0, 1], clamp);
  const v = (q: number | [number, number]) => (typeof q === "number" ? q : q[0] + (q[1] - q[0]) * ease(k, 0, 1));
  return <Cam z={z[0] + (z[1] - z[0]) * k} cx={v(cx)} cy={v(cy)} shake={shake}>{children}</Cam>;
};
/** Indice du temps fort en cours. */
const beat = (t: number, cuts: number[]) => cuts.reduce((n, c, i) => (t >= c ? i : n), 0);
const Fond = ({ c = NUIT }: { c?: string }) => <rect x={-3000} y={-3000} width={8000} height={8000} fill={c} />;
const Ecran = ({ children }: { children: React.ReactNode }) => <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// 1. « Sept semaines plus tôt » : le compteur rembobine J+49 → J+0, puis la maternité, le petit nuage rose (pouf).
const A1 = () => {
  const { t, at, dur } = useShot();
  const noe = at(0, "noe");
  if (t < noe - 0.08) {
    const n = Math.max(0, Math.round(interpolate(t, [0.25, noe - 0.25], [49, 0], { ...clamp, easing: (x) => 1 - (1 - x) * (1 - x) })));
    return (
      <>
        <Cm a={0} b={noe} z={[1, 1.12]}>
          <Ink d="M700 260 h520 v360 h-520 z M760 230 v60 M1160 230 v60" width={9} fill="#FFFDF7" />
          <Ink d="M700 330 h520" width={7} />
          <Tx x={CX} y={545} text={`J+${n}`} size={190} color={n === 0 ? ACCENT : INK} halo={false} />
          {[0, 1, 2].map((i) => <G key={i} x={1250 + i * 60} y={330 - i * 30} r={10 + i * 14} o={0.25 + i * 0.12}><Ink d="M-60 -40 h120 v80 h-120 z" width={4} color={GREY} /></G>)}
          <Pop at={0.15} x={CX} y={760} r={-2}><Tx x={0} y={0} text="7 semaines plus tôt" size={84} /></Pop>
        </Cm>
        <S at={0.1} f="swish" v={0.35} />
        {[0.4, 0.6, 0.8, 1.0, 1.2, 1.4].map((a) => a < noe - 0.2 && <S key={a} at={a} f="tick" v={0.2} />)}
      </>
    );
  }
  return (
    <>
      <Cm a={noe} b={dur} z={[1.12, 1.2]} cx={880} cy={550}>
        <Maternite><ClaraLit arms="cradle" baby="dort" mouth="smile" eyes="closed" brows="relaxed" tear={0.6} /></Maternite>
        <Pop at={noe + 0.35} x={860} y={205} s={0.8} damping={9}><PetitNuage /></Pop>
      </Cm>
      <S at={noe - 0.05} f="whoosh" v={0.25} />
      <S at={noe + 0.35} f="puff" v={0.4} />
      <S at={noe + 0.4} f="boite" v={0.3} />
    </>
  );
};
// 2. Tout le monde défile : la mère, les fleurs, le ballon du collègue, la photo de la voisine, puis « la même phrase ».
const A2 = () => {
  const { t, at, dur } = useShot();
  const fl = at(0, "fleurs"), ba = at(0, "ballons"), ph = at(0, "photos"), et = at(0, "et"), ch = at(0, "chaque");
  const i = beat(t, [0, fl, ba, ph, et]);
  const nuage = <G x={860} y={170} s={0.8}><PetitNuage /></G>;
  if (i === 0) return (
    <>
      <Cm a={0} b={fl} z={[1, 1.04]}>
        <Maternite><ClaraLit arms="cradle" baby="calme" mouth="smile" look={[-8, 0]} />
          <Pers who="mere" x={interpolate(t, [0, 1.2], [200, 470], clamp)} y={SOL - 480 * 0.78} s={0.78} walk={t < 1.2 ? t * 9 : 0} arms="up" mouth="smile" brows="relaxed" />
        </Maternite>{nuage}
      </Cm>
      <S at={0.05} f="porte" v={0.3} />
    </>
  );
  if (i === 1) return (
    <>
      <Cm a={fl} b={ba} z={[2.1, 2.2]} cx={1450} cy={560}>
        <Maternite><ClaraLit arms="cradle" baby="calme" mouth="smile" /></Maternite>
        <Pop at={fl} x={1610} y={530} s={1}><Fleurs /></Pop>
      </Cm>
      <S at={fl} f="pop2" v={0.3} />
    </>
  );
  if (i === 2) return (
    <>
      <Cm a={ba} b={ph} z={[1.25, 1.3]} cx={1100} cy={520}>
        <Maternite><G x={1610} y={530}><Fleurs /></G><ClaraLit arms="cradle" baby="calme" mouth="smile" look={[8, 0]} />
          <Pers who="collegue" x={1400} y={SOL - 480 * 0.78} s={0.78} flip arms="reach" mouth="smile" brows="relaxed" />
          <Pop at={ba} x={1290} y={300} s={1}><Ballon /></Pop>
        </Maternite>
      </Cm>
      <S at={ba} f="pop" v={0.3} />
    </>
  );
  if (i === 3) return (
    <>
      <Cm a={ph} b={et} z={[1.3, 1.35]} cx={900} cy={520}>
        <Maternite><G x={1290} y={300}><Ballon /></G><ClaraLit arms="cradle" baby="calme" mouth="smile" look={[-8, 0]} />
          <Pers who="voisine" x={460} y={SOL - 480 * 0.78} s={0.78} arms="phone" mouth="smile" brows="relaxed"><G x={70} y={196}><rect x={-30} y={-50} width={60} height={100} rx={10} fill={INK} /></G></Pers>
        </Maternite>
      </Cm>
      <Ecran><Flash t={t} at={ph + 0.15} strength={0.7} /></Ecran>
      <S at={ph + 0.15} f="click" v={0.5} />
    </>
  );
  // « Et la même phrase, à chaque fois » : trois visiteurs, trois bulles identiques.
  const bul = [at(0, "meme"), at(0, "phrase"), ch];
  return (
    <>
      <Cm a={et} b={dur} z={[1.02, 1.08]}>
        <G x={CX} y={380} s={0.9}><FaceP who="clara" mouth="smile" brows="relaxed" look={[0, 4]} /></G>
        {(["mere", "collegue", "voisine"] as const).map((w, k) => (
          <G key={w} x={[420, 960, 1500][k]} y={k === 1 ? 700 : 560} s={0.62}>
            <FaceP who={w} mouth="smile" brows="relaxed" />
            <Pop at={bul[k]} x={k === 0 ? 170 : k === 2 ? -170 : 230} y={k === 1 ? -40 : -190}>
              <Ink d="M-90 -50 h180 q30 0 30 30 v50 q0 30 -30 30 h-120 l-40 34 l6 -34 q-26 0 -26 -30 v-50 q0 -30 30 -30 z" width={8} fill={PAPER} />
              <Tx x={0} y={22} text="…" size={70} halo={false} />
            </Pop>
          </G>
        ))}
      </Cm>
      {bul.map((b, k) => <S key={k} at={b} f="pop2" v={0.3} />)}
    </>
  );
};
// 3. Phrase n°1 (la mère) : « Tu dois être tellement heureuse ! » écrite en script rose.
const A3 = () => {
  const { t, at, dur } = useShot();
  const a = at(0), b = at(0, "heureuse") + 0.35;
  return (
    <>
      <Cm a={0} b={dur} z={[1, 1.06]} cx={CX} cy={520}>
        <Pers who="mere" x={420} y={430} s={0.95} arms="give" mouth="smile" brows="relaxed" look={[10, 0]} />
        <Pers who="clara" x={1500} y={470} s={0.8} arms="cradle" baby="dort" mouth="smile" look={[-10, 0]} />
        <G x={1560} y={300} s={0.5}><PetitNuage /></G>
        <G x={860} y={250}><PhraseH k={1} p={interpolate(t, [a, b], [0, 1], clamp)} /></G>
      </Cm>
      <S at={a} f="scribble" v={0.3} />
    </>
  );
};
// 4. « Et elle l'est. Vraiment. » Gros plan : Clara sourit, le nuage rose gonfle.
const A4 = () => {
  const { t, at, dur } = useShot();
  const v = at(0, "vraiment");
  return (
    <>
      <Cm a={0} b={dur} z={[1.75, 1.9]} cx={850} cy={330}>
        <Maternite><ClaraLit arms="cradle" baby="dort" mouth="smile" eyes={t > v ? "closed" : "open"} brows="relaxed" look={[4, 8]} /></Maternite>
        <G x={860} y={175} s={0.8 * (1 + 0.18 * ease(t, v - 0.1, v + 0.5))}><PetitNuage /></G>
      </Cm>
      <S at={v} f="sparkle" v={0.3} />
    </>
  );
};
// 5. J+3 : elle pleure sans raison… devant une pub pour des couches.
const A5 = () => {
  const { t, at, dur } = useShot();
  const dv = at(0, "devant");
  const tv = <G x={1420} y={330} s={0.62}><Tele><g transform="translate(-60 10)"><Bebe mood="sourit" /></g><Ink d="M90 -40 h90 v110 h-90 z" width={6} fill="#dfe8ee" /><Tx x={135} y={30} text="★" size={44} halo={false} /></Tele></G>;
  if (t < dv - 0.05) return (
    <>
      <Cm a={0} b={dv} z={[1.15, 1.22]} cx={1000} cy={530}>
        <Maternite>{tv}<ClaraLit arms="hand" mouth="cry" brows="worried" tear={1} look={[10, -4]} /><G x={995} y={510} r={-10}><Ink d="M-26 -30 l40 -6 l10 50 l-40 10 z" width={5} fill="#FFFFFF" /></G></Maternite>
        <G x={860} y={175} s={0.8}><PetitNuage /></G>
      </Cm>
      <S at={0.2} f="tissu" v={0.35} />
    </>
  );
  return (
    <>
      <Cm a={dv} b={dur} z={[2.15, 2.3]} cx={1400} cy={340}>
        <Maternite>{tv}</Maternite>
      </Cm>
      <S at={dv} f="laugh" v={0.15} />
    </>
  );
};
// 6. La sage-femme : « baby blues », plus d'une sur deux, la courbe des hormones qui plonge, « quelques jours ».
const A6 = () => {
  const { t, at, dur } = useShot();
  const bb = at(0, "baby"), pl = at(0, "plus"), mo = at(0, "moitie"), k1 = at(1), ch = at(1, "chutent"), du = at(1, "dure");
  const i = beat(t, [0, pl, k1]);
  if (i === 0) return (
    <>
      <Cm a={0} b={pl} z={[1.1, 1.16]} cx={1000} cy={530}>
        <Maternite><ClaraLit arms="hand" mouth="flat" brows="worried" look={[10, 0]} tear={interpolate(t, [0, 1], [0.6, 0], clamp)} />
          <Pers who="anne" x={1360} y={SOL - 480 * 0.8} s={0.8} flip arms="hand" mouth="smile" brows="relaxed" />
        </Maternite>
        <G x={860} y={175} s={0.8}><PetitNuage /></G>
        <Pop at={bb} x={1150} y={250} r={-3}><Pastille text="baby blues" color={BLEU} size={64} /></Pop>
      </Cm>
      <S at={bb} f="pop2" v={0.35} />
    </>
  );
  if (i === 1) return (
    <>
      <Cm a={pl} b={k1} z={[1.04, 1.0]}>
        {new Array(10).fill(0).map((_, k) => (
          <Fade key={k} at={pl + k * 0.05}><G x={250 + k * 150} y={680} s={0.85}><MereC color={k < 6 && t > mo ? BLEU : INK} fill={k < 6 && t > mo ? BLEU_CLAIR : "none"} /></G></Fade>
        ))}
        <Pop at={mo} x={CX} y={260} r={-2}><Tx x={0} y={0} text="plus d'1 maman sur 2" size={96} color={BLEU} /></Pop>
      </Cm>
      <S at={mo} f="ding" v={0.35} />
    </>
  );
  return (
    <>
      <Cm a={k1} b={dur} z={[1.0, 1.08]} cx={CX} cy={520}>
        <G x={CX} y={540} s={0.95}><CourbeHormones p={ease(t, ch - 0.15, ch + 0.6)} /></G>
        <Pop at={du} x={1330} y={380} r={-2}><Pastille text="baby blues · quelques jours" color={BLEU} size={50} /></Pop>
        {t > du && <Ink d="M1000 770 q130 26 260 0" p={ease(t, du, du + 0.3)} width={8} color={BLEU} />}
      </Cm>
      <S at={ch - 0.1} f="whip" v={0.35} />
      <S at={ch + 0.05} f="deflate" v={0.3} />
      <S at={du} f="pop2" v={0.3} />
    </>
  );
};
// 7. Retour à la maison avec le couffin ; ça va mieux… « ou presque » : une tache grise sur le nuage.
const A7 = () => {
  const { t, at, dur } = useShot();
  const mi = at(0, "mieux"), pr = at(0, "ou");
  const walk = interpolate(t, [0, mi], [0, 1], clamp);
  const x = 420 + walk * 520;
  if (t < pr - 0.05) return (
    <>
      <Cm a={0} b={pr} z={[1.05, 1.12]} cx={900} cy={540}>
        <Salon door={interpolate(t, [0, 0.6], [1, 0.2], clamp)}>
          <Pers who="clara" x={x} y={SOL - 480 * 0.78} s={0.78} walk={walk < 1 ? t * 8 : 0} arms="hand" mouth={t > mi ? "smile" : "flat"} brows="relaxed" look={[8, 0]}>
            <G x={175} y={290} s={0.42}><Couffin><Bebe mood="dort" /></Couffin></G>
          </Pers>
          <G x={x + 20} y={150} s={0.7}><PetitNuage /></G>
        </Salon>
      </Cm>
      <S at={0.05} f="porte" v={0.3} />
      <S at={mi} f="chime" v={0.2} />
    </>
  );
  return (
    <>
      <Cm a={pr} b={dur} z={[2.4, 2.7]} cx={x + 40} cy={190}>
        <Salon door={0.2}>
          <Pers who="clara" x={x} y={SOL - 480 * 0.78} s={0.78} arms="hand" mouth="flat" brows="worried" look={[0, -8]} />
          <G x={x + 20} y={150} s={0.7}><NuageTache tache={ease(t, pr + 0.1, pr + 0.6)} /></G>
        </Salon>
      </Cm>
      <S at={pr + 0.1} f="drone" v={0.15} />
    </>
  );
};
// 8. La nuit : le réveil défile 23:00, 1:00, 3:00, 5:00 ; le babyphone grésille à chaque fois.
const A8 = () => {
  const { t, at, dur } = useShot();
  const nu = at(0, "nuit"), no = at(0, "noe");
  const hs = ["23:00", "1:00", "3:00", "5:00"];
  const ts = hs.map((_, k) => no + k * ((dur - no - 0.2) / 4));
  if (t < no - 0.05) return (
    <>
      <Cm a={0} b={no} z={[1.08, 1.14]} cx={CX} cy={520}>
        <ClaraCouchee eyes="closed" brows="none" />
        <G x={1560} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G>
        <G x={1560} y={360} s={0.7}><Babyphone /></G>
        <Dim o={interpolate(t, [0, nu], [0.2, 0.72], clamp)} x={1000} y={600} r={460} color={NUIT} />
      </Cm>
      <S at={0} f="nuit" v={0.4} />
    </>
  );
  const k = beat(t, ts);
  return (
    <>
      <Cm a={no} b={dur} z={[1.7, 1.85]} cx={CX + 120} cy={500}>
        <Fond />
        <G x={CX} y={500}><Reveil time={hs[k]} /></G>
        <G x={1380} y={520} s={1.1}><Babyphone on={Math.max(0, 1 - (t - ts[k]) * 2)} /></G>
      </Cm>
      {ts.map((a, n) => <React.Fragment key={n}><S at={a} f="click" v={0.35} /><S at={a + 0.05} f="babyphone" v={0.3} /></React.Fragment>)}
    </>
  );
};
// 9. Le carnet : « L'heure. Le côté. La durée. » écrits au fil des mots, la caméra suit la ligne.
const A9 = () => {
  const { t, at, dur } = useShot();
  const ca = at(0, "carnet"), h = at(0, "l'heure"), c = at(0, "cote"), d = at(0, "duree");
  if (t < ca - 0.05) return (
    <>
      <Cm a={0} b={ca} z={[1.15, 1.22]} cx={820} cy={530}>
        <Salon night>
          <Pers who="clara" x={760} y={690 - 330 * 0.78} s={0.78} sit arms="cradle" baby="calme" mouth="flat" brows="worried" messy={0.4} look={[6, 8]} />
          <G x={1010} y={640} r={-8} s={0.28}><Carnet lines={CARNET_L.slice(0, 3)} /></G>
        </Salon>
        <Dim o={0.62} x={800} y={500} r={420} color={NUIT} />
      </Cm>
      <S at={0} f="nuit" v={0.3} />
    </>
  );
  const parts = ["1h10", " · G", " · 15 min"];
  const txt = (t > h ? parts[0] : "") + (t > c ? parts[1] : "") + (t > d ? parts[2] : "");
  const px = t > d ? 1080 : t > c ? 960 : 860;
  return (
    <>
      <Cm a={ca} b={dur} z={[2.0, 2.25]} cx={[880, px]} cy={[380, 360]}>
        <G x={CX} y={540}><Carnet lines={[txt]} /></G>
        <G x={770 + txt.length * 17 + 96} y={300} r={160}><Stylo /></G>
      </Cm>
      <S at={ca} f="page" v={0.3} />
      {[h, c, d].map((a, k) => <S key={k} at={a} f="scribble" v={0.3} />)}
    </>
  );
};
// 10. J+15 : Malik repart travailler (la porte se ferme), puis l'appartement s'agrandit autour de Clara.
const A10 = () => {
  const { t, at, dur } = useShot();
  const tr = at(0, "travail"), jo = at(0, "journee");
  const close = tr + 0.3;
  if (t < jo - 0.05) return (
    <>
      <Cm a={0} b={jo} z={[1.12, 1.18]} cx={720} cy={540}>
        <Salon door={1 - ease(t, close, close + 0.35)} sofa>
          {t < close + 0.2 && <Pers who="malik" x={330} y={SOL - 480 * 0.8} s={0.8} arms="up" mouth="smile" brows="relaxed" />}
          <Pers who="clara" x={900} y={SOL - 480 * 0.78} s={0.78} arms="cradle" baby="calme" mouth="fake" brows="worried" look={[-10, 0]} />
        </Salon>
      </Cm>
      <S at={close + 0.3} f="porte" v={0.45} />
    </>
  );
  return (
    <>
      <Cm a={jo} b={dur} z={[1.7, 0.72]} cx={960} cy={[420, 520]}>
        <Ink d={`M-900 ${SOL} H2900`} width={8} />
        <Salon door={0} sofa={false}>
          <Pers who="clara" x={960} y={SOL - 480 * 0.78} s={0.78} arms="cradle" baby="dort" mouth="flat" brows="worried" />
        </Salon>
        <rect x={-500} y={210} width={320} height={290} fill="#EAF2F6" stroke={INK} strokeWidth={8} />
        <rect x={2150} y={210} width={320} height={290} fill="#EAF2F6" stroke={INK} strokeWidth={8} />
        <Canape x={-250} />
        <Ink d="M2050 820 V600 h400 V820 M2050 690 h400" width={8} fill={PAPER} />
      </Cm>
      <S at={jo} f="whoosh" v={0.25} />
      <S at={jo + 0.2} f="drone" v={0.15} />
    </>
  );
};
// 11. Ding-dong : les visites continuent. La porte s'ouvre sur la voisine.
const A11 = () => {
  const { t, at, dur } = useShot();
  const et = at(0, "et");
  if (t < et - 0.05) return (
    <>
      <Cm a={0} b={et} z={[1.05, 1.12]} cx={CX} cy={500}>
        <G x={CX} y={500}><Sonnette press={t > 0.15 && t < 0.5 ? 1 : 0} ring={interpolate(t, [0.2, 0.4, 1.2], [0, 1, 0], clamp)} /></G>
      </Cm>
      <S at={0.15} f="sonnette" v={0.45} />
    </>
  );
  return (
    <>
      <Cm a={et} b={dur} z={[1.5, 1.6]} cx={520} cy={520}>
        <Salon door={ease(t, et, et + 0.4)}>
          {t > et + 0.2 && <Pers who="voisine" x={330} y={SOL - 480 * 0.78} s={0.78} arms="up" mouth="smile" brows="relaxed" />}
          <Pers who="clara" x={760} y={SOL - 480 * 0.78} s={0.78} arms="cradle" baby="calme" mouth="fake" brows="worried" look={[-10, 0]} />
        </Salon>
      </Cm>
      <S at={et} f="creak" v={0.3} />
    </>
  );
};
// 12-13. Phrases n°2 et n°3 : la voisine, puis la collègue. L'écriture grossit, Clara garde un sourire dessiné.
const Duo = ({ who, k }: { who: "voisine" | "collegue"; k: 2 | 3 }) => {
  const { t, at, dur } = useShot();
  const a = at(0), b = at(0, k === 2 ? "vite" : "heureuse") + 0.35;
  return (
    <>
      <Cm a={0} b={dur} z={k === 2 ? [1, 1.05] : [1.06, 1.14]} cx={CX} cy={k === 2 ? 540 : 520}>
        <Pers who={who} x={430} y={500} s={0.78} arms={who === "voisine" ? "give" : "hip"} mouth="smile" brows="relaxed" look={[10, 0]} />
        <Pers who="clara" x={1480} y={500} s={0.78} arms="cradle" baby="dort" mouth="fake" brows="worried" look={[-10, 0]} />
        {k === 3 && <G x={900} y={190} o={0.35}><PhraseH k={2} text="Profite, ça passe tellement vite !" /></G>}
        <G x={k === 2 ? 900 : CX} y={k === 2 ? 220 : 345}><PhraseH k={k} text={k === 2 ? "Profite, ça passe tellement vite !" : undefined} p={interpolate(t, [a, b], [0, 1], clamp)} /></G>
      </Cm>
      <S at={a} f="scribble" v={0.3} />
      {k === 3 && <S at={b - 0.2} f="thump" v={0.3} />}
    </>
  );
};
const A12 = () => <Duo who="voisine" k={2} />;
const A13 = () => <Duo who="collegue" k={3} />;
// 14. Elle sourit, elle poste une photo, douze cœurs. Écran partagé : la photo / la pièce une seconde après.
const A14 = () => {
  const { t, at, dur } = useShot();
  const po = at(0, "poste"), dz = at(0, "douze");
  if (t < po - 0.05) return (
    <>
      <Cm a={0} b={po} z={[1.6, 1.7]} cx={900} cy={430}>
        <Salon><Pers who="clara" x={900} y={690 - 330 * 0.78} s={0.78} sit arms="phone" mouth="fake" brows="relaxed" look={[6, 6]}><G x={70} y={196}><rect x={-34} y={-56} width={68} height={112} rx={12} fill={INK} /></G></Pers>
          <G x={1180} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G></Salon>
      </Cm>
      <S at={0.1} f="click" v={0.3} />
    </>
  );
  const hearts = Math.round(interpolate(t, [po + 0.4, dz + 0.2], [0, 12], clamp));
  return (
    <>
      <Cam z={1}>
        <G x={480} y={480} s={1.05}><PostPhoto hearts={hearts} rise={t > po + 0.4 ? t : 0} /></G>
        <Ink d="M960 120 V830" width={6} color={GREY} />
        <g transform={`translate(1440 0) scale(${1 + 0.04 * ease(t, po, dur)}) translate(-1440 0)`}>
          <Ink d={`M1010 ${SOL - 20} H1860`} width={7} />
          <Ink d="M1130 690 V600 q0 -20 20 -20 h300 q20 0 20 20 V690 z M1110 780 V680 h390 v100" width={7} fill="#cdb998" />
          <Pers who="clara" x={1300} y={690 - 330 * 0.7} s={0.7} sit arms="down" mouth="flat" brows="none" look={[0, 10]} messy={0.8} />
        </g>
      </Cam>
      {[0.5, 1.0, 1.5].map((a) => po + a < dz + 0.2 && <S key={a} at={po + a} f="pop" v={0.2} />)}
      <S at={dz} f="ding" v={0.3} />
    </>
  );
};
// 15. Le carnet, la caméra glisse vers la marge : « fatiguée ».
const A15 = () => {
  const { t, at, dur } = useShot();
  const ma = at(0, "marge"), mo = at(0, "mots");
  return (
    <>
      <Cm a={0} b={dur} z={[1.25, 1.9]} cx={[900, 1110]} cy={[520, 430]}>
        <G x={CX} y={540} s={1.2}><Carnet lines={CARNET_L} margin={CARNET_M} n={t > mo ? 1 : 0} /></G>
        {t > ma && <G x={CX + (74 + (t > mo ? 120 : 0)) * 1.2 + 86} y={540 - 196 * 1.2 - 44} r={160} s={0.9}><Stylo /></G>}
      </Cm>
      <S at={0.05} f="page" v={0.3} />
      <S at={mo} f="scribble" v={0.3} />
    </>
  );
};
// 16. Pensée de Clara : la marge se remplit, le crayon appuie de plus en plus fort.
const A16 = () => {
  const { t, at, dur } = useShot();
  const f = at(0, "fatiguee"), a = at(0, "arrive"), o = at(0, "autres");
  const n = t > o + 0.6 ? 6 : t > o ? 5 : t > a + 0.3 ? 4 : t > at(0, "je") ? 3 : t > f ? 2 : 1;
  const press = interpolate(t, [0, dur], [0, 1], clamp);
  return (
    <>
      <Cm a={0} b={dur} z={[1.95, 2.15]} cx={1116} cy={470} shake={press * 3}>
        <G x={CX} y={540} s={1.2}><Carnet lines={CARNET_L} margin={CARNET_M} n={n} press={press} /></G>
        <G x={CX + (74 + CARNET_M[n - 1].length * 15) * 1.2 + 86} y={540 + (-196 + (n - 1) * 52) * 1.2 - 44} r={160} s={0.9}><Stylo /></G>
      </Cm>
      {[f, at(0, "je"), a + 0.3, o, o + 0.6].map((x, k) => <S key={k} at={x} f="scribble" v={0.25 + k * 0.05} />)}
    </>
  );
};
// 17. La nuit : Noé dort enfin. Clara, elle, a les yeux grands ouverts.
const A17 = () => {
  const { t, at, dur } = useShot();
  const po = at(0, "pourrait"), na = at(0, "elle", 1);
  const i = beat(t, [0, po - 0.3, na - 0.05]);
  if (i === 0) return (
    <>
      <Cm a={0} b={po} z={[1.9, 2.0]} cx={1300} cy={560}>
        <ClaraCouchee eyes="wide" />
        <G x={1560} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G>
        <G x={1700} y={560} s={0.6}><Babyphone on={0.4} /></G>
        <Dim o={0.72} x={1560} y={700} r={330} color={NUIT} />
        {[0, 1, 2].map((k) => { const c = (t * 0.5 + k / 3) % 1; return <text key={k} x={1480 + c * 60} y={590 - c * 110} fontFamily="Caveat" fontWeight={700} fontSize={36 + c * 14} fill={PAPER} opacity={1 - c}>z</text>; })}
      </Cm>
      <S at={0} f="nuit" v={0.4} />
    </>
  );
  if (i === 1) return (
    <>
      <Cm a={po - 0.3} b={na} z={[1.05, 1.12]} cx={CX} cy={520}>
        <ClaraCouchee eyes="wide" />
        <G x={1560} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G>
        <G x={300} y={560} s={0.45}><Reveil time="2:47" /></G>
        <Dim o={0.72} x={700} y={560} r={360} color={NUIT} />
      </Cm>
      <S at={po} f="tick" v={0.25} /><S at={po + 1} f="tick" v={0.25} />
    </>
  );
  return (
    <>
      <Cm a={na} b={dur} z={[3.4, 3.7]} cx={670} cy={555}>
        <ClaraCouchee eyes="wide" look={[0, -8]} />
        <Dim o={0.6} x={670} y={560} r={180} color={NUIT} />
      </Cm>
      <S at={na} f="tick" v={0.3} /><S at={na + 0.5} f="tick" v={0.3} /><S at={na + 1} f="tick" v={0.3} />
    </>
  );
};
// 18. Elle vérifie qu'il respire : 1, 2… 10. Le compteur à la main, le babyphone, la caméra qui alterne.
const A18 = () => {
  const { t, at, dur } = useShot();
  const u = at(0, "une"), d = at(0, "deux"), x = at(0, "dix");
  const counts: [number, number][] = [[u, 1], [d, 2], ...[3, 4, 5, 6, 7, 8, 9].map((n, k) => [d + 0.4 + k * ((x - d - 0.5) / 7), n] as [number, number]), [x, 10]];
  let cur = 0, ct = 0;
  counts.forEach(([a, n]) => { if (t >= a) { cur = n; ct = a; } });
  const close = cur % 2 === 1;
  return (
    <>
      <Cm a={0} b={dur} z={close ? [1.75, 1.8] : [1.1, 1.14]} cx={close ? 1030 : 1000} cy={close ? 600 : 520} shake={cur >= 10 ? 3 : 0}>
        <Pers who="clara" x={900} y={SOL - 480 * 0.78} s={0.78} arms="reach" slump={0.7} eyes="wide" brows="worried" mouth="flat" look={[10, 12]} messy={1} />
        <G x={1110} y={SOL}><Couffin><Bebe mood="dort" /></Couffin></G>
        <G x={620} y={560} s={0.6}><Babyphone on={Math.max(0, 1 - (t - ct) * 2.5)} /></G>
        <Dim o={0.72} x={1020} y={560} r={420} color={NUIT} />
      </Cm>
      {cur > 0 && <Ecran><g transform={`translate(1450 300) rotate(-4) scale(${1 + 0.25 * Math.max(0, 1 - (t - ct) * 4)})`}><Tx x={0} y={0} text={String(cur)} size={cur >= 10 ? 190 : 150} color={cur >= 10 ? ACCENT : PAPER} halo={false} /></g></Ecran>}
      {counts.map(([a], k) => <S key={k} at={a} f={k % 3 === 0 ? "babyphone" : "tick"} v={0.25} />)}
      <S at={0} f="nuit" v={0.3} />
    </>
  );
};
// 19. Dans sa tête : des pensées qu'elle n'ose dire. Gribouillis illisibles qui commencent à tourner.
const A19 = () => {
  const { t, at, dur } = useShot();
  const pe = at(0, "pensees");
  return (
    <>
      <Cm a={0} b={dur} z={[2.3, 2.6]} cx={670} cy={520}>
        <ClaraCouchee eyes="wide" look={[-6, -6]} />
        <G x={670} y={540}><Mouches ws={[["~~?", pe], ["…", pe + 0.3], ["~?~", pe + 0.6]]} rx={210} ry={110} size={50} /></G>
        <Dim o={0.62} x={670} y={540} r={300} color={NUIT} />
      </Cm>
      <S at={pe - 0.2} f="acouphene" v={0.12} />
      <S at={pe} f="whisper" v={0.3} />
    </>
  );
};
const PENSEES = (a: number, b: number, c: number): [string, number][] => [["s'il tombait ?", a], ["je le faisais mal ?", b], ["pas faite pour ça ?", c]];
// 20. Les trois pensées tournent autour de sa tête comme des mouches. Aucune image : seulement les mots.
const A20 = () => {
  const { t, at, dur } = useShot();
  const a = at(0, "et"), b = at(0, "et", 1), c = at(0, "et", 2);
  const sh = interpolate(t, [0, dur], [0, 6], clamp);
  return (
    <>
      <Cm a={0} b={dur} z={[1.05, 1.16]} cx={CX} cy={470} shake={sh}>
        <Pers who="clara" x={CX} y={360} s={0.82} arms="down" eyes="wide" brows="worried" mouth="wavy" messy={1} sweat={1} />
        <G x={CX} y={360}><Mouches ws={PENSEES(a, b, c)} rx={560} ry={210} speed={0.7} /></G>
        <Dim o={0.55} x={CX} y={400} r={720} color={NUIT} />
      </Cm>
      {[a, b, c].map((x, k) => <S key={k} at={x} f="whisper" v={0.3} />)}
      <S at={0} f="acouphene" v={0.15} />
    </>
  );
};
// 21. Elle se cache le visage. Les mots s'éteignent. Silence (la musique coupe).
const A21 = () => {
  const { t, at, dur } = useShot();
  const el = at(0, "elle");
  return (
    <>
      <Cm a={0} b={dur} z={el < t ? [1.6, 1.75] : [1.2, 1.3]} cx={CX} cy={el < t ? 430 : 470}>
        <Pers who="clara" x={CX} y={360} s={0.82} arms="face" eyes="closed" brows="worried" mouth="wavy" messy={1} slump={0.3} />
        <Fade at={-1} until={el - 0.4}><G x={CX} y={360}><Mouches ws={PENSEES(-3, -3, -3)} rx={560} ry={210} speed={0.7} /></G></Fade>
        <Dim o={0.6} x={CX} y={420} r={520} color={NUIT} />
      </Cm>
      <S at={el} f="heartbeat" v={0.25} />
    </>
  );
};
// 22. En réalité : les mots se rangent dans la boîte « peurs », qui se ferme. Pas « dangereuse » : une mère qui va mal.
const A22 = () => {
  const { t, at, dur } = useShot();
  const k1 = at(0, "elles"), dg = at(0, "dangereuse"), k2 = at(0, "elles", 1), ma = at(0, "mal");
  const lid = k1 - 0.5;
  if (t < k1 - 0.05) return (
    <>
      <Cm a={0} b={k1} z={[1, 1.06]} cx={CX} cy={500}>
        <G x={CX} y={360}><Mouches ws={PENSEES(-3, -3, -3)} rx={560} ry={200} speed={0.7} settle={0.9} box={[0, 300]} /></G>
        <G x={CX} y={760}><BoitePeurs lid={ease(t, lid - 0.3, lid)} /></G>
      </Cm>
      <S at={0.9} f="whoosh" v={0.25} />
      <S at={lid} f="toc" v={0.5} />
    </>
  );
  return (
    <>
      <Cm a={k1} b={dur} z={[1.12, 1.2]} cx={900} cy={540}>
        <Salon>
          <Pers who="clara" x={760} y={690 - 330 * 0.78} s={0.78} sit arms="cradle" baby="dort" mouth="flat" brows={t > ma ? "worried" : "none"} look={[10, 4]} />
          <G x={1220} y={SOL} s={0.6}><BoitePeurs lid={1} /></G>
        </Salon>
        <Pop at={dg - 0.1} x={1150} y={300} r={-3}><Tx x={0} y={0} text="dangereuse" size={84} color={GRIS} /></Pop>
        {t > dg + 0.5 && <Ink d="M985 282 L1315 306" p={ease(t, dg + 0.5, dg + 0.75)} width={12} color={INK} />}
        <Pop at={ma - 0.15} x={760} y={150}><Pastille text="une mère qui va mal" color={ACCENT} size={60} /></Pop>
      </Cm>
      <S at={dg + 0.5} f="stamp" v={0.35} />
      <S at={ma - 0.15} f="pop2" v={0.35} />
    </>
  );
};
// 23. Le nuage est devenu gris (J+21). « Juste la fatigue » : bâillement. « Ça va passer » : elle tourne la page.
const A23 = () => {
  const { t, at, dur } = useShot();
  const gr = at(0, "gris"), et = at(0, "et"), fa = at(0, "fatigue"), ca = at(0, "ca"), co = at(0, "comme");
  const i = beat(t, [0, et - 0.05, ca - 0.05, co - 0.05]);
  if (i === 0) return (
    <>
      <Cm a={0} b={et} z={[2.2, 2.4]} cx={CX} cy={420}>
        <G x={CX} y={420} s={1.1}><NuageTache tache={1} gris={0.3 + 0.8 * ease(t, gr - 0.4, gr + 0.4)} /></G>
      </Cm>
      <S at={gr - 0.2} f="deflate" v={0.35} />
    </>
  );
  if (i === 1) return (
    <>
      <Cm a={et} b={ca} z={[1.3, 1.36]} cx={860} cy={460}>
        <Ink d={`M120 ${SOL} H1800`} width={8} />
        <Ink d="M900 610 h520 v24 h-520 z M930 634 V820 M1390 634 V820" width={8} fill="#d9c9b0" />
        <Ink d="M650 500 V820 M650 680 h170 V820" width={8} />
        <Pers who="clara" x={760} y={680 - 330 * 0.78} s={0.78} sit arms="pen" mouth={t > fa ? "yawn" : "flat"} eyes={t > fa ? "closed" : "open"} brows="worried" messy={1} look={[10, 8]} />
        <G x={1080} y={596} s={0.3}><g transform="scale(1 0.3)"><Carnet lines={CARNET_L} margin={CARNET_M} /></g></G>
        <G x={800} y={160} s={0.7}><PetitNuage gris={1.1} /></G>
      </Cm>
      <S at={fa} f="yawn" v={0.3} />
    </>
  );
  if (i === 2) {
    const k = ease(t, ca + 0.2, ca + 0.8);
    return (
      <>
        <Cm a={ca} b={co} z={[1.5, 1.6]} cx={CX} cy={520}>
          <G x={CX} y={540}><Carnet /></G>
          <g transform={`translate(${CX - 210} 540) scale(${1 - 2 * k} 1)`}>
            {k < 0.5 ? <g transform="translate(210 0)"><Carnet lines={CARNET_L} margin={CARNET_M} /></g>
              : <rect x={0} y={-260} width={420} height={520} rx={10} fill="#F3EDE1" stroke={INK} strokeWidth={7} />}
          </g>
        </Cm>
        <S at={ca + 0.2} f="page" v={0.4} />
      </>
    );
  }
  return (
    <>
      <Cm a={co} b={dur} z={[1.15, 1.22]} cx={CX} cy={430}>
        <Pers who="clara" x={CX} y={400} s={0.82} arms="cradle" baby="dort" mouth="fake" brows="worried" messy={1} />
        <G x={CX} y={175} s={0.85}><PetitNuage gris={1.1} /></G>
      </Cm>
    </>
  );
};
// 24. Sauf que le baby blues a une date de fin (tampon « FIN »). Et presque personne ne le lui a dit : J+21 clignote.
const A24 = () => {
  const { t, at, dur } = useShot();
  const fi = at(0, "fin"), et = at(0, "et");
  if (t < et - 0.05) return (
    <>
      <Cm a={0} b={et} z={[1.05, 1.12]} cx={CX} cy={480}>
        <G x={CX} y={520}><Calendrier n={21} c={110} colorOf={(i) => (i >= 2 && i <= 8 && t > 0.3 + i * 0.08 ? BLEU_CLAIR : null)} /></G>
        <Pop at={0.2} x={CX} y={200}><Pastille text="baby blues" color={BLEU} size={60} /></Pop>
        <Pop at={fi} x={990} y={515} r={-12} damping={9}><rect x={-110} y={-60} width={220} height={110} rx={14} fill="none" stroke={ACCENT} strokeWidth={10} /><Tx x={0} y={28} text="FIN" size={90} color={ACCENT} halo={false} /></Pop>
      </Cm>
      <S at={fi} f="stamp" v={0.5} />
      <S at={fi + 0.02} f="subboom" v={0.3} />
    </>
  );
  return (
    <>
      <Cm a={et} b={dur} z={[1, 1.4]} cx={CX} cy={470} shake={interpolate(t, [dur - 1.5, dur], [0, 4], clamp)}>
        <G x={CX} y={470}><Tx x={0} y={70} text="J+21" size={260} color={Math.sin((t - et) * 8) > 0 ? ACCENT : INK} /></G>
      </Cm>
      <S at={Math.max(et, dur - 2.6)} f="riser" v={0.4} />
    </>
  );
};

const shots: Shot[] = [
  { C: A1 }, { C: A2, i: "cut" }, { C: A3, i: "cut" }, { C: A4, i: "cut" }, { C: A5, i: "page" }, { C: A6, n: 2, i: "cut" },
  { C: A7, i: "page" }, { C: A8, i: "fade" }, { C: A9, i: "cut" }, { C: A10, i: "page" }, { C: A11, i: "cut" }, { C: A12, i: "cut" },
  { C: A13, i: "cut" }, { C: A14, i: "cut" }, { C: A15, i: "ink" }, { C: A16, i: "cut" }, { C: A17, i: "fade" }, { C: A18, i: "cut" },
  { C: A19, i: "cut" }, { C: A20, i: "cut" }, { C: A21, i: "cut" }, { C: A22, i: "fade" }, { C: A23, i: "cut" }, { C: A24, i: "cut" },
];
const w = (si: number, x?: string, nth = 0) => {
  const s = VO.sentences[si];
  if (!x) return CARD + s.start;
  const n = (q: string) => q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");
  const hits = s.words.filter((q) => n(q.word) === n(x));
  return CARD + (hits[nth] ?? hits[0] ?? s).start;
};
const JOURS: [number, string | null, boolean?][] = [
  [w(0, "noe"), "J+0"], [w(4), "J+3"], [w(7), "J+6"], [w(8), "J+9"], [w(10, "malik"), "J+15"], [w(23, "gris"), "J+21"], [w(24, "et"), null],
];
export const PpActe1 = () => (
  <Chapter prefix="pp" slug="acte1" VO={VO} shots={shots} card={["Acte 1", "Le petit nuage"]} music="musique-pp-acte1.mp3" mutes={[[21, 22]]}
    keywords={["heureuse", "baby", "blues", "carnet", "seule", "douze", "fatiguée", "peur", "mal", "gris", "fin"]}
    overlay={<Compteur keys={JOURS} />} />
);
export const PPACTE1_S = chapterSeconds(VO, true);
