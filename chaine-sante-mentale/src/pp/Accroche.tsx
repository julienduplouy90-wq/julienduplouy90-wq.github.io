// Accroche (sans titre) : 3 h 13, le SMS « petit nuage », le mensonge, « une maman sur six », la question promise.
import React from "react";
import { Sequence } from "remotion";
import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import { Flash } from "../film2/kit2";
import { G } from "../film2/cast";
import VO from "../data/pp-accroche.vo.json";
import { Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { ACCENT, Bebe, GRIS, Ink, INK, MereSil, PAPER, Pers, PetitNuage, Reveil, SalleDeBain, SmsPhone, typing } from "./kit";

export const LEAD = 1.2;
const SARAH = "Tu dois être sur\nun petit nuage 🥰";

/** Salle de bains de nuit : Clara par terre contre la machine, Noé dans les bras (partagée avec l'acte 3). */
export const NuitSdb = ({ mood = "pleure" as const, z = [1, 1.05] as [number, number], cx = CX, cy = 540, night = 0.78, clara = {}, phone = true }: {
  mood?: "pleure" | "dort" | "calme"; z?: [number, number]; cx?: number; cy?: number; night?: number; clara?: Partial<React.ComponentProps<typeof Pers>>; phone?: boolean;
}) => (
  <Sc z={z} cx={cx} cy={cy}>
    <SalleDeBain machineX={760}>
      <Pers who="clara" x={1000} y={556} s={0.8} floor arms="cradle" baby={mood} brows="worried" mouth="flat" messy={1} {...clara} />
      {phone && <G x={1260} y={808} s={0.16} r={-8}><SmsPhone lit={0.3} /></G>}
    </SalleDeBain>
    {night > 0 && <Dim o={night} x={1010} y={560} r={430} color="#1d2238" />}
  </Sc>
);

// 1. Le réveil 3:12 → 3:13 (avant la voix), puis la salle de bains.
const P1 = () => {
  const { t, at } = useShot();
  const flip = 0.7, noe = at(0, "noe");
  if (t < noe - 0.1) return (
    <>
      <Sc z={[1.9, 2.05]} cy={540}>
        <rect x={-2000} y={-2000} width={6000} height={6000} fill="#1d2238" />
        <G x={CX} y={540}><Reveil time={t < flip ? "3:12" : "3:13"} /></G>
      </Sc>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Flash t={t} at={flip} strength={0.25} /></svg>
      <S at={flip} f="click" v={0.5} />
      <S at={0} f="nuit" v={0.5} />
      <S at={0.1} f="babyphone" v={0.35} />
    </>
  );
  return (
    <>
      <NuitSdb z={[1.35, 1.25]} cy={640} cx={1000} />
      <S at={noe - 0.1} f="whoosh" v={0.25} />
      <S at={noe} f="babyphone" v={0.3} />
    </>
  );
};
// 2. Le téléphone s'allume : message de Sarah ; Clara tape « Je n'en peux plus. »
const P2 = () => {
  const { t, at } = useShot();
  const d = typing(t, "Je n'en peux plus.", 0.55, 13);
  return (
    <>
      <Sc z={[1.14, 1.18]} cy={470}>
        <rect x={-2000} y={-2000} width={6000} height={6000} fill="#1d2238" />
        <G x={CX} y={455} s={0.82}><SmsPhone name="Sarah" msgs={[{ txt: SARAH }]} draft={d} /></G>
      </Sc>
      <S at={0} f="vibre" v={0.5} />
      {[0.6, 0.85, 1.1, 1.3].map((a) => <S key={a} at={a} f="touche" v={0.3} />)}
    </>
  );
};
// 3. Elle efface, elle écrit « On est trop heureux ❤️ », envoyé.
const P3 = () => {
  const { t, at, dur } = useShot();
  const e = at(0, "efface"), w = at(0, "ecrit"), send = dur - 0.35;
  const first = typing(t, "Je n'en peux plus.", -5, 99, e, 22);
  const second = typing(t, "On est trop heureux ❤️", w, 14);
  const sent = t >= send;
  return (
    <>
      <Sc z={[1.18, 1.22]} cy={470}>
        <rect x={-2000} y={-2000} width={6000} height={6000} fill="#1d2238" />
        <G x={CX} y={455} s={0.82}><SmsPhone name="Sarah" msgs={[{ txt: SARAH }, ...(sent ? [{ txt: "On est trop\nheureux ❤️", me: true }] : [])]} draft={sent ? "" : t < w ? first : second} /></G>
      </Sc>
      {[0, 1, 2, 3, 4, 5].map((k) => <S key={k} at={e + k * 0.07} f="efface" v={0.25} />)}
      {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((k) => <S key={k} at={w + k} f="touche" v={0.25} />)}
      <S at={send} f="envoi" v={0.45} />
    </>
  );
};
// 4. « Clara vient de mentir. » Gros plan figé sur la bulle bleue, silence.
const P4 = () => {
  const { t } = useShot();
  return (
    <>
      <Sc z={[2.3, 2.3]} cx={1030} cy={400}>
        <rect x={-2000} y={-2000} width={6000} height={6000} fill="#1d2238" />
        <G x={CX} y={455} s={0.82}><SmsPhone name="Sarah" msgs={[{ txt: SARAH }, { txt: "On est trop\nheureux ❤️", me: true }]} draft="" /></G>
      </Sc>
      <S at={0.05} f="subboom" v={0.4} />
    </>
  );
};
// 5. Elle aime son fils : front contre sa tête, plan doux.
const P5 = () => (
  <Sc z={[2.2, 2.35]} cx={1060} cy={690}>
    <SalleDeBain machineX={760}>
      <Pers who="clara" x={1000} y={556} s={0.8} floor arms="cradle" baby="dort" eyes="closed" brows="relaxed" mouth="flat" messy={1} slump={0.6} />
    </SalleDeBain>
    <Dim o={0.7} x={1040} y={640} r={380} color="#1d2238" />
  </Sc>
);
// 6. Le nuage rose devient gris ; « peur », « honte » s'écrivent autour d'elle.
const P6 = () => {
  const { t, at } = useShot();
  const rien = at(0, "rien"), peur = at(0, "peur"), honte = at(0, "honte");
  return (
    <>
      <Sc z={[1.25, 1.35]} cx={1000} cy={520}>
        <SalleDeBain machineX={760}>
          <Pers who="clara" x={1000} y={556} s={0.8} floor arms="cradle" baby="calme" brows="worried" mouth="flat" messy={1} look={[0, 6]} />
          <G x={1020} y={300} s={0.95}><PetitNuage gris={ease(t, rien - 0.1, rien + 0.5, 0, 1.15)} /></G>
          <Pop at={peur} x={700} y={470} r={-8}><Tx x={0} y={0} text="peur" size={96} color={ACCENT} /></Pop>
          <Pop at={honte} x={1330} y={520} r={6}><Tx x={0} y={0} text="honte" size={96} color={ACCENT} /></Pop>
        </SalleDeBain>
        <Dim o={0.6} x={1000} y={520} r={620} color="#1d2238" />
      </Sc>
      <S at={rien} f="deflate" v={0.35} />
      <S at={peur} f="scribble" v={0.35} />
      <S at={honte} f="scribble" v={0.35} />
    </>
  );
};
// 7. « mauvaise mère » barré en rouge. La musique entre.
const P7 = () => {
  const { t, at } = useShot();
  const m = at(0, "mauvaise"), bar = at(0, "mere") + 0.3;
  return (
    <>
      <Sc z={[1, 1.06]}>
        <Pers who="clara" x={520} y={250} s={1.05} arms="cradle" baby="dort" brows="worried" mouth="flat" messy={1} />
        <Pop at={m} x={1220} y={520}><Tx x={0} y={0} text="mauvaise mère" size={140} /></Pop>
        {t > bar && <Ink d="M940 470 L1500 520" p={ease(t, bar, bar + 0.25)} color={ACCENT} width={18} />}
      </Sc>
      <S at={m} f="pop2" v={0.35} />
      <S at={bar} f="stamp" v={0.45} />
    </>
  );
};
// 8. « dépression post-partum » + 6 silhouettes, une s'allume.
const P8 = () => {
  const { t, at } = useShot();
  const dep = at(0, "depression"), six = at(0, "six");
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Pop at={dep} x={CX} y={250} r={-1}><Tx x={0} y={0} text="dépression post-partum" size={120} color={ACCENT} /></Pop>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Fade key={i} at={at(0, "comme") + i * 0.12}><G x={330 + i * 250} y={720} s={1.1}><MereSil lit={i === 3 && t > six ? 1 : 0} /></G></Fade>
        ))}
        {t > six && <Tx x={CX} y={890} text="1 sur 6" size={90} color={ACCENT} />}
        <Fade at={six}><Tx x={1700} y={1010} text="Santé publique France, 2021" size={36} color={GRIS} /></Fade>
      </Sc>
      <S at={dep} f="scribble" v={0.3} />
      <S at={six} f="ding" v={0.4} />
    </>
  );
};
// 9. « tous les signes sous les yeux » : le carnet, la marge, la loupe.
const P9 = () => {
  const { t, at } = useShot();
  const s = at(0, "signes");
  return (
    <Sc z={[1.05, 1.18]}>
      <Pers who="clara" x={600} y={300} s={0.8} arms="down" brows="worried" mouth="flat" messy={1} look={[8, 0]} />
      {["fatiguée", "pas dormi", "peur", "vide"].map((w, i) => (
        <Pop key={w} at={s - 0.3 + i * 0.18} x={1050 + (i % 2) * 360} y={300 + Math.floor(i / 2) * 260} r={i % 2 ? 4 : -4}>
          <g opacity={0.85}><rect x={-150} y={-70} width={300} height={110} rx={50} fill={PAPER} stroke={GRIS} strokeWidth={6} strokeDasharray="14 10" /><Tx x={0} y={6} text={w} size={64} color={GRIS} halo={false} /></g>
        </Pop>
      ))}
      <S at={s} f="sparkle" v={0.3} />
    </Sc>
  );
};
// 10. Le « ? » rouge, zoom lent, montée, coupe sèche.
const P10 = () => {
  const { t, at, dur } = useShot();
  return (
    <>
      <Sc z={[1, 1.5]} cy={520}>
        <G x={CX} y={520} s={1 + 0.02 * Math.sin(t * 6)}><Tx x={0} y={140} text="?" size={460} color={ACCENT} /></G>
      </Sc>
      <S at={at(0, "question")} f="pop2" v={0.35} />
      <S at={Math.max(0, dur - 2.2)} f="riser" v={0.4} />
    </>
  );
};

const shots: Shot[] = [
  { C: P1 }, { C: P2, i: "cut" }, { C: P3, i: "cut" }, { C: P4, i: "cut" }, { C: P5, i: "fade" },
  { C: P6, i: "fade" }, { C: P7, i: "cut" }, { C: P8, i: "ink" }, { C: P9, i: "cut" }, { C: P10, i: "cut" },
];
const musicAt = VO.sentences[6].start + LEAD;
export const PpAccroche = () => (
  <Chapter prefix="pp" slug="accroche" VO={VO} shots={shots} lead={LEAD} tail={0.3}
    keywords={["mentir", "rien", "peur", "honte", "mauvaise", "dépression", "post-partum", "six", "question"]}
    overlay={<Sequence from={Math.round(musicAt * 30)}><Audio src={staticFile("musique-pp-accroche.mp3")} volume={(f) => 0.1 * Math.min(1, f / 30)} /></Sequence>} />
);
export const PPACC_S = chapterSeconds(VO, false, 0.3, LEAD);
