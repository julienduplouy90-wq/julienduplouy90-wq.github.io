// Trois Shorts-histoires verticaux « post-partum » (moteur ViralShort), dessinés exprès en 9:16 : aucun plan recadré de la vidéo longue.
// 1 « Le message de 3 h du matin » · 2 « Le premier sourire » · 3 « La question que personne ne pose ».
// Une phrase de voix = un plan ; A et B ne diffèrent que par le plan 1 (hook). Plan 1 complet dès l'image 0 (c'est aussi l'image de fin).
// Seul texte dessiné : celui des SMS, dans le téléphone (écart validé). Sinon des images, « ? » et « … ».
import React from "react";
import { AbsoluteFill, random, Sequence, spring, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { Cam, tween, useT } from "../film2/kit2";
import { G } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { ChartDown } from "../short/vicons";
import { Mark, VOData } from "../short/voshort";
import { Spot } from "../short/premium";
import { Reveal, ViralShort, viralSeconds } from "../short/viral";
import { Bebe, BLEU_CLAIR, Calendrier, Couffin, FaceP, Gateau, GRIS_CASE, MereSil, Pers, PetitNuage, Stylo, TableLanger, Tele, typing } from "./kit";
import {
  ACCENT, BulleQ, Carrelage, Chaise, Coeur, GREY, Gris, Horloge, Ink, INK, LitS, Lueur, Lune, msgsHeight, MsgS, Nuit, NuitFond, NUIT_BG, Oeil, PAPER,
  BasPapier, NuageSoleil, Pansement, Paroles, Pese, PhoneS, Pouce, VERT, VERT_F,
} from "./kitS";
import VMA from "../data/ppmessage-a.vo.json";
import VMB from "../data/ppmessage-b.vo.json";
import VSA from "../data/ppsourire-a.vo.json";
import VSB from "../data/ppsourire-b.vo.json";
import VQA from "../data/ppquestion-a.vo.json";
import VQB from "../data/ppquestion-b.vo.json";

type Plan = { C: React.FC; r: Reveal };
/** Nuage gris qui pleut → nuage blanc avec soleil (fondu : PetitNuage ne mélange pas gris et soleil). */
const Nuage2 = ({ k }: { k: number }) => (
  <>
    <g opacity={1 - k}><PetitNuage gris={1.9} /></g>
    {k > 0 && <g opacity={k}><NuageSoleil /></g>}
  </>
);
const ease = (t: number, a: number, d = 0.4) => tween(t, [a, a + d], [0, 1]);
/** Ressort 0 → 1 (avec rebond) à partir de `a` secondes, sans hook (utilisable dans une boucle). */
const sp = (t: number, a: number, damping = 10) => spring({ frame: Math.round((t - a) * 30), fps: 30, config: { damping, stiffness: 180 } });
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9'-]/g, "");
/** Instant local (s, dans le plan i) du mot w ; nth = -1 → dernière occurrence. Erreur claire si absent. */
const mot = (VO: VOData, i: number, w: string, nth = 0) => {
  const s = VO.sentences[i];
  const hits = s.words.filter((x) => norm(x.word).includes(norm(w)));
  if (!hits.length) throw new Error(`« ${w} » absent de la phrase ${i + 1} : ${s.text}`);
  const h = nth < 0 ? hits[hits.length - 1] : hits[Math.min(nth, hits.length - 1)];
  return h.start - (i === 0 ? 0 : s.start);
};
/** Fin locale de la phrase i. */
const finPhrase = (VO: VOData, i: number) => VO.sentences[i].end - (i === 0 ? 0 : VO.sentences[i].start);
/** Bruitages de frappe : un « touche » tous les 2 caractères. */
const Frappe = ({ at, n, cps, v = 0.22 }: { at: number; n: number; cps: number; v?: number }) => (
  <>{Array.from({ length: Math.ceil(n / 2) }, (_, k) => <Sfx key={k} at={at + (k * 2) / cps} file="touche.wav" volume={v} />)}</>
);
const Efface = ({ at, n, cps }: { at: number; n: number; cps: number }) => (
  <>{Array.from({ length: Math.ceil(n / 3) }, (_, k) => <Sfx key={k} at={at + (k * 3) / cps} file="efface.wav" volume={0.22} />)}</>
);

// =====================================================================================
// SHORT 1 · « Le message de 3 h du matin »
// =====================================================================================
const SARAH1 = "Tu dois être sur\nun petit nuage !";
const MENSONGE = "On est trop\nheureux.";
const VRAI = "Et toi, comment\ntu vas ? Vraiment.";
const REPONSE = "Personne ne me\nl'avait demandé.";
const ANCIENS: MsgS[] = [{ txt: SARAH1, o: 0.42 }, { txt: MENSONGE, me: true, o: 0.42 }, { sep: true, o: 0.6 }];
const PH = { x: 540, y: 900, s: 1.0 };

/** Le téléphone posé sur le carrelage, la nuit, avec le mensonge envoyé (plan 1 et dernier plan). crack = la fissure « c'était faux ». */
const TelSol = ({ crack = 0 }: { crack?: number }) => (
  <>
    <NuitFond />
    <Carrelage x0={-300} x1={1400} y0={-300} y1={2300} step={150} color="#2e3554" w={4} />
    <Lueur x={540} y={880} r={760} id="lusol" />
    <G x={PH.x} y={PH.y} s={PH.s} r={-4}>
      <PhoneS id="phsol" msgs={[{ txt: SARAH1 }, { txt: MENSONGE, me: true }]} draft="" />
      {crack > 0 && <Ink d="M-70 -124 l40 30 l-14 26 l52 18 l-10 30 l60 -2 l30 34 l60 -14 l40 30" p={crack} color={ACCENT} width={8} />}
    </G>
  </>
);
/** Téléphone en main, plein écran (nuit ou jour). */
const TelMain = ({ night = true, children, thumb, press = 0 }: { night?: boolean; children: React.ReactNode; thumb?: boolean; press?: number }) => (
  <>
    {night ? <><NuitFond /><Lueur x={540} y={900} r={720} id="lumain" /></> : <Spot x={540} y={900} r={640} />}
    <G x={PH.x} y={PH.y} s={PH.s}>{children}</G>
    {thumb && <G x={690} y={1296} s={0.78}><Pouce press={press} /></G>}
  </>
);
const appui = (t: number, a: number, b: number) => (t > a && t < b ? Math.abs(Math.sin(t * 22)) : 0);

const buildMessage = (VO: VOData, variant: "A" | "B"): Plan[] => {
  const key = variant === "A" ? mot(VO, 0, "faux") : mot(VO, 0, "mentir");
  // 1. Hook : le mensonge envoyé, la fissure rouge sur la bulle bleue.
  const S1 = () => {
    const t = useT();
    const k = ease(t, key - 0.05, 0.45);
    return (
      <>
        <Cam z={1 + 0.1 * k} cx={540 + 60 * k} cy={960 - 100 * k} shake={t > key && t < key + 0.3 ? 6 : 0}><TelSol crack={k} /></Cam>
        <BasPapier />
        <Sfx at={0} file="vibre.wav" volume={0.35} />
        <Sfx at={key} file="subboom.wav" volume={0.4} />
      </>
    );
  };
  // 2. La salle de bains, 3 h 13 : Clara par terre contre la machine, Noé pleure.
  const S2 = () => {
    const t = useT();
    const pl = mot(VO, 1, "pleure");
    return (
      <>
        <Cam z={tween(t, [0, 4.5], [1, 1.07])} cy={900}>
          <Carrelage x0={60} x1={1020} y0={380} y1={1250} step={112} />
          <Ink d="M40 1250 H1040" width={9} />
          <G x={835} y={560}><Horloge h={3} m={13} r={78} /></G>
          <G x={250} y={1250} s={0.95}><MachineS /></G>
          <Pers who="clara" x={520} y={800} s={1.25} floor arms="cradle" baby={t > pl - 0.2 ? "pleure" : "calme"} brows="worried" mouth="flat" messy={1} look={[6, 8]} slump={0.3} />
          <G x={880} y={1232} r={-6}><rect x={-46} y={-14} width={92} height={28} rx={8} fill={INK} /><rect x={-38} y={-9} width={76} height={18} rx={5} fill="#fff1d6" /></G>
          <Nuit o={0.82} x={560} y={950} r={600} />
        </Cam>
        <BasPapier />
        <Sfx at={0} file="nuit.wav" volume={0.3} />
        <Sfx at={pl} file="babyphone.wav" volume={0.35} />
      </>
    );
  };
  // 3. Un message arrive : l'écran s'allume, « Tu dois être sur un petit nuage ! »
  const S3 = () => {
    const t = useT();
    const a = mot(VO, 2, "arrive");
    const on = t > a - 0.05;
    const buzz = t > a - 0.05 && t < a + 0.6 ? Math.sin(t * 70) * 2.2 : 0;
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.04])}>
          <TelMain>
            <g transform={`rotate(${buzz})`}><PhoneS id="ph3" lit={on ? 1 : 0.2} msgs={on ? [{ txt: SARAH1, pop: sp(t, a) }] : []} /></g>
          </TelMain>
        </Cam>
        <BasPapier />
        <Sfx at={a - 0.05} file="vibre.wav" volume={0.45} />
        <Sfx at={a} file="pop.wav" volume={0.25} />
      </>
    );
  };
  // 4. Elle tape « Je n'en peux plus. »
  const S4 = () => {
    const t = useT();
    const txt = "Je n'en peux plus.";
    const cps = 20;
    return (
      <>
        <Cam z={tween(t, [0, 1.2], [1.02, 1.07])} cy={980}>
          <TelMain thumb press={appui(t, 0.05, 0.05 + txt.length / cps)}><PhoneS id="ph4" msgs={[{ txt: SARAH1 }]} draft={typing(t, txt, 0.05, cps)} /></TelMain>
        </Cam>
        <BasPapier />
        <Frappe at={0.05} n={txt.length} cps={cps} />
      </>
    );
  };
  // 5. Elle efface, écrit « On est trop heureux. », envoyé.
  const S5 = () => {
    const t = useT();
    const e = mot(VO, 4, "efface"), w = mot(VO, 4, "ecrit") + 0.3, s = mot(VO, 4, "envoye");
    const A = "Je n'en peux plus.", B = "On est trop heureux.";
    const cps = Math.max(16, B.length / Math.max(0.6, s - w - 0.35));
    const draft = t >= s ? "" : t < w ? typing(t, A, -9, 99, e, 24) : typing(t, B, w, cps);
    const sent = t >= s;
    return (
      <>
        <Cam z={tween(t, [0, 4], [1.03, 1.08])} cy={960}>
          <TelMain thumb press={appui(t, w, w + B.length / cps) || (t > s - 0.12 && t < s + 0.05 ? 1 : 0)}>
            <PhoneS id="ph5" msgs={[{ txt: SARAH1 }, ...(sent ? [{ txt: MENSONGE, me: true, pop: sp(t, s) }] : [])]} draft={draft} send={t > s && t < s + 0.35 ? 1 : 0} />
          </TelMain>
        </Cam>
        <BasPapier />
        <Efface at={e} n={A.length} cps={24} />
        <Frappe at={w} n={B.length} cps={cps} />
        <Sfx at={s} file="envoi.wav" volume={0.5} />
      </>
    );
  };
  // 6. Pourquoi mentir ? Les proches répètent « heureuse » (bulles-cœurs), le nuage rose devient gris et pleut.
  const S6 = () => {
    const t = useT();
    const r = mot(VO, 5, "repete"), h = mot(VO, 5, "heureuse"), p = mot(VO, 5, "pas", -1);
    const gris = ease(t, p - 0.15, 0.7) * 1.8;
    const who = [
      { w: "mere" as const, hx: 190, hy: 860, bx: 245, by: 640, tail: -1, at: r - 0.1, s: 0.8 },
      { w: "oncle" as const, hx: 890, hy: 860, bx: 835, by: 640, tail: 1, at: r + 0.35, s: 0.92 },
      { w: "voisine" as const, hx: 890, hy: 1290, bx: 820, by: 1075, tail: 1, at: h - 0.1, s: 1.05 },
    ];
    return (
      <>
        <Cam z={tween(t, [0, 5.8], [1, 1.06])}>
          <Spot y={1050} r={430} shadowY={1410} />
          <G x={540} y={540} s={1.0}><PetitNuage gris={gris} /></G>
          <Pers who="clara" x={500} y={880} s={1.1} arms="cradle" baby="calme" brows="worried" mouth={t < p ? "fake" : "flat"} messy={1} look={[0, -6]} />
          {who.map((o) => (
            <g key={o.w}>
              <G x={o.hx} y={o.hy} s={0.85 * sp(t, o.at - 0.15, 12)}><FaceP who={o.w} mouth="smile" brows="relaxed" look={[o.hx < 540 ? 8 : -8, 0]} /></G>
              <G x={o.bx} y={o.by} s={o.s * 0.82 * sp(t, o.at)}><BulleQ q={false} w={230} tail={o.tail}><Coeur s={0.75} color="#e58aa0" /></BulleQ></G>
            </g>
          ))}
        </Cam>
        {who.map((o) => <Sfx key={o.w} at={o.at} file="pop2.wav" volume={0.25} />)}
        <Sfx at={p - 0.1} file="deflate.wav" volume={0.4} />
      </>
    );
  };
  // 7. Ça a un nom : six mamans, une s'allume.
  const S7 = () => {
    const t = useT();
    const d = mot(VO, 6, "depression"), six = mot(VO, 6, "six");
    return (
      <>
        <Cam z={tween(t, [0, 4.6], [1, 1.05])}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const lit = i === 4 && t > six;
            return (
              <G key={i} x={150 + (i % 3) * 290} y={820 + Math.floor(i / 3) * 500} s={1.3 * sp(t, d - 0.3 + i * 0.1, 13) * (lit ? 1 + 0.08 * sp(t, six, 8) : 1)}>
                <MereSil lit={lit ? 1 : 0} />
              </G>
            );
          })}
        </Cam>
        <Sfx at={d - 0.3} file="whoosh.wav" volume={0.2} />
        <Sfx at={six} file="ding.wav" volume={0.4} />
      </>
    );
  };
  // 8. Un an plus tard : le gâteau à une bougie, puis Sarah et son nouveau-né.
  const S8 = () => {
    const t = useT();
    const sa = mot(VO, 7, "amie");
    return (
      <>
        <Cam z={tween(t, [0, 2.6], [1.05, 1])}>
          <G x={300} y={640} s={1.05 * sp(t, 0, 12)}><Gateau /></G>
          <G x={880} y={500} s={0.8}><Ink d="M-46 0 a46 46 0 1 0 92 0 a46 46 0 1 0 -92 0 M0 -74 v-30 M0 74 v30 M-74 0 h-30 M74 0 h30 M-52 -52 l-22 -22 M52 52 l22 22 M52 -52 l22 -22 M-52 52 l-22 22" width={8} fill="#F2C14E" /></G>
          <G x={660} y={930} s={sp(t, sa - 0.1, 12)}><Pers who="sarah" s={1.0} arms="cradle" baby="dort" brows="relaxed" mouth="smile" look={[4, 8]} /></G>
        </Cam>
        <Sfx at={0.1} file="sparkle.wav" volume={0.25} />
        <Sfx at={sa - 0.1} file="pop.wav" volume={0.3} />
      </>
    );
  };
  // 9. Le jour, même téléphone : l'ancien mensonge en haut ; elle tape « Tu dois être tellement heureuse… » puis efface.
  const S9 = () => {
    const t = useT();
    const a = mot(VO, 8, "taper") + 0.25, e = mot(VO, 8, "efface");
    const txt = "Tu dois être tellement heureuse…";
    const cps = Math.max(16, txt.length / Math.max(0.8, e - a - 0.3));
    return (
      <>
        <Cam z={tween(t, [0, 4.5], [1.02, 1.07])} cy={980}>
          <TelMain night={false} thumb press={appui(t, a, a + txt.length / cps)}>
            <PhoneS id="ph9" time="14:02" msgs={ANCIENS} draft={typing(t, txt, a, cps, e, 30)} />
          </TelMain>
        </Cam>
        <Frappe at={a} n={txt.length} cps={cps} />
        <Efface at={e} n={txt.length} cps={30} />
      </>
    );
  };
  // 10. Elle écrit « Et toi, comment tu vas ? Vraiment. », envoie ; trois petits points.
  const S10 = () => {
    const t = useT();
    const a = mot(VO, 9, "ecrit") + 0.3, s = finPhrase(VO, 9) + 0.05;
    const txt = "Et toi, comment tu vas ? Vraiment.";
    const cps = Math.max(16, txt.length / Math.max(0.8, s - a - 0.2));
    const sent = t >= s;
    const msgs: MsgS[] = [...ANCIENS, ...(sent ? [{ txt: VRAI, me: true, pop: sp(t, s) }] : [])];
    const sc = sent ? ease(t, s, 0.4) * Math.max(0, msgsHeight(msgs) + 90 - 600) : 0;
    return (
      <>
        <Cam z={tween(t, [0, 4], [1.02, 1.06])} cy={980}>
          <TelMain night={false} thumb={!sent || t < s + 0.2} press={appui(t, a, a + txt.length / cps)}>
            <PhoneS id="ph10" time="14:03" msgs={msgs} draft={sent ? "" : typing(t, txt, a, cps)} dots={t > s + 0.5} scroll={sc} send={t > s && t < s + 0.35 ? 1 : 0} />
          </TelMain>
        </Cam>
        <Frappe at={a} n={txt.length} cps={cps} />
        <Sfx at={s} file="envoi.wav" volume={0.5} />
      </>
    );
  };
  // 11. « Personne ne me l'avait demandé. »
  const S11 = () => {
    const t = useT();
    const msgs: MsgS[] = [...ANCIENS, { txt: VRAI, me: true }, { txt: REPONSE, pop: sp(t, 0.12, 11) }];
    const sc0 = Math.max(0, msgsHeight([...ANCIENS, { txt: VRAI, me: true }]) + 90 - 600);
    const sc = sc0 + ease(t, 0.1, 0.35) * (Math.max(0, msgsHeight(msgs) - 600) - sc0);
    return (
      <>
        <Cam z={tween(t, [0, 2.2], [1.0, 1.1])} cy={940}>
          <TelMain night={false}><PhoneS id="ph11" time="14:05" msgs={msgs} draft="" scroll={sc} /></TelMain>
        </Cam>
        <Sfx at={0.1} file="ding.wav" volume={0.45} />
      </>
    );
  };
  // 12. Retour au téléphone sur le carrelage : la boucle se referme sur la première image.
  const S12 = () => {
    const t = useT();
    const d = finPhrase(VO, 11) + 0.3;
    const k = 1 - tween(t, [0, d - 0.1], [0, 1]);
    return (
      <><Cam z={1 + 0.1 * k} cx={540 + 60 * k} cy={960 - 100 * k}><TelSol /></Cam><BasPapier /></>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "circle" }, { C: S4, r: "diag" }, { C: S5, r: "corner" }, { C: S6, r: "top" },
    { C: S7, r: "bottom" }, { C: S8, r: "corner" }, { C: S9, r: "circle" }, { C: S10, r: "diag" }, { C: S11, r: "top" }, { C: S12, r: "circle" },
  ];
};
/** Machine à laver (repère : bas à y = 0), hublot sombre de nuit. */
const MachineS = () => (
  <g>
    <Ink d="M-170 -400 h340 v400 h-340 z M-170 -330 h340 M-130 -366 h80 M100 -366 a14 14 0 1 0 0.1 0" width={9} fill="#F3EEE4" />
    <Ink d="M-120 -170 a120 120 0 1 0 240 0 a120 120 0 1 0 -240 0 M-90 -170 a90 90 0 1 0 180 0 a90 90 0 1 0 -180 0" width={9} fill="#dfe8ee" />
  </g>
);

