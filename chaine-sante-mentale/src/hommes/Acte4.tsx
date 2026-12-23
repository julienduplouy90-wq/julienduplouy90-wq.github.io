// Acte 4 · « Un an après » (le lait renversé, rejoué) et la fin « Si tu t'es reconnu ».
import React from "react";
import { Flash, Impact } from "../film2/kit2";
import { G } from "../film2/cast";
import VO4 from "../data/hommes-acte4.vo.json";
import VOF from "../data/hommes-fin.vo.json";
import { Chapter, chapterSeconds, CX, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "../long/engine";
import { Bulle, Carte3114, Page } from "../long/props";
import { ACCENT, Agenda, Cases, Casque, Cuisine, Dessin, DessinsFrigo, GRIS, Ink, INK, PAPER, Perso, Telephone, Velo, Verre } from "./kit";
import { Sol } from "./Acte1";

const D0 = () => (
  <Sc z={[1, 1.05]}>
    <G x={560} y={430} s={1.1}><Page month="novembre" sub="un an après" w={380} h={340} /></G>
    <Fade at={0.8}><Perso who="tom" x={1260} y={330} s={0.8} mouth="smile" brows="relaxed" /></Fade>
  </Sc>
);
const D1 = () => {
  const { t, at, dur } = useShot();
  const r = at(0, "renverse");
  const clac = dur - 0.9;
  const tip = ease(t, r, clac, 0, 1);
  if (t < r) return <Sc z={[1, 1.04]}><Cuisine><g transform="translate(360 800)"><DessinsFrigo last="nuage" /></g><Perso who="lou" x={1500} y={520} s={0.5} sit mouth="smile" /></Cuisine></Sc>;
  return (
    <>
      <Sc z={[1.6, 1.75]} cy={600}>
        <Ink d="M300 800 H1620" width={7} />
        {t < clac ? <G x={CX} y={560 + tip * 160} r={tip * 70}><Verre /></G> : <G x={CX} y={790} s={1.2}><Verre broken={ease(t, clac, clac + 0.2)} /></G>}
      </Sc>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><Flash t={t} at={clac} strength={0.6} /><Impact x={CX} y={560} r={260} t={t} at={clac} /></svg>
      {t > clac && <Tx x={CX} y={300} text="CLAC !" size={150} color={ACCENT} />}
      <S at={clac} f="verre" v={0.6} />
    </>
  );
};
const D2 = () => {
  const { t, at } = useShot();
  const r = at(0, "rit"), e = at(0, "eponge");
  return (
    <>
      <Sc z={[1.15, 1.2]} cy={520}>
        <Cuisine>
          <g transform="translate(360 800)"><DessinsFrigo last="nuage" /></g>
          <Perso who="lou" x={1500} y={520} s={0.5} sit mouth={t > r + 0.4 ? "smile" : "flat"} brows={t > r + 0.4 ? "relaxed" : "worried"} />
          <Perso who="tom" x={1120} y={340} s={0.8} mouth={t > r ? "yawn" : "flat"} eyes={t > r ? "closed" : "open"} arms={t > e ? "up" : "down"} />
          <G x={1330} y={790} s={0.8}><Verre broken={1} /></G>
          {t > e && [[1250, 600], [1400, 560]].map(([x, y], i) => <G key={i} x={x} y={y - ease(t, e, e + 0.4, 0, 60)}><rect x={-40} y={-24} width={80} height={48} rx={10} fill="#F2E28C" stroke={INK} strokeWidth={6} /></G>)}
        </Cuisine>
        {t > r && <Tx x={1120} y={180} text="ha ha !" size={80} />}
      </Sc>
      <S at={r} f="laugh" v={0.35} /><S at={e} f="swish" v={0.3} />
    </>
  );
};
const D3 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1, 1.05]}>
      <Perso who="tom" x={680} y={330} s={0.8} mouth="flat" brows="relaxed" />
      <G x={1300} y={470} s={1.8}><GaugeH v={40 + Math.sin(t * 2) * 5} /></G>
    </Sc>
  );
};
import { GaugeIcon as GaugeH } from "../long/engine";
const D4 = () => {
  const { at } = useShot();
  const d = at(0, "dit");
  return (
    <Sc z={[1.1, 1.15]}>
      <Sol />
      <Perso who="tom" x={780} y={330} s={0.8} mouth="flat" brows="worried" />
      <Perso who="ines" x={1150} y={330} s={0.8} mouth="smile" flip arms={"reach"} />
      <Pop at={d - 0.6} x={700} y={180} s={0.55}><Bulle text="Je suis à cran aujourd'hui." size={60} tail={1} /></Pop>
    </Sc>
  );
};
const D5 = () => {
  const { t, at } = useShot();
  const v = at(0, "velo"), p = at(0, "appele");
  if (t < v - 0.2) return <Sc z={[1, 1.05]}><Sol /><Perso who="tom" x={700} y={420} s={0.6} sit mouth="flat" /><Perso who="psy" x={1220} y={420} s={0.6} sit mouth="smile" flip /><Tx x={CX} y={200} text="une fois par mois" size={70} /></Sc>;
  if (t < p - 0.2) return <Sc z={[1.2, 1.25]}><Sol /><G x={ease(t, v, p, 700, 1200)} y={660}><Velo t={t} /><Perso who="tom" x={0} y={-330} s={0.6} mouth="smile" arms="front" /></G><Tx x={CX} y={200} text="le dimanche" size={70} /></Sc>;
  return <Sc z={[1.3, 1.35]}><Perso who="tom" x={CX} y={330} s={0.8} mouth="smile" arms="hold"><g transform="translate(150 170) scale(0.5)"><Telephone /></g></Perso><Pop at={p} x={1330} y={260} s={0.55}><Bulle text="Salut papa." size={60} tail={-1} /></Pop></Sc>;
};
const D6 = () => {
  const { at } = useShot();
  const m = at(0, "aussi");
  return (
    <Sc z={[1.2, 1.3]}>
      <Sol />
      <Perso who="tom" x={760} y={330} s={0.8} mouth="o" />
      <G x={760} y={270} s={0.62}><Casque /></G>
      <Perso who="collegue" x={1160} y={330} s={0.8} mouth="flat" brows="worried" flip />
      <Pop at={m - 0.5} x={1260} y={190} s={0.4}><Bulle text="moi aussi" size={60} tail={-1} /></Pop>
    </Sc>
  );
};
const D7 = () => {
  const { t } = useShot();
  return (
    <Sc z={[1, 1.05]}>
      <Sol />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Fade at={i * 0.5}><Perso who={i === 0 ? "tom" : "collegue"} x={330 + i * 320} y={420} s={0.6} mouth="smile" /></Fade>
          {i < 4 && <Fade at={i * 0.5 + 0.3}><G x={490 + i * 320} y={260} s={0.35}><Bulle text="…" size={80} tail={0} /></G></Fade>}
        </g>
      ))}
      {t < 0 && null}
    </Sc>
  );
};
const D8 = () => {
  const { t, dur } = useShot();
  const z = ease(t, 0.4, dur, 1, 2.2);
  return (
    <Sc z={[z, z]} cx={ease(t, 0.4, dur, CX, 360)} cy={ease(t, 0.4, dur, 540, 470)}>
      <Cuisine><g transform="translate(360 800)"><DessinsFrigo last="fin" /></g></Cuisine>
    </Sc>
  );
};
const D9 = () => {
  const { at } = useShot();
  return (
    <>
      <Sc z={[1.1, 1.2]} cx={CX} cy={520}>
        <G x={CX} y={520} s={1.4}><Dessin kind="fin" /></G>
      </Sc>
      <S at={at(0, "soleil")} f="sparkle" v={0.35} />
    </>
  );
};
const D10 = () => {
  const { t, at } = useShot();
  const p = at(0, "parapluie");
  return (
    <Sc z={t < p - 0.3 ? [2.2, 2.3] : [1.2, 1.15]} cx={t < p - 0.3 ? CX + 230 : CX} cy={t < p - 0.3 ? 360 : 520}>
      <G x={CX} y={520} s={1.4}><Dessin kind="fin" /></G>
    </Sc>
  );
};
const shots4: Shot[] = [D0, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10].map((C, k) => ({ C, i: ([1, 2].includes(k) ? "cut" : [8].includes(k) ? "page" : "fade") as Shot["i"] }));
export const HActe4 = () => (
  <Chapter prefix="hommes" slug="acte4" VO={VO4} shots={shots4} card={["Acte 4", "Un an après"]} gauge
    battery={[[0, null, 45], [3, null, 40]]} music="musique-hommes-acte4.mp3" musicVolume={0.08} mutes={[[0, 2]]}
    keywords={["rit", "jauge", "aussi", "soleil", "sourire", "parapluie"]} />
);
export const HACTE4_S = chapterSeconds(VO4, true);

