// Short promo « Callyope cherche des testeurs » — vertical, voix off + motion. Collaboration rémunérée (shorts/callyope.md).
import React from "react";
import { ACCENT, Cam, circle, draw, Flash, GREY, HAND, Ink, INK, lerp, PAPER, Screen, tween, usePop, useT } from "../film2/kit2";
import { Calendar, G, Head, Tangle } from "../film2/cast";
import { Sfx } from "../film2/shots";
import { Label, punch, RainCloud, Talk } from "./vkit";
import { Burst, KTitle, ShotIn } from "./fx";
import { Laptop, Mark, Phone, timing, VoShort } from "./voshort";
import VO from "../data/callyope.vo.json";

const CX = 540;
const TAIL = 3.8;
const FORM = "form.hopestage.com/et64p3";
const { S, wt } = timing(VO);

const Wave = () => <Ink d="M-90 0 q22 -60 45 0 t45 0 t45 0 t45 0" width={8} />;
const Doc = () => <Ink d="M-110 -150 h160 l60 60 v240 h-220 z M50 -150 v60 h60 M-70 -60 h140 M-70 -10 h140 M-70 40 h140 M-70 90 h90" width={7} fill={PAPER} />;
const AppScreen = ({ t }: { t: number }) => (
  <g>
    <Ink d="M-80 -130 h160 M-80 -100 h100" width={6} color={GREY} />
    <Ink d="M-80 40 l40 -40 l40 20 l40 -60 l40 10" p={draw(t, 0.2, 0.5)} width={8} color={ACCENT} />
    <Ink d="M-80 90 h160 v50 h-160 z" width={6} />
    <Ink d="M-60 115 l14 14 l26 -28" p={draw(t, 0.6, 0.2)} width={6} color={ACCENT} />
  </g>
);
const GiftCard = () => (
  <g>
    <rect x={-260} y={-160} width={520} height={320} rx={30} fill={ACCENT} stroke={INK} strokeWidth={9} />
    <Ink d="M-260 -40 H260 M-120 -160 V160" width={10} color={PAPER} />
    <Ink d="M-120 -40 q-80 -90 -110 -20 q-10 30 110 20 q80 -90 110 -20 q10 30 -110 20" width={8} color={PAPER} />
    <text x={70} y={110} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={150} fill={PAPER} stroke={INK} strokeWidth={8} paintOrder="stroke">50 €</text>
  </g>
);

// 1 — Who: depression, schizophrenia, bipolar disorder
const S1 = () => {
  const t = useT();
  const items = [
    { at: wt(0, "depression") - 0.05, x: 230, label: "dépression", I: () => <G s={0.6}><RainCloud t={t} dark /></G> },
    { at: wt(0, "schizophrenie") - 0.05, x: 540, label: "schizophrénie", I: () => <G s={0.35}><Tangle /></G> },
    { at: wt(0, "bipolaire") - 0.05, x: 850, label: "bipolarité", I: () => <Wave /> },
  ];
  const pops = items.map((i) => usePop(i.at, 9));
  return (
    <>
      <Cam z={tween(t, [0, 3.5], [1, 1.08])}>
        <G x={CX} y={1000} s={1.7}>
          <Head eyes="open" brows="relaxed" mouth="smile" look={[Math.sin(t * 3) * 10, -8]} />
        </G>
        {items.map((it, i) => (
          <G key={i} x={it.x} y={600} s={pops[i]}>
            {t >= it.at && (
              <>
                <it.I />
                <Label x={0} y={150} text={it.label} size={52} />
              </>
            )}
          </G>
        ))}
        {items.map((it, i) => (
          <Burst key={i} x={it.x} y={600} t={t} at={it.at + 0.05} r={120} n={8} seed={`c1${i}`} />
        ))}
      </Cam>
      <Screen>
        <KTitle text="C'est toi ?" t={t} at={0} y={300} size={140} highlight="toi" />
      </Screen>
      {items.map((it) => (
        <Sfx key={it.at} at={it.at} file="pop2.wav" volume={0.45} />
      ))}
    </>
  );
};

