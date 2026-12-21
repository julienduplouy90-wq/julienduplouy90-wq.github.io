// Short « La dépression chez les ados » (sous-sujet dépression, série 3, premium calme). Script : vo/ados.txt.
// Arrière-plan calme (demande utilisateur) : pas d'éclats ; entrées en fondu ou pop unique.
import React from "react";
import { ACCENT, Cam, Flash, Ink, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, Clock, G, Head } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, Talk } from "./vkit";
import { People, Phone, timing } from "./voshort";
import { Bubble, ChartDown, Doctor, Door, Moon } from "./vicons";
import { CX, PremiumShort, PTitle, Spot } from "./premium";
import { EndShotP, House, Tear } from "./depkit";
import VO from "../data/ados.vo.json";

const TAIL = 2.8;
const { S, wt } = timing(VO);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);

/** Teen Plume: head + fringe of hair. */
const Ado = (p: React.ComponentProps<typeof Head>) => (
  <g>
    <Head {...p} />
    <Ink d="M-92 -40 q20 -80 92 -62 q70 -10 92 62 q-40 -40 -70 -36 q-30 -10 -50 10 q-30 -20 -64 26" width={7} fill="#222" />
  </g>
);

const S1 = () => {
  const t = useT();
  const tt = wt(0, "tristesse") - 0.2;
  return (
    <>
      <Cam z={tween(t, [0, 3.6], [1.08, 1])}>
        <Spot y={950} r={540} shadowY={1330} />
        <G x={CX} y={950} s={2.8}><Ado eyes="open" brows="worried" mouth="flat" /></G>
        <G x={CX + 120} y={1040 + ease(t, tt, 1) * 120} s={1.5} o={ease(t, tt - 0.4)}><Tear /></G>
        <G x={CX} y={950} o={ease(t, tt + 0.3)}><Ink d="M-320 -320 L320 320 M320 -320 L-320 320" width={20} color={ACCENT} p={ease(t, tt + 0.3, 0.3)} /></G>
      </Cam>
      <Screen>
        <PTitle text="Chez les ados" t={t} at={0} size={140} highlight="ados" />
      </Screen>
      <Sfx at={tt + 0.3} file="scribble.wav" volume={0.4} />
    </>
  );
};

const S2 = () => {
  const t = useT();
  const ti = wt(1, "irritabilite") - 0.2;
  const tc = wt(1, "claquent") - 0.2;
  const open = t < tc ? 1 : tween(t, [tc, tc + 0.15], [1, 0]);
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.05])} shake={t > tc + 0.12 && t < tc + 0.4 ? 9 : 0}>
        <Spot x={330} y={950} r={420} shadowY={1250} />
        <G x={330} y={950} s={2}><Ado eyes="wide" brows="none" mouth="wavy" blush={t > ti ? 1 : 0} /></G>
        {t > ti && <G x={330} y={950} s={2}><Ink d="M-70 -66 L-16 -48 M16 -48 L70 -66" width={9} /></G>}
        <G x={820} y={960} s={1.6}><Door open={open} /></G>
        <G x={820} y={600} s={usePop(tc + 0.12, 8)} r={-8}><Label x={0} y={0} text="CLAC !" size={110} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="de la colère" t={t} size={150} highlight="colère" />
      </Screen>
      <Sfx at={tc + 0.12} file="boom.wav" volume={0.45} />
    </>
  );
};

const S3 = () => {
  const t = useT();
  const ta = wt(2, "amis") - 0.3;
  const away = ease(t, ta, 1);
  return (
    <>
      <Cam z={tween(t, [0, 2.7], [1, 1.05])}>
        <rect x={130} y={560} width={520} height={720} rx={18} fill="#EDE5D6" stroke="#222" strokeWidth={9} />
        <G x={390} y={980} s={1.7}><Ado eyes="open" brows="worried" mouth="flat" /></G>
        <G x={560} y={1060} s={0.8}><Door open={0} /></G>
        <G x={850 + away * 120} y={900} s={1.6} o={1 - away * 0.8}><People /></G>
      </Cam>
      <Screen>
        <PTitle text="on s'enferme" t={t} size={150} highlight="enferme" />
      </Screen>
      <Sfx at={0.3} file="click.wav" volume={0.4} />
      <Sfx at={ta} file="whoosh.wav" volume={0.3} />
    </>
  );
};