// =====================================================================================
// SHORT 2 · « Le premier sourire »
// =====================================================================================
/** Très gros plan : le visage de Clara penché, Noé en dessous (plan 1, 11 et 12). */
const Visage = ({ mouth = "flat" as React.ComponentProps<typeof FaceP>["mouth"], bebe = "sourit" as React.ComponentProps<typeof Bebe>["mood"], brows = "none" as React.ComponentProps<typeof FaceP>["brows"], tear = 0 }) => (
  <>
    <Chaud />
    <G x={540} y={650} s={1.4}><FaceP who="clara" mouth={mouth} brows={brows} look={[0, 12]} messy={0.5} tear={tear} /></G>
    <G x={600} y={1160} s={2.3}><Bebe mood={bebe} />{[-78, -22].map((x) => <circle key={x} cx={x} cy={8} r={9} fill="#f2a3b3" opacity={0.8} />)}</G>
  </>
);
/** Lumière chaude (jaune et rose) : c'est elle qui disparaît quand la couleur s'en va. */
const Chaud = () => (
  <g>
    <defs><radialGradient id="chaud"><stop offset="0%" stopColor="#F7D27A" stopOpacity={0.75} /><stop offset="55%" stopColor="#F4C4CF" stopOpacity={0.35} /><stop offset="100%" stopColor="#F4C4CF" stopOpacity={0} /></radialGradient></defs>
    <circle cx={560} cy={900} r={620} fill="url(#chaud)" />
  </g>
);
const buildSourire = (VO: VOData, variant: "A" | "B"): Plan[] => {
  const key = variant === "A" ? mot(VO, 0, "rien") : mot(VO, 0, "vide");
  // 1. Hook : Noé sourit ; au mot clé, la couleur s'en va.
  const S1 = () => {
    const t = useT();
    return (
      <>
        <Gris k={ease(t, key - 0.1, 0.5)}><Cam z={tween(t, [0, 3.2], [1, 1.06])} cy={900}><Visage /></Cam></Gris>
        <Sfx at={0} file="boite.wav" volume={0.4} />
        <Sfx at={key - 0.1} file="plongee.wav" volume={0.35} />
      </>
    );
  };
  // 2. Le premier sourire : Clara penchée sur la table à langer (plongée), les cœurs de « tous les parents ».
  const S2 = () => {
    const t = useT();
    const a = mot(VO, 1, "attendent");
    return (
      <>
        <Cam z={tween(t, [0, 3.7], [1.08, 1])} cy={950}>
          <Spot y={1060} r={480} shadowY={1410} />
          <Pers who="clara" x={600} y={800} s={1.2} arms="reach" brows="relaxed" mouth="flat" look={[-6, 10]} slump={0.5} />
          <G x={540} y={1080}><TableLanger /></G>
          <G x={560} y={1010} s={1.25}><Bebe mood="sourit" /></G>
          {[0, 1, 2, 3, 4].map((i) => {
            const k = ease(t, a - 0.4 + i * 0.18, 1.6);
            return k > 0 && <G key={i} x={170 + i * 185} y={720 - 260 * k + (i % 2) * 60} s={0.42 + 0.1 * (i % 3)} o={Math.min(1, k * 4) * (1 - k * 0.7)}><Coeur color="#e58aa0" /></G>;
          })}
        </Cam>
        <Sfx at={0.1} file="boite.wav" volume={0.3} />
        <Sfx at={a - 0.3} file="sparkle.wav" volume={0.25} />
      </>
    );
  };
  // 3. Et Clara ne ressent rien : gros plan, la couleur part, le son passe sous l'eau.
  const S3 = () => {
    const t = useT();
    const r = mot(VO, 2, "rien");
    return (
      <>
        <Gris k={ease(t, r - 0.1, 0.7)}>
          <Cam z={tween(t, [0, 2.3], [1, 1.1])} cy={880}>
            <Spot y={1000} r={520} />
            <G x={540} y={780} s={2.0}><FaceP who="clara" mouth="flat" look={[0, 10]} messy={0.5} /></G>
            <G x={560} y={1330} s={1.3}><Bebe mood="sourit" /></G>
          </Cam>
        </Gris>
        <Sfx at={r - 0.1} file="plongee.wav" volume={0.45} />
      </>
    );
  };
  // 4. Pas de joie (le cœur se dégonfle), un vide (trou en pointillés), puis la honte (mains sur le visage, vague d'encre).
  const S4 = () => {
    const t = useT();
    const j = mot(VO, 3, "joie"), v = mot(VO, 3, "vide"), h = mot(VO, 3, "honte");
    const heart = 1 - ease(t, j, 0.5);
    const wave = ease(t, h - 0.1, 0.9);
    return (
      <>
        <Gris k={1}>
          <Cam z={tween(t, [0, 3.8], [1, 1.06])}>
            <Pers who="clara" x={540} y={630} s={1.35} arms={t > h ? "face" : "down"} brows="worried" mouth="flat" messy={1} blush={t > h ? 1 : 0} />
            {heart > 0.02 && <G x={540} y={900} s={0.75 * heart + 0.05}><Coeur /></G>}
            {t > v - 0.1 && <G x={540} y={900} s={sp(t, v - 0.1, 14)}><circle r={80} fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeDasharray="14 10" /></G>}
            <path d={`M60 ${1430 - 260 * wave} q120 -40 240 0 t240 0 t240 0 t240 0 V1430 H60 z`} fill={INK} opacity={0.85 * wave} />
          </Cam>
        </Gris>
        <Sfx at={j} file="deflate.wav" volume={0.35} />
        <Sfx at={v - 0.1} file="heartbeat.wav" volume={0.35} />
        <Sfx at={h - 0.1} file="drone.wav" volume={0.2} />
      </>
    );
  };
  // 5. « Qu'est-ce qui ne va pas chez moi ? » : des « ? » qui tournent autour de sa tête.
  const S5 = () => {
    const t = useT();
    return (
      <>
        <Gris k={1}>
          <Cam z={tween(t, [0, 1.6], [1.05, 1.12])} shake={3}>
            <G x={540} y={900} s={1.55}><FaceP who="clara" eyes="wide" brows="worried" mouth="wavy" messy={1} sweat={1} /></G>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = (i / 6) * Math.PI * 2 + t * 1.6;
              return <G key={i} x={540 + Math.cos(a) * 340} y={900 + Math.sin(a) * 380} s={(0.9 + 0.25 * (i % 3)) * sp(t, i * 0.08, 12)} r={Math.sin(a) * 15}><Mark text="?" size={150} color={INK} /></G>;
            })}
          </Cam>
        </Gris>
        <Sfx at={0} file="murmure.wav" volume={0.3} />
      </>
    );
  };
  // 6. Retour en arrière, 3e jour : larmes devant la télé ; « c'est le baby blues » : un petit nuage qui passe.
  const S6 = () => {
    const t = useT();
    const d = mot(VO, 5, "dit"), ps = mot(VO, 5, "passe", -1);
    const nx = 700 + 520 * ease(t, ps - 0.2, 1.4);
    return (
      <>
        <Gris k={0.3}>
          <Cam z={tween(t, [0, 5.4], [1, 1.05])}>
            <g transform="rotate(-2 540 900)">
              <rect x={110} y={420} width={860} height={980} rx={20} fill="#fbf6ec" stroke={INK} strokeWidth={8} />
              <rect x={140} y={450} width={800} height={920} rx={10} fill="none" stroke={GREY} strokeWidth={3} strokeDasharray="12 10" />
              <G x={690} y={650} s={0.7}><Tele><G x={0} y={0} s={1.4}><Ink d="M-46 0 a46 46 0 1 0 92 0 a46 46 0 1 0 -92 0" width={8} fill="#F2C14E" /></G></Tele></G>
              <Pers who="clara" x={340} y={760} s={0.95} sit arms="down" brows="worried" mouth="cry" tear={1} messy={0.6}><Chaise /></Pers>
              <G x={740} y={1170} s={0.7}><Couffin><Bebe mood="dort" /></Couffin></G>
              {t > d - 0.2 && <G x={830} y={950} s={0.6 * sp(t, d - 0.2, 12)}><FaceP who="mere" mouth="smile" brows="relaxed" look={[-8, 0]} /></G>}
              {t > d && <G x={nx} y={540} s={0.45} o={1 - ease(t, ps + 0.6, 0.6)}><PetitNuage gris={0.9} /></G>}
            </g>
          </Cam>
        </Gris>
        <Sfx at={0} file="page.wav" volume={0.35} />
        <Sfx at={d - 0.2} file="pop.wav" volume={0.25} />
        <Sfx at={ps - 0.2} file="whoosh.wav" volume={0.2} />
      </>
    );
  };
  // Calendrier de 5 semaines (35 cases de 108 px) : bleu = baby blues, gris = ce qui dure.
  const C = 108, X0 = -3.5 * C, Y0 = -2.5 * C;
  const cell = (i: number) => [540 + X0 + (i % 7) * C + C / 2, 880 + Y0 + Math.floor(i / 7) * C + C / 2];
  const Cadre2s = ({ p }: { p: number }) => <Ink d={`M${540 + X0 - 4} ${880 + Y0 - 4} h${7 * C + 8} v${2 * C + 8} h${-7 * C - 8} z`} p={p} color={ACCENT} width={11} />;
  // 7. Le baby blues passe en moins de deux semaines : quelques cases bleues qui s'arrêtent ; les 2 semaines encadrées en rouge.
  const S7 = () => {
    const t = useT();
    const dx = mot(VO, 6, "deux");
    const n = Math.floor(11 * ease(t, 0.4, 2.2));
    return (
      <>
        <Cam z={tween(t, [0, 4.8], [1, 1.05])}>
          <G x={540} y={880}><Calendrier n={35} c={C} colorOf={(i) => (i < n ? BLEU_CLAIR : null)} /></G>
          <Cadre2s p={ease(t, dx - 0.1, 0.5)} />
        </Cam>
        {Array.from({ length: 11 }, (_, k) => <Sfx key={k} at={0.4 + (k * 2.2) / 11} file="tick.wav" volume={0.18} />)}
        <Sfx at={dx - 0.1} file="stamp.wav" volume={0.4} />
      </>
    );
  };
  // 8. Clara, elle, en est à cinq semaines : les cases grises dépassent le cadre jusqu'au bout.
  const S8 = () => {
    const t = useT();
    const c5 = mot(VO, 7, "cinq");
    const n = 11 + Math.floor(24 * ease(t, 0.15, c5 + 0.2));
    const [mx, my] = cell(34);
    return (
      <>
        <Cam z={tween(t, [0, 2.8], [1.02, 1.1])} cx={560} cy={960}>
          <G x={540} y={880}><Calendrier n={35} c={C} colorOf={(i) => (i < 11 ? BLEU_CLAIR : i < n ? GRIS_CASE : null)} mark={t > c5 ? 34 : undefined} /></G>
          <Cadre2s p={1} />
          {t > c5 && <G x={mx} y={my} s={0.38 * sp(t, c5, 11)}><FaceP who="clara" mouth="flat" brows="worried" /></G>}
        </Cam>
        {Array.from({ length: 12 }, (_, k) => <Sfx key={k} at={0.15 + (k * (c5 + 0.05)) / 12} file="tick.wav" volume={0.16} />)}
        <Sfx at={c5} file="subboom.wav" volume={0.4} />
      </>
    );
  };
  // 9. Quand ça dure plus de deux semaines ou que ça s'aggrave… et ça se soigne (cœur pansé).
  const S9 = () => {
    const t = useT();
    const du = mot(VO, 8, "dure"), ag = mot(VO, 8, "aggrave"), dp = mot(VO, 8, "depression"), so = mot(VO, 8, "soigne");
    return (
      <>
        <Cam z={tween(t, [0, 6.4], [1, 1.05])}>
          <G x={300} y={620} s={0.5 * sp(t, du - 0.1, 12)}><Calendrier n={35} c={C} colorOf={(i) => (i < 11 ? BLEU_CLAIR : GRIS_CASE)} /><Ink d={`M${X0 - 4} ${Y0 - 4} h${7 * C + 8} v${2 * C + 8} h${-7 * C - 8} z`} color={ACCENT} width={14} /></G>
          <G x={790} y={630} s={1.0 * sp(t, ag - 0.1, 12)}><ChartDown /></G>
          <G x={540} y={950} s={1.0 * sp(t, dp - 0.1, 12)}><Nuage2 k={ease(t, so, 0.7)} /></G>
          {t > so - 0.1 && <G x={540} y={1260} s={1.3 * sp(t, so - 0.1, 9)}><Coeur /><Pansement /></G>}
        </Cam>
        <Sfx at={du - 0.1} file="pop.wav" volume={0.25} />
        <Sfx at={ag - 0.1} file="pop.wav" volume={0.25} />
        <Sfx at={dp - 0.1} file="deflate.wav" volume={0.25} />
        <Sfx at={so - 0.1} file="chime.wav" volume={0.4} />
      </>
    );
  };
  // 10. Clara en a parlé (bulle de paroles), elle a été suivie (Anne, cœur).
  const S10 = () => {
    const t = useT();
    const pa = mot(VO, 9, "parle"), su = mot(VO, 9, "suivie");
    return (
      <>
        <Cam z={tween(t, [0, 3], [1, 1.05])}>
          <Spot y={1050} r={520} shadowY={1340} />
          <Pers who="clara" x={290} y={790} s={1.15} sit arms="down" brows="worried" mouth="o" look={[8, 0]}><Chaise /></Pers>
          <Pers who="anne" x={790} y={790} s={1.15} sit flip arms="pen" brows="relaxed" mouth="smile" look={[-8, 0]}><Chaise /></Pers>
          <G x={330} y={480} s={0.9 * sp(t, pa - 0.2, 12)}><BulleQ q={false} w={320} tail={-1}><Paroles p={ease(t, pa, 1.2)} n={2} w={5} /></BulleQ></G>
          {t > su - 0.1 && <G x={760} y={480} s={0.8 * sp(t, su - 0.1, 12)}><BulleQ q={false} w={220} tail={1}><Coeur s={0.6} /></BulleQ></G>}
        </Cam>
        <Sfx at={pa - 0.2} file="pop.wav" volume={0.25} />
        <Sfx at={pa} file="scribble.wav" volume={0.25} />
        <Sfx at={su - 0.1} file="pop2.wav" volume={0.3} />
      </>
    );
  };
  // 11. Un mois plus tard : même cadrage que le début, encore étouffé ; Noé sourit.
  const S11 = () => {
    const t = useT();
    const so = mot(VO, 10, "sourit");
    return (
      <>
        <Gris k={0.85}><Cam z={tween(t, [0, 2.4], [1.06, 1.02])} cy={900}><Visage bebe={t > so - 0.1 ? "sourit" : "calme"} /></Cam></Gris>
        <Sfx at={0} file="page.wav" volume={0.3} />
        <Sfx at={so - 0.1} file="boite.wav" volume={0.15} />
      </>
    );
  };
  // 12. Et cette fois, elle sent tout : la couleur revient d'un coup, Clara sourit, des cœurs montent.
  const S12 = () => {
    const t = useT();
    const k = 1 - ease(t, 0.05, 0.15);
    return (
      <>
        <Gris k={k}>
          <Cam z={tween(t, [0, 1.8], [1.02, 1])} cy={900}>
            <Visage mouth={t > 0.1 ? "smile" : "flat"} brows={t > 0.1 ? "relaxed" : "none"} tear={t > 0.1 ? 0.5 : 0} />
            {[0, 1, 2].map((i) => {
              const e = ease(t, 0.15 + i * 0.15, 1.3);
              return e > 0 && <G key={i} x={250 + i * 290} y={900 - 300 * e} s={0.5} o={Math.min(1, e * 4) * (1 - e)}><Coeur color="#e58aa0" /></G>;
            })}
          </Cam>
        </Gris>
        <Sfx at={0.05} file="sparkle.wav" volume={0.3} />
      </>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: S2, r: "bottom" }, { C: S3, r: "circle" }, { C: S4, r: "top" }, { C: S5, r: "corner" }, { C: S6, r: "diag" },
    { C: S7, r: "bottom" }, { C: S8, r: "corner" }, { C: S9, r: "top" }, { C: S10, r: "diag" }, { C: S11, r: "circle" }, { C: S12, r: "circle" },
  ];
};