// 2 — Your opinion can improve psychiatric follow-up
const S2 = () => {
  const t = useT();
  const ta = wt(1, "ameliorer") - 0.1;
  return (
    <>
      <Cam z={punch(t, 0.03) * tween(t, [0, 2.7], [1, 1.06])}>
        <G x={300} y={900} s={1.3}><Head eyes="open" brows="relaxed" mouth="o" /></G>
        <G x={560} y={640} s={draw(t, 0.1, 0.25) * 1.2}><Talk /></G>
        <Ink d="M560 960 q120 20 180 -40" p={draw(t, ta - 0.1, 0.25)} width={8} color={ACCENT} />
        <G x={820} y={880} s={usePop(ta, 9)}>
          {t >= ta && <Ink d="M-70 60 V-60 M-70 60 H80 M-50 30 l40 -30 l30 20 l50 -60" width={8} />}
        </G>
        <Burst x={820} y={880} t={t} at={ta + 0.1} r={140} color={ACCENT} stars seed="c2" />
      </Cam>
      <Screen>
        <KTitle text="ton avis compte" t={t} at={0.05} y={300} size={130} highlight="avis" />
      </Screen>
      <Sfx at={0.1} file="pop.wav" volume={0.4} />
      <Sfx at={ta} file="ding2.wav" volume={0.45} />
    </>
  );
};

// 3 — Callyope is building an app and looks for testers
const S3 = () => {
  const t = useT();
  const ts = wt(2, "testeurs") - 0.1;
  const st = usePop(ts, 8);
  return (
    <>
      <Cam z={tween(t, [0, 2.9], [1.05, 1]) * (t > ts ? 1 + 0.05 * Math.exp(-(t - ts) * 9) : 1)} shake={t > ts && t < ts + 0.3 ? 12 : 0}>
        <G x={CX} y={820} s={1.6 * usePop(0.05, 9)}>
          <Phone>
            <AppScreen t={t} />
          </Phone>
        </G>
        {t >= ts && (
          <G x={CX} y={1080} s={tween(st, [0, 1], [2, 1])} r={-8} o={Math.min(1, st * 3)}>
            <rect x={-390} y={-80} width={780} height={160} rx={20} fill={PAPER} stroke={ACCENT} strokeWidth={12} />
            <text y={40} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={110} fill={ACCENT}>testeurs recherchés</text>
          </G>
        )}
      </Cam>
      <Screen>
        <KTitle text="Callyope" t={t} at={0.05} y={300} size={140} />
        <Flash t={t} at={ts} strength={0.35} />
      </Screen>
      <Sfx at={0.05} file="swish.wav" volume={0.4} />
      <Sfx at={ts} file="stamp.wav" volume={0.65} />
    </>
  );
};

