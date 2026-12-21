import React from "react";
import { ACCENT, circle, INK, Ink, LIGHT, PAPER } from "../film2/kit2";
import { G } from "../film2/cast";
import VO from "../data/longdep-accroche.vo.json";
import { BatteryIcon, Chapter, chapterSeconds, CX, Dim, ease, Fade, Pop, S, Sc, Shot, Tx, useShot } from "./engine";
import { Chambre, Doigt, Horloge, Page, Pers, Tel, Visage } from "./props";

// 0 — Chambre dans le noir, 15 h (partagé avec l'acte 2 : même plan)
export const ChambreNoire = ({ z = [1, 1.09] as [number, number], clockAt = 0.35, mois = "" }) => (
  <>
    <Sc z={z} cy={520}>
      <Chambre volets={0} guitare={1}>
        <Pop at={clockAt} x={800} y={300}><Horloge h={15} m={0} r={92} /></Pop>
        <Pers x={1080} y={378} s={0.8} sit slump={1} eyes="open" brows="worried" mouth="flat" look={[-6, 10]} />
      </Chambre>
      <path d="M495 205 L520 205 L840 790 L640 790 z" fill={LIGHT} opacity={0.18} />
      <Dim o={0.56} x={1000} y={470} r={760} />
      <Pop at={clockAt + 0.4} x={800} y={470}><Tx x={0} y={0} text="15:00" size={74} halo={false} /></Pop>
      {mois && <Tx x={1500} y={200} text={mois} size={100} color={PAPER} halo={false} />}
    </Sc>
    <S at={clockAt} f="tick" v={0.35} />
  </>
);
export const P1 = () => <ChambreNoire />;
export const P2 = () => {
  const { t, at } = useShot();
  const m = at(1) - 0.05;
  const vib = t < 0.9 ? Math.sin(t * 90) * 7 * (1 - t / 0.9) : 0;
  return (
    <>
      <Sc z={[1.02, 1.1]} cy={500}>
        <Dim o={0.62} x={CX} y={500} r={900} />
        <G x={CX + vib} y={470} s={0.84} r={-4}><Tel lit={ease(t, 0.1, 0.3)} msgs={[{ txt: "Ça va ?", o: ease(t, m, m + 0.2) }]} cursor={t > m + 0.3} /></G>
      </Sc>
      <S at={0} f="vibreur" v={0.45} /><S at={m} f="pop" v={0.35} />
    </>
  );
};
const P3 = () => {
  const { t, dur } = useShot();
  const L = ["Ça va ?", "Oui !", "Ça va ?", "Super, et toi ?", "Ça va ?", "Nickel !", "Ça va ?", "Oui oui", "Ça va ?", "Super, et toi ?", "Ça va ?"];
  const k = ease(t, 0.2, dur - 0.6, 0, L.length - 4);
  const i0 = Math.floor(k);
  return (
    <Sc z={[1.1, 1.18]} cy={480}>
      <Dim o={0.62} x={CX} y={500} r={900} />
      <G x={CX} y={470} s={0.84} r={-4}><Tel msgs={L.slice(i0, i0 + 4).map((txt, i) => ({ txt, me: (i0 + i) % 2 === 1 }))} cursor={false} /></G>
    </Sc>
  );
};
// gros plan du visage éclairé par le téléphone
export const VisageNuit = ({ z = [1, 1.07] as [number, number], ...f }: React.ComponentProps<typeof Visage> & { z?: [number, number] }) => (
  <Sc z={z} cy={500}>
    <G x={CX} y={500} s={2.9}><Visage eyes="open" brows="worried" mouth="flat" look={[0, 12]} {...f} /></G>
    <Ink d="M960 790 V1100" width={16} />
    <Dim o={0.6} x={CX} y={760} r={760} />
  </Sc>
);
export const P4 = () => {
  const { t, at } = useShot();
  const c = at(0, "bougent") + 0.25;
  if (t >= c) return <VisageNuit />;
  return (
    <Sc z={[1.05, 1.16]} cy={620}>
      <Dim o={0.62} x={CX} y={600} r={900} />
      <G x={CX} y={470} s={0.84} r={-4}><Tel msgs={[{ txt: "Ça va ?" }]} /></G>
      <G x={1090} y={ease(t, 0.1, 0.7, 1040, 790)} s={1.15} r={-14}><Doigt /></G>
    </Sc>
  );
};
export const P5 = () => {
  const { t, at } = useShot();
  if (t >= at(1) - 0.05) return <VisageNuit eyes={t > at(1) + 1 ? "closed" : "open"} look={[0, 0]} z={[1.05, 1.1]} />;
  return (
    <Sc z={[1, 1.06]}>
      <Ink d="M60 800 H1860" width={7} />
      <Ink d="M620 800 V230 L960 90 L1300 230 V800" width={9} fill={PAPER} />
      {[[700, 300], [1020, 300], [700, 540], [1020, 540]].map(([x, y], i) => (
        <g key={i}><rect x={x} y={y} width={190} height={170} fill={i === 1 ? "#5a5862" : "#FCEFC9"} stroke={INK} strokeWidth={8} />{i === 1 && <Ink d={[0, 1, 2, 3, 4].map((k) => `M${x + 14} ${y + 26 + k * 30} h162`).join(" ")} width={5} color={PAPER} />}</g>
      ))}
      <Pers who="tante" x={180 + t * 90} y={560} s={0.5} walk={t * 6} mouth="smile" />
      <Pers who="papa" x={1740 - t * 80} y={560} s={0.5} walk={t * 5} flip mouth="flat" />
      <Pers who="autre" x={430 + t * 60} y={575} s={0.46} walk={t * 5.5} mouth="flat" />
      <Pop at={0.5} x={1500} y={330} s={1.1}><BatteryIcon v={1} /></Pop>
      <Ink d="M1370 350 Q1290 350 1226 380" p={ease(t, 0.7, 1.1)} color={ACCENT} width={6} />
    </Sc>
  );
};
const P6 = () => {
  const { t, dur } = useShot();
  const M = ["novembre", "octobre", "septembre", "août", "juillet", "juin", "mai", "avril", "mars"];
  const k = ease(t, 0.35, dur - 0.7, 0, 8);
  const i = Math.round(k);
  return (
    <>
      <Sc z={[1, 1.06]}>
        <G x={760} y={500} s={1.35} r={(k - i) * 8}><Page month={M[i]} w={380} h={330} /></G>
        <G x={1290} y={480} s={1.5}><BatteryIcon v={ease(t, 0.35, dur - 0.7, 1, 92)} /></G>
        <Fade at={0.1}><Ink d="M1090 760 Q760 860 470 740 M470 740 l52 -6 M470 740 l22 48" color={ACCENT} width={9} /></Fade>
      </Sc>
      {[0.4, 0.75, 1.1, 1.45, 1.8].map((a) => <S key={a} at={a} f="page" v={0.22} />)}
    </>
  );
};
const shots: Shot[] = [{ C: P1 }, { n: 2, C: P2, i: "fade" }, { C: P3, i: "cut" }, { C: P4, i: "cut" }, { n: 2, C: P5, i: "fade" }, { C: P6, i: "page" }];
export const TAIL_ACC = 0.6;
export const LongAccroche = () => <Chapter slug="accroche" VO={VO} shots={shots} music="musique-longdep-accroche.mp3" musicVolume={0.08} mutes={[[4, 5]]} tail={TAIL_ACC} keywords={["noir", "rien", "huit", "mois"]} />;
export const ACC_S = chapterSeconds(VO, false, TAIL_ACC);
export { circle };