// ---------- Fin ----------
const F0 = () => (
  <Sc z={[1, 1.05]}>
    <G x={CX - 331} y={400} s={2.4}><Cases n={4} q={false} /></G>
    <Fade at={1.5}><Tx x={CX} y={660} text="pas un défaut de caractère" size={90} /></Fade>
  </Sc>
);
const F1 = () => <Sc z={[1, 1.05]}><Pop at={0.2} x={CX} y={460} s={1.5}><Agenda text="RDV : le moral" /></Pop></Sc>;
const F2 = () => <Sc z={[1, 1.05]}><G x={CX} y={460} s={1.1}><Carte3114 /></G></Sc>;
const F3 = () => {
  const { t, at } = useShot();
  const c = at(0, "comment");
  return (
    <>
      <Sc z={[1, 1.05]}>
        <Sol />
        <Ink d="M620 640 h680 M660 640 v160 M1260 640 v160 M620 640 v-120" width={9} />
        <Perso who="collegue" x={780} y={420} s={0.6} sit mouth="flat" />
        <Perso who="tom" x={1120} y={420} s={0.6} sit mouth="flat" flip />
        <Pop at={0.4} x={760} y={200} s={1}><Bulle text="ça va ?" size={64} /></Pop>
        <Ink d="M620 230 L900 160" p={ease(t, c - 0.5, c - 0.2)} color={ACCENT} width={12} />
        <Pop at={c} x={1200} y={200} s={1}><Bulle text="Comment tu vas, vraiment ?" size={64} color={ACCENT} tail={1} /></Pop>
      </Sc>
      <S at={c - 0.5} f="scribble" v={0.3} />
    </>
  );
};
const F4 = () => {
  const { t, at, dur } = useShot();
  const n = at(0, "non");
  return (
    <Sc z={[1, 1.06]}>
      {t < n - 0.6 ? (
        <G x={ease(t, 0.3, n - 0.6, 760, 1300)} y={ease(t, 0.3, n - 0.6, 520, 360)} s={1.3} r={-8}>
          <Ink d="M-150 -100 h300 v200 h-300 z M-150 -100 l150 110 l150 -110" width={9} fill={PAPER} />
        </G>
      ) : (
        <>
          <Ink d="M100 800 H1820" width={7} />
          <G x={ease(t, n - 0.6, dur + 3, 0, 700)} y={0}>
            <Perso who="tom" x={760} y={330} s={0.8} mouth="smile" walk={t * 5} arms="hug" />
            <Perso who="lou" x={920} y={560} s={0.45} mouth="smile" walk={t * 6} />
          </G>
          <Pop at={n} x={CX} y={200} r={-3}><Tx x={0} y={0} text="« non »" size={130} color={ACCENT} /></Pop>
        </>
      )}
    </Sc>
  );
};
const shotsF: Shot[] = [F0, F1, F2, F3, F4].map((C) => ({ C, i: "fade" as const }));
export const TAIL_FIN = 4.5;
export const HFin = () => (
  <Chapter prefix="hommes" slug="fin" VO={VOF} shots={shotsF} music="musique-hommes-acte4.mp3" musicVolume={0.09} tail={TAIL_FIN}
    keywords={["médecin", "vraiment", "trente-et-un", "quatorze", "aimes", "non"]} />
);
export const HFIN_S = chapterSeconds(VOF, false, TAIL_FIN);
export { GRIS };