const S4 = () => {
  const t = useT();
  const tn = wt(3, "notes") - 0.2;
  const tr = wt(3, "rien") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.3], [1, 1.05])}>
        <Spot y={800} r={420} shadowY={1040} />
        <G x={CX} y={800} s={2.2}><ChartDown p={ease(t, tn, 0.8)} /></G>
        <G x={CX} y={1300} s={usePop(tr, 9)}><Label x={0} y={0} text="envie de rien" size={96} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="les notes baissent" t={t} size={125} highlight="baissent" />
      </Screen>
      <Sfx at={tn} file="deflate.wav" volume={0.4} />
    </>
  );
};

const S5 = () => {
  const t = useT();
  const tt = wt(4, "trop") - 0.2;
  const tp = wt(4, "plus") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3], [1, 1.05])}>
        <G x={CX} y={620} s={1.3}><Moon /></G>
        <G x={300} y={1000} s={usePop(tt, 9)}><Clock time="14:00" /></G>
        <Label x={300} y={1200} text="trop" size={80} o={ease(t, tt)} />
        <G x={790} y={1000} s={usePop(tp, 9)}><Clock time="04:00" red /></G>
        <Label x={790} y={1200} text="presque plus" size={80} color={ACCENT} o={ease(t, tp)} />
      </Cam>
      <Screen>
        <PTitle text="le sommeil déraille" t={t} size={125} highlight="sommeil" />
      </Screen>
      <Sfx at={tt} file="tick.wav" volume={0.3} />
      <Sfx at={tp} file="tick.wav" volume={0.3} />
    </>
  );
};

const S6 = () => {
  const t = useT();
  const td = wt(5, "deux") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1, 1.05])}>
        <Spot y={820} r={440} shadowY={1060} />
        <G x={CX} y={820} s={2.3}><Calendar marks={Math.floor(tween(t, [0.3, td + 0.5], [0, 6.99]))} /></G>
        <G x={CX} y={1300} s={usePop(td, 9)}><Label x={0} y={0} text="+ de 2 semaines" size={100} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="quand ça dure" t={t} size={145} highlight="dure" />
      </Screen>
      <Sfx at={td} file="ding2.wav" volume={0.4} />
    </>
  );
};

const S7 = () => {
  const t = useT();
  const ta = wt(6, "age") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.3], [1.08, 1])}>
        <G x={CX} y={620} s={usePop(ta, 9)}><Bubble text="« c'est l'âge, ça va passer »" w={820} size={62} tail={1} /></G>
        <Spot x={330} y={1060} r={380} shadowY={1330} />
        <G x={330} y={1060} s={1.9}><Ado eyes="open" brows="worried" mouth="flat" /></G>
        <G x={800} y={1000} s={2}><Head eyes="closed" brows="relaxed" mouth="smile" /></G>
      </Cam>
      <Screen>
        <PTitle text="LE PIÈGE" t={t} at={0} size={180} color={ACCENT} />
        <Flash t={t} at={0} strength={0.4} />
      </Screen>
      <Sfx at={0} file="boom.wav" volume={0.45} />
      <Sfx at={ta} file="pop.wav" volume={0.4} />
    </>
  );
};