// =====================================================================================
// SHORT 3 · « La question que personne ne pose »
// =====================================================================================
type Ico = "lune" | "pese" | "oeil";
const Icone = ({ i }: { i: Ico }) => (i === "lune" ? <G s={0.55}><Lune /></G> : i === "pese" ? <G s={0.48}><Pese /></G> : <G s={0.62}><Oeil /></G>);
/** Les trois bulles des proches, à leur place finale (tournées vers le couffin). */
const B3: { i: Ico; x: number; y: number; hx: number; hy: number; who: "oncle" | "mere" | "voisine" }[] = [
  { i: "lune", x: 790, y: 500, hx: 190, hy: 480, who: "oncle" },
  { i: "pese", x: 620, y: 740, hx: 900, hy: 780, who: "mere" },
  { i: "oeil", x: 760, y: 980, hx: 190, hy: 1020, who: "voisine" },
];
/** Salon : Clara sur sa chaise, Noé dans le couffin. shrink = Clara qui se fait petite (1 = normale). */
const Salon = ({ shrink = 1, spot = 0, children }: { shrink?: number; spot?: number; children?: React.ReactNode }) => (
  <>
    <Spot x={380} y={1050} r={360 + 80 * spot} shadowY={1310} />
    <G x={790} y={1220} s={0.9}><Couffin><Bebe mood="dort" /></Couffin></G>
    <Ink d="M100 1310 H980" width={6} color={GREY} />
    {children}
    <G x={360} y={1300} s={shrink}><Pers who="clara" y={-540} s={1.15} sit arms="down" brows="worried" mouth="flat" look={[8, 4]}><Chaise /></Pers></G>
  </>
);
const Bulle3 = ({ k, t, at }: { k: number; t: number; at?: number }) => {
  const b = B3[k];
  const fly = at === undefined ? 1 : ease(t, at, 0.3);
  const x = b.hx + (b.x - b.hx) * fly, y = b.hy - 80 + (b.y - b.hy + 80) * fly;
  return <G x={x} y={y} s={0.95 * (at === undefined ? 1 : sp(t, at - 0.05, 12))} r={(1 - fly) * (b.hx < 540 ? -10 : 10)}><BulleQ tail={1}><Icone i={b.i} /></BulleQ></G>;
};
// La tempête de bulles : positions tirées une fois pour toutes (déterministes).
const ICOS: Ico[] = ["lune", "pese", "oeil"];
const STORM = Array.from({ length: 34 }, (_, k) => {
  const a = Math.PI * (1.08 + 0.84 * random(`a${k}`));
  const r = 260 + 420 * random(`r${k}`);
  const side = Math.floor(random(`s${k}`) * 3);
  return {
    i: ICOS[k % 3],
    x: Math.max(560, Math.min(860, 790 + Math.cos(a) * r * 0.8)),
    y: Math.max(430, Math.min(1060, 1140 + Math.sin(a) * r)),
    sx: side === 0 ? -250 : side === 1 ? 1330 : 200 + random(`x${k}`) * 680,
    sy: side === 2 ? -200 : 300 + random(`y${k}`) * 900,
    s: 0.5 + 0.28 * random(`z${k}`),
    rot: (random(`o${k}`) - 0.5) * 24,
    at: 0.15 + (k / 34) ** 0.8 * 3.0,
  };
});
const buildQuestion = (VO: VOData, variant: "A" | "B"): Plan[] => {
  const key = variant === "A" ? mot(VO, 0, "question") : mot(VO, 0, "elle", -1);
  // 1. Hook : la bulle « nuits ? » vise le couffin ; au mot clé, la bulle de Clara, en pointillés, reste vide.
  const S1 = () => {
    const t = useT();
    const q = ease(t, key - 0.1, 0.4);
    return (
      <>
        <Cam z={tween(t, [0, 2.8], [1, 1.05])}>
          <Salon spot={q} />
          <Bulle3 k={0} t={t} />
          {q > 0 && <G x={420} y={470} s={0.85 * (0.8 + 0.2 * q)} o={q}><BulleQ dashed tail={-1} color={GREY}><Coeur s={0.55} color="#c9b8bd" /></BulleQ></G>}
        </Cam>
        <Sfx at={0} file="pop.wav" volume={0.3} />
        <Sfx at={key - 0.1} file="whisper.wav" volume={0.3} />
      </>
    );
  };
  // 2 à 4. Un proche apparaît, sa bulle file vers le couffin, les bulles s'accumulent.
  const Proche = (k: number) => () => {
    const t = useT();
    const b = B3[k];
    return (
      <>
        <Cam z={tween(t, [0, 1.2], [1 + 0.03 * k, 1.05 + 0.03 * k])}>
          <Salon shrink={1 - 0.04 * k}>{B3.slice(0, k).map((_, j) => <Bulle3 key={j} k={j} t={t} />)}</Salon>
          <G x={b.hx} y={b.hy} s={0.72 * sp(t, 0, 12)}><FaceP who={b.who} mouth="o" brows="relaxed" look={[b.hx < 540 ? 9 : -9, 4]} /></G>
          <Bulle3 k={k} t={t} at={0.1} />
        </Cam>
        <Sfx at={0.1} file="pop2.wav" volume={0.35} />
        <Sfx at={0.15} file="whoosh.wav" volume={0.15} />
      </>
    );
  };
  // 5. Des centaines de questions, de toutes les directions, toutes vers le couffin ; Clara se fait petite.
  const S5 = () => {
    const t = useT();
    const el = mot(VO, 4, "elle", -1);
    return (
      <>
        <Cam z={tween(t, [0, 4], [1.04, 1.0])}>
          <Salon shrink={1 - 0.38 * ease(t, 0.3, 3.2)} spot={ease(t, el - 0.2, 0.4)}>
            {B3.map((_, j) => <Bulle3 key={j} k={j} t={t} />)}
            {STORM.map((b, k) => {
              const f = ease(t, b.at, 0.45);
              if (f <= 0) return null;
              return <G key={k} x={b.sx + (b.x - b.sx) * f} y={b.sy + (b.y - b.sy) * f} s={b.s * (0.6 + 0.4 * f)} r={b.rot * f}><BulleQ tail={1}><Icone i={b.i} /></BulleQ></G>;
            })}
          </Salon>
        </Cam>
        {STORM.filter((_, k) => k % 3 === 0).map((b, k) => <Sfx key={k} at={b.at + 0.4} file={k % 2 ? "pop.wav" : "pop2.wav"} volume={0.14} />)}
      </>
    );
  };
  // 6. Trois mini-plans : elle ne dort plus, elle a peur tout le temps, plus de joie.
  const S6 = () => {
    const t = useT();
    const pe = mot(VO, 5, "peur"), jo = mot(VO, 5, "joie");
    const Panneau = ({ y, at, dark, id, children }: { y: number; at: number; dark?: boolean; id: string; children: React.ReactNode }) => {
      const k = sp(t, at, 14);
      return (
        <g opacity={Math.min(1, k * 2)} transform={`translate(540 ${y}) scale(${0.9 + 0.1 * k}) translate(-540 ${-y})`}>
          <defs><clipPath id={id}><rect x={110} y={y - 150} width={860} height={300} rx={30} /></clipPath></defs>
          <rect x={110} y={y - 150} width={860} height={300} rx={30} fill={dark ? NUIT_BG : "#fbf6ec"} />
          <g clipPath={`url(#${id})`}>{children}</g>
          <rect x={110} y={y - 150} width={860} height={300} rx={30} fill="none" stroke={INK} strokeWidth={8} />
        </g>
      );
    };
    return (
      <>
        <Cam z={tween(t, [0, 7], [1, 1.04])}>
          <Panneau y={570} at={0} dark id="pn1">
            <G x={470} y={650} s={0.8}><LitS w={560} /></G>
            <G x={330} y={585} s={0.55} r={-80}><FaceP who="clara" eyes="wide" brows="worried" mouth="flat" messy={1} /></G>
            <Ink d="M330 640 q120 -50 360 -20 v20 h-360 z" width={6} fill="#cfd8e6" />
            <G x={870} y={500} s={0.45}><Lune /></G>
            <G x={800} y={660} s={0.35}><Couffin><Bebe mood="dort" /></Couffin></G>
          </Panneau>
          <Panneau y={905} at={pe - 0.25} id="pn2">
            <Pers who="clara" x={420} y={800} s={0.5} arms="reach" brows="worried" eyes="wide" mouth="wavy" sweat={1} slump={0.7} />
            <G x={640} y={985} s={0.5}><Couffin><Bebe mood="dort" /></Couffin></G>
            <Ink d={`M760 860 l20 0 l12 -30 l16 60 l14 -40 l10 10 h40`} p={ease(t, pe, 0.6)} color={ACCENT} width={7} />
          </Panneau>
          <Panneau y={1240} at={jo - 0.3} id="pn3">
            <G x={400} y={1270} s={0.8}><FaceP who="clara" brows="none" mouth="flat" messy={1} look={[0, 6]} /></G>
            <G x={720} y={1200} s={0.6}><PetitNuage gris={1.9} /></G>
          </Panneau>
        </Cam>
        <Sfx at={0} file="nuit.wav" volume={0.2} />
        <Sfx at={pe - 0.25} file="heartbeat.wav" volume={0.4} />
        <Sfx at={pe + 0.5} file="heartbeat.wav" volume={0.35} />
        <Sfx at={jo - 0.3} file="deflate.wav" volume={0.3} />
      </>
    );
  };
  // 7. Le rendez-vous : la sage-femme pose son stylo (toc), puis la caméra se rapproche d'elle, en silence.
  const S7 = () => {
    const t = useT();
    const po = mot(VO, 6, "pose"), de = mot(VO, 6, "demande");
    const down = ease(t, po, 0.35);
    const push = ease(t, de - 0.2, 1.1);
    return (
      <>
        <Cam z={1 + 0.38 * push} cx={540 + 170 * push} cy={900 - 140 * push}>
          <Pers who="clara" x={250} y={740} s={1.0} sit arms="down" brows="worried" mouth="flat" look={[8, 2]} messy={0.6} />
          <Pers who="anne" x={740} y={720} s={1.1} sit flip arms="pen" brows="relaxed" mouth="flat" look={t > po + 0.3 ? [-9, 0] : [-5, 10]} />
          <Ink d="M110 1090 h860 v40 h-860 z" width={9} fill="#e9dcc6" />
          <g opacity={1 - push}><Ink d="M170 1130 V1330 M910 1130 V1330" width={9} /></g>
          <rect x={470} y={1072} width={170} height={18} rx={4} fill="#FFFDF7" stroke={INK} strokeWidth={5} />
          <G x={585 - 15 * down} y={985 + 92 * down} s={0.75} r={-62 * (1 - down) + 4 * down}><Stylo /></G>
        </Cam>
        <Sfx at={0.2} file="scribble.wav" volume={0.2} />
        <Sfx at={po + 0.33} file="toc.wav" volume={0.6} />
      </>
    );
  };
  // 8. « Et vous, comment vous allez ? » : toutes les bulles tombent d'un coup ; la bulle d'Anne va vers Clara.
  const S8 = () => {
    const t = useT();
    const fa = 0.1, co = mot(VO, 7, "comment");
    return (
      <>
        <Cam z={tween(t, [0, 2], [1, 1.04])}>
          {STORM.map((b, k) => {
            const dt = Math.max(0, t - fa - (k % 7) * 0.025);
            return <G key={k} x={b.x} y={430 + (b.y - 430) * 0.45 + 2600 * dt * dt} s={b.s * 0.85} r={b.rot + dt * 90 * (k % 2 ? 1 : -1)}><BulleQ tail={-1}><Icone i={b.i} /></BulleQ></G>;
          })}
          <G x={300} y={1060} s={1.25}><FaceP who="clara" eyes={t > co ? "wide" : "open"} brows={t > co + 0.5 ? "relaxed" : "worried"} mouth="o" look={[9, -2]} messy={0.6} /></G>
          <G x={790} y={1060} s={1.25}><FaceP who="anne" brows="relaxed" mouth="smile" look={[-9, -2]} /></G>
          {t > co - 0.1 && <G x={560} y={720} s={1.05 * sp(t, co - 0.1, 11)}><BulleQ tail={-1}><Coeur s={0.6} /></BulleQ></G>}
        </Cam>
        <Sfx at={fa} file="whoosh.wav" volume={0.35} />
        <Sfx at={fa + 0.3} file="thump.wav" volume={0.3} />
        <Sfx at={co - 0.1} file="pop2.wav" volume={0.35} />
      </>
    );
  };
  // 9. Clara pleure, la main d'Anne ; pour la première fois, elle dit tout (la bulle se remplit).
  const S9 = () => {
    const t = useT();
    const di = mot(VO, 8, "dire");
    const p = ease(t, 1.0, di + 0.4);
    return (
      <>
        <Cam z={tween(t, [0, 3.7], [1, 1.06])}>
          <Spot y={1050} r={520} shadowY={1330} />
          <Pers who="clara" x={300} y={780} s={1.15} sit arms="down" brows="worried" mouth="cry" tear={1} messy={0.6} look={[8, 2]}><Chaise /></Pers>
          <Pers who="anne" x={800} y={780} s={1.15} sit flip arms="hand" brows="relaxed" mouth="smile" look={[-8, 2]}><Chaise /></Pers>
          {t > 1 && <G x={400} y={470} s={0.75 + 0.25 * p}><BulleQ q={false} w={360} tail={-1}><Paroles p={p} n={2} w={6} /></BulleQ></G>}
        </Cam>
        <Sfx at={0.2} file="tissu.wav" volume={0.4} />
        <Sfx at={1.0} file="scribble.wav" volume={0.25} />
      </>
    );
  };
  // 10. C'était une dépression post-partum (nuage gris qui pleut) ; elle a été soignée (le soleil, Clara rit avec Noé).
  const S10 = () => {
    const t = useT();
    const so = mot(VO, 9, "soignee");
    const ok = t > so;
    return (
      <>
        <Cam z={tween(t, [0, 3.6], [1.05, 1])}>
          <Spot y={1100} r={460} shadowY={1380} />
          <G x={540} y={560} s={0.95}><Nuage2 k={ease(t, so, 0.7)} /></G>
          <Pers who="clara" x={500} y={880} s={1.0} arms="cradle" baby={ok ? "sourit" : "calme"} brows={ok ? "relaxed" : "worried"} eyes={ok ? "closed" : "open"} mouth={ok ? "smile" : "flat"} />
        </Cam>
        <Sfx at={0} file="drone.wav" volume={0.15} />
        <Sfx at={so} file="chime.wav" volume={0.4} />
        <Sfx at={so + 0.1} file="laugh.wav" volume={0.2} />
      </>
    );
  };
  // 11. Depuis 2022 : un entretien entre la 4e et la 8e semaine (8 semaines, les 5 dernières encadrées en vert) ; la bulle-cœur pour Clara.
  const S11 = () => {
    const t = useT();
    const q4 = mot(VO, 10, "quatrieme"), q8 = mot(VO, 10, "huitieme"), qu = mot(VO, 10, "question", -1);
    const c = 70, top = 830 - 4 * c;
    const row = (r: number) => t > q4 + ((q8 - q4) * (r - 3)) / 4;
    return (
      <>
        <Cam z={tween(t, [0, 7.4], [1, 1.04])}>
          <G x={540} y={830}><Calendrier n={56} cols={7} c={c} colorOf={(i) => { const r = Math.floor(i / 7); return r >= 3 && row(r) ? VERT : null; }} /></G>
          <Ink d={`M${540 - 3.5 * c - 8} ${top + 3 * c - 8} h${7 * c + 16} v${5 * c + 16} h${-7 * c - 16} z`} p={ease(t, q8, 0.5)} color={VERT_F} width={12} />
          {t > qu - 0.2 && <G x={330} y={1290} s={0.52 * sp(t, qu - 0.2, 12)}><FaceP who="clara" mouth="smile" brows="relaxed" look={[8, -4]} /></G>}
          {t > qu && <G x={640} y={1260} s={0.85 * sp(t, qu, 11)}><BulleQ tail={-1}><Coeur s={0.55} /></BulleQ></G>}
        </Cam>
        {[3, 4, 5, 6, 7].map((r) => <Sfx key={r} at={q4 + ((q8 - q4) * (r - 3)) / 4} file="tick.wav" volume={0.25} />)}
        <Sfx at={q8} file="ding.wav" volume={0.35} />
        <Sfx at={qu} file="pop2.wav" volume={0.35} />
      </>
    );
  };
  // 12. « Alors avant de demander s'il fait ses nuits… » : la première bulle revient en haut, la boucle se referme.
  const S12 = () => {
    const t = useT();
    const nu = mot(VO, 11, "nuits");
    const d = finPhrase(VO, 11) + 0.3;
    const b = B3[0];
    const f = ease(t, nu - 0.35, 0.4);
    return (
      <>
        <Cam z={tween(t, [0, d - 0.1], [1.05, 1])}>
          <Salon />
          {f > 0 && <G x={b.x} y={b.y - 520 * (1 - f)} s={0.95}><BulleQ tail={1}><Icone i={b.i} /></BulleQ></G>}
        </Cam>
        <Sfx at={nu - 0.35} file="whoosh.wav" volume={0.2} />
        <Sfx at={nu + 0.05} file="pop.wav" volume={0.3} />
      </>
    );
  };
  return [
    { C: S1, r: "circle" }, { C: Proche(0), r: "corner" }, { C: Proche(1), r: "diag" }, { C: Proche(2), r: "corner" }, { C: S5, r: "circle" }, { C: S6, r: "top" },
    { C: S7, r: "bottom" }, { C: S8, r: "circle" }, { C: S9, r: "diag" }, { C: S10, r: "corner" }, { C: S11, r: "top" }, { C: S12, r: "circle" },
  ];
};