// 4 — 20 minutes on video, January 4 to 9
const S4 = () => {
  const t = useT();
  const tj = wt(3, "4") - 0.1;
  const cal = usePop(tj, 9);
  return (
    <>
      <Cam z={punch(t, 0.03)}>
        <G x={CX} y={720} s={1.5}>
          <Laptop />
          <G x={-80} y={-10} s={0.45}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
          <G x={80} y={-10} s={0.45}><Head eyes="open" brows="relaxed" mouth="smile" look={[-8, 0]} /></G>
          <Ink d="M0 -100 v180" width={5} color={GREY} />
        </G>
        <G x={260} y={1020} s={draw(t, 0.2, 0.2)}>
          <Ink d={`${circle(0, 0, 80)} M0 0 V-52 M0 0 l36 20`} width={8} fill={PAPER} />
        </G>
        <Label x={260} y={1170} text="20 min" size={72} color={ACCENT} o={draw(t, 0.3, 0.2)} />
        <G x={800} y={1000} s={0.9 * cal}>{t >= tj && <Calendar marks={0} />}</G>
        <Label x={800} y={1170} text="4 → 9 janv." size={64} color={ACCENT} o={draw(t, tj + 0.2, 0.2)} />
      </Cam>
      <Screen>
        <KTitle text="en visio" t={t} at={0.05} y={300} size={140} />
      </Screen>
      <Sfx at={0.2} file="tick.wav" volume={0.4} />
      <Sfx at={tj} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 5 — Read a short doc, discover the app, say what's clear... or not
const S5 = () => {
  const t = useT();
  const steps = [
    { at: wt(4, "lis") - 0.1, n: "1", label: "lire" },
    { at: wt(4, "decouvres") - 0.1, n: "2", label: "découvrir" },
    { at: wt(4, "dis") - 0.1, n: "3", label: "donner ton avis" },
  ];
  const pops = steps.map((s) => usePop(s.at, 9));
  const tc = wt(4, "clair") - 0.05;
  const tn = wt(4, "pas") - 0.05;
  return (
    <>
      <Cam z={tween(t, [0, 4.2], [1, 1.06])}>
        <G x={250} y={720} s={0.75 * pops[0]}>{t >= steps[0].at && <Doc />}</G>
        <G x={540} y={720} s={0.62 * pops[1]}>{t >= steps[1].at && <Phone><AppScreen t={t - steps[1].at} /></Phone>}</G>
        <G x={830} y={720} s={0.9 * pops[2]}>{t >= steps[2].at && <Head eyes="open" brows="relaxed" mouth="o" />}</G>
        {steps.map((s, i) => (
          <g key={i} transform={`translate(${250 + i * 290} 470)`} opacity={draw(t, s.at, 0.15)}>
            <Mark text={s.n} size={110} color={ACCENT} />
          </g>
        ))}
        {steps.map((s, i) => (
          <Label key={i} x={250 + i * 290} y={1000} text={s.label} size={i === 2 ? 50 : 60} o={draw(t, s.at, 0.15)} />
        ))}
        <G x={720} y={1120} s={usePop(tc, 9)}>{t >= tc && <Mark text="✓" size={130} color={INK} />}</G>
        <G x={900} y={1120} s={usePop(tn, 9)}>{t >= tn && <Mark text="✗" size={130} color={ACCENT} />}</G>
      </Cam>
      <Screen>
        <KTitle text="comment ça marche" t={t} at={0.05} y={300} size={110} />
      </Screen>
      {steps.map((s) => (
        <Sfx key={s.at} at={s.at} file="pop2.wav" volume={0.45} />
      ))}
      <Sfx at={tc} file="ding1.wav" volume={0.4} />
      <Sfx at={tn} file="glitch.wav" volume={0.25} />
    </>
  );
};

// 6 — A €50 gift card
const S6 = () => {
  const t = useT();
  const tg = wt(5, "carte") - 0.1;
  const g = usePop(tg, 7);
  return (
    <>
      <Cam z={(t > tg ? 1 + 0.06 * Math.exp(-(t - tg) * 8) : 1) * tween(t, [0, 2.4], [1, 1.06])} shake={t > tg && t < tg + 0.3 ? 10 : 0}>
        <G x={CX} y={820} s={g * 1.3} r={-6 + Math.sin(t * 4) * 3}>
          {t >= tg && <GiftCard />}
        </G>
        <Burst x={CX} y={820} t={t} at={tg + 0.05} r={420} color={ACCENT} n={18} stars seed="c6a" />
        <Burst x={CX} y={820} t={t} at={tg + 0.3} r={300} n={12} seed="c6b" />
        <G x={880} y={1110} s={0.55}><Head eyes="open" brows="relaxed" mouth="smile" /></G>
      </Cam>
      <Screen>
        <KTitle text="CADEAU" t={t} at={tg} y={300} size={160} color={ACCENT} />
        <Flash t={t} at={tg} strength={0.4} />
      </Screen>
      <Sfx at={Math.max(0, tg - 0.7)} file="riser.wav" volume={0.25} />
      <Sfx at={tg} file="subboom.wav" volume={0.45} />
      <Sfx at={tg} file="sparkle.wav" volume={0.45} />
      <Sfx at={tg + 0.1} file="ding3.wav" volume={0.45} />
    </>
  );
};

// 7 — 18 to 65, French-speaking
const S7 = () => {
  const t = useT();
  const tf = wt(6, "francais") - 0.15;
  return (
    <>
      <Cam z={punch(t, 0.03)}>
        {[0, 1, 2, 3].map((i) => (
          <G key={i} x={210 + i * 220} y={760} s={0.55 + i * 0.05} o={draw(t, 0.05 + i * 0.1, 0.15)}>
            <Head eyes="open" brows="relaxed" mouth="smile" />
          </G>
        ))}
        <Label x={CX} y={560} text="18 → 65 ans" size={130} color={ACCENT} o={draw(t, 0.3, 0.2)} />
        <G x={CX} y={1040} s={usePop(tf, 9) * 1.2}>
          {t >= tf && (
            <>
              <Ink d="M-170 -70 h340 q20 0 20 20 v90 q0 20 -20 20 h-230 l-50 40 v-40 h-60 q-20 0 -20 -20 v-90 q0 -20 20 -20 z" width={7} fill={PAPER} />
              <text y={22} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={70} fill={INK}>bonjour !</text>
            </>
          )}
        </G>
      </Cam>
      <Screen>
        <KTitle text="qui peut participer" t={t} at={0.05} y={300} size={110} />
      </Screen>
      <Sfx at={0.3} file="pop.wav" volume={0.4} />
      <Sfx at={tf} file="pop2.wav" volume={0.45} />
    </>
  );
};

// 8 — Voluntary, stop at any time
const S8 = () => {
  const t = useT();
  const ta = wt(7, "arreter") - 0.1;
  return (
    <>
      <Cam z={tween(t, [0, 2.6], [1, 1.06])}>
        <Ink d="M120 590 h100 v100 h-100 z" width={8} fill={PAPER} />
        <Ink d="M138 640 l30 30 l60 -80" p={draw(t, 0.25, 0.2)} color={ACCENT} width={12} />
        <Label x={270} y={665} text="volontaire" size={86} anchor="start" />
        <G x={CX} y={930} s={usePop(ta, 9) * 1.3}>
          {t >= ta && (
            <>
              <Ink d={`${circle(0, 0, 110)}`} width={9} fill={PAPER} />
              <rect x={-45} y={-45} width={90} height={90} rx={12} fill={ACCENT} />
            </>
          )}
        </G>
        <Label x={CX} y={1150} text="stop à tout moment" size={70} o={draw(t, ta + 0.2, 0.15)} />
      </Cam>
      <Screen>
        <KTitle text="sans pression" t={t} at={0.05} y={300} size={130} />
      </Screen>
      <Sfx at={0.25} file="ding1.wav" volume={0.4} />
      <Sfx at={ta} file="click.wav" volume={0.5} />
    </>
  );
};

// 9 — The link is on my channel + end card with the form address
const S9 = () => {
  const t = useT();
  const voEnd = VO.duration - S[8].start;
  const arrow = Math.sin(t * 8) * 18;
  return (
    <>
      <Cam z={tween(t, [0, voEnd + TAIL], [1.04, 1])}>
        <G x={CX} y={760 + arrow} s={usePop(0.1, 8)}>
          <Ink d="M0 120 V-120 M-80 -40 L0 -120 L80 -40" width={14} color={ACCENT} />
        </G>
        <G x={CX} y={1040} s={usePop(0.4, 9)}>
          <rect x={-470} y={-80} width={940} height={160} rx={26} fill={PAPER} stroke={INK} strokeWidth={8} />
          <text y={26} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={62} fill={INK}>{FORM}</text>
        </G>
        <Label x={CX} y={1180} text="4–9 janvier · 20 min · 50 €" size={64} color={ACCENT} o={draw(t, 0.8, 0.2)} />
        <Burst x={CX} y={1040} t={t} at={0.45} r={260} n={12} stars color={ACCENT} seed="c9" />
      </Cam>
      <Screen>
        <KTitle text={"lien sur\nma chaîne"} t={t} at={0.05} y={330} size={130} highlight="chaîne" />
        <KTitle text="Collaboration rémunérée avec Callyope" t={t} at={1} y={1400} size={46} rotate={0} color={GREY} />
      </Screen>
      <Sfx at={0.1} file="whip.wav" volume={0.4} />
      <Sfx at={0.4} file="pop2.wav" volume={0.5} />
      <Sfx at={0.45} file="sparkle.wav" volume={0.35} />
    </>
  );
};

export const CALLYOPE_SECONDS = VO.duration + TAIL;
export const ShortCallyope = () => (
  <VoShort
    VO={VO}
    voice="vo-callyope.mp3"
    music="musique-short-bipolaire.mp3"
    musicVolume={0.13}
    tail={TAIL}
    keywords={["depression", "schizophrenie", "bipolaire", "avis", "testeurs", "visio", "cinquante", "euros", "volontaire", "chaine"]}
    shots={[
      { C: S1, e: "punch" }, { C: S2, e: "whipL" }, { C: S3, e: "zoom" }, { C: S4, e: "whipR" }, { C: S5, e: "drop" },
      { C: S6, e: "punch" }, { C: S7, e: "whipL" }, { C: S8, e: "zoom" }, { C: S9, e: "drop" },
    ]}
  />
);