const S8 = () => {
  const t = useT();
  const td = wt(7, "demander") - 0.2;
  const tj = wt(7, "juger") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 4], [1, 1.05])}>
        <Spot x={300} y={1000} r={360} shadowY={1240} />
        <Spot x={790} y={1000} r={360} shadowY={1240} />
        <G x={300} y={1000} s={1.7}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
        <G x={790} y={1000} s={1.7}><Ado eyes="open" brows="worried" mouth="flat" look={[-12, 0]} /></G>
        <G x={CX} y={680} s={usePop(td, 9) * 1.3}><Talk /></G>
        <G x={CX} y={1330} o={ease(t, tj)}><Label x={0} y={0} text="sans juger" size={90} color={ACCENT} /></G>
      </Cam>
      <Screen>
        <PTitle text="écouter" t={t} size={160} highlight="écouter" />
      </Screen>
      <Sfx at={td} file="pop.wav" volume={0.35} />
      <Sfx at={tj} file="chime.wav" volume={0.35} />
    </>
  );
};

const S9 = () => {
  const t = useT();
  const items = [
    { w: "medecin", label: "médecin", x: 220, I: () => <Doctor /> },
    { w: "infirmiere", label: "infirmière scolaire", x: 540, I: () => <Doctor /> },
    { w: "maison", label: "Maison des ados", x: 860, I: () => <G s={0.75}><House /></G> },
  ].map((i) => ({ ...i, at: wt(8, i.w) - 0.2 }));
  return (
    <>
      <Cam z={tween(t, [0, 3.8], [1, 1.04])}>
        {items.map((it, i) => (
          <G key={i}>
            <G x={it.x} y={i === 1 ? 1050 : 820} s={usePop(it.at, 9) * 1.2}><it.I /></G>
            <Label x={it.x} y={i === 1 ? 1260 : 1030} text={it.label} size={58} o={ease(t, it.at + 0.1)} color={i === 2 ? ACCENT : undefined} />
          </G>
        ))}
      </Cam>
      <Screen>
        <PTitle text="qui peut aider" t={t} size={145} />
      </Screen>
      {items.map((it, i) => (
        <Sfx key={i} at={it.at} file={`ding${i + 1}.wav`} volume={0.4} />
      ))}
    </>
  );
};

const S10 = () => {
  const t = useT();
  const tf = wt(9, "fil") - 0.2;
  const tg = wt(9, "gratuitement") - 0.3;
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.04])}>
        <Spot y={900} r={460} shadowY={1180} />
        <G x={CX} y={900} s={1.6 * usePop(tf, 9)}>
          <Phone>
            <text y={-70} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={30} fill="#222">Fil Santé</text>
            <text y={-30} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={30} fill="#222">Jeunes</text>
            <text y={40} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={44} fill={ACCENT}>0 800</text>
            <text y={95} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={44} fill={ACCENT}>235 236</text>
          </Phone>
        </G>
        <G x={CX} y={1330} o={ease(t, tg)}><Label x={0} y={0} text="gratuit · anonyme" size={86} /></G>
      </Cam>
      <Screen>
        <PTitle text="en parler" t={t} size={150} highlight="parler" />
      </Screen>
      <Sfx at={tf} file="pop2.wav" volume={0.4} />
    </>
  );
};

const S11 = () => <EndShotP duration={VO.duration} start={S[10].start} tq={wt(10, "colere") - 0.1} seed="ad11" />;

export const ADOS_SECONDS = VO.duration + TAIL;
export const ShortAdos = () => (
  <PremiumShort
    VO={VO}
    voice="vo-ados.mp3"
    music="musique-short-bipolaire.mp3"
    tail={TAIL}
    keywords={["ados", "tristesse", "irritabilite", "claquent", "chambre", "amis", "notes", "rien", "sommeil", "semaines", "piege", "age", "ecouter", "juger", "medecin", "infirmiere", "maison", "anonymement"]}
    shots={[
      { C: S1, r: "circle" }, { C: S2, r: "corner" }, { C: S3, r: "bottom" }, { C: S4, r: "diag" }, { C: S5, r: "top" }, { C: S6, r: "corner" },
      { C: S7, r: "circle" }, { C: S8, r: "bottom" }, { C: S9, r: "diag" }, { C: S10, r: "top" }, { C: S11, r: "circle" },
    ]}
  />
);