// =====================================================================================
// Compositions
// =====================================================================================
const MA = buildMessage(VMA, "A"), MB = buildMessage(VMB, "B");
const SA = buildSourire(VSA, "A"), SB = buildSourire(VSB, "B");
const QA = buildQuestion(VQA, "A"), QB = buildQuestion(VQB, "B");
const f30 = (s: number) => Math.round(s * 30);

const ShortMessageA = () => <ViralShort VO={VMA} shots={MA} voice="vo-ppmessage-a.mp3" music="musique-ppmessage-a.mp3" />;
const ShortMessageB = () => <ViralShort VO={VMB} shots={MB} voice="vo-ppmessage-b.mp3" music="musique-ppmessage-b.mp3" />;
/** Short 2 : en plus des plans, l'acouphène sous l'eau dès « rien » et la remontée nette + la berceuse à « elle sent tout ». */
const Sourire = ({ VO, slug, AB }: { VO: VOData; slug: string; AB: "a" | "b" }) => {
  const S = VO.sentences;
  const rien = S[2].start + mot(VO, 2, "rien") - 0.1;
  const fin = S[11].start;
  return (
    <AbsoluteFill>
      <ViralShort VO={VO} shots={AB === "a" ? SA : SB} voice={`vo-${slug}-${AB}.mp3`} music={`musique-${slug}-${AB}.mp3`} />
      <Sequence from={f30(rien)} durationInFrames={f30(4)}><Audio src={staticFile("sfx/acouphene.wav")} volume={(f) => 0.16 * Math.min(1, f / 8) * Math.max(0, 1 - f / 120)} /></Sequence>
      <Sequence from={f30(fin)} durationInFrames={f30(1.2)}><Audio src={staticFile("sfx/remonte.wav")} volume={0.4} /></Sequence>
      <Sequence from={f30(fin + 0.05)}><Audio src={staticFile("sfx/boite.wav")} volume={0.45} /></Sequence>
    </AbsoluteFill>
  );
};
const ShortSourireA = () => <Sourire VO={VSA} slug="ppsourire" AB="a" />;
const ShortSourireB = () => <Sourire VO={VSB} slug="ppsourire" AB="b" />;
const ShortQuestionA = () => <ViralShort VO={VQA} shots={QA} voice="vo-ppquestion-a.mp3" music="musique-ppquestion-a.mp3" />;
const ShortQuestionB = () => <ViralShort VO={VQB} shots={QB} voice="vo-ppquestion-b.mp3" music="musique-ppquestion-b.mp3" />;

export const PP_SHORTS: [string, React.FC, number][] = [
  ["Short-PpmessageA", ShortMessageA, viralSeconds(VMA)], ["Short-PpmessageB", ShortMessageB, viralSeconds(VMB)],
  ["Short-PpsourireA", ShortSourireA, viralSeconds(VSA)], ["Short-PpsourireB", ShortSourireB, viralSeconds(VSB)],
  ["Short-PpquestionA", ShortQuestionA, viralSeconds(VQA)], ["Short-PpquestionB", ShortQuestionB, viralSeconds(VQB)],
];
