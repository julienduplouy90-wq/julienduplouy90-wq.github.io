// The bedroom page: scenes 1–6 (night gets worse) and 9–10 (back to sleep).
import { interpolateColors, useCurrentFrame } from "remotion";
import { ACCENT, Cloud, GREY, Hand, HAND, HeartTrace, Ink, INK, lerp, PAPER, prog, Sheet, circle, useJitter, useT } from "./kit";

// Layout
const HEAD = { x: 600, y: 610, r: 60 };
const CLOCK = { x: 340, y: 640, r: 55 };

const BED = "M470 900 V560 M470 770 H1350 M1350 690 V900";
const PILLOW = "M500 700 q-10 -60 60 -60 h80 q60 0 50 60 q-5 20 -50 20 h-90 q-45 0 -50 -20 z";
const BLANKET = "M650 770 C650 640, 760 610, 900 640 C1050 670, 1200 620, 1340 660 L1350 770";
const NIGHTSTAND = "M250 900 V720 H430 V900 M250 800 H430 M320 760 h40";

/** Stress level (0 calm → 4 panic), drives the hand tremor. */
const stress = (t: number) => (t >= 84 ? 0 : lerp(t, [40, 65, 80], [0, 2, 4]));
/** Cloud growth multiplier. */
const grow = (t: number) => lerp(t, [58, 65, 66, 79], [1, 1.15, 1.15, 1.4]);

const ClockHands = ({ t }: { t: number }) => {
  // 23:00 until 13 s, then spins to 3:12 by 16 s.
  const hours = lerp(t, [13, 16], [23, 27.2]);
  const hAng = (((hours % 12) * 30 - 90) * Math.PI) / 180;
  const mAng = ((((hours % 1) * 60) * 6 - 90) * Math.PI) / 180;
  return (
    <>
      <line x1={CLOCK.x} y1={CLOCK.y} x2={CLOCK.x + Math.cos(hAng) * 28} y2={CLOCK.y + Math.sin(hAng) * 28} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={CLOCK.x} y1={CLOCK.y} x2={CLOCK.x + Math.cos(mAng) * 42} y2={CLOCK.y + Math.sin(mAng) * 42} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </>
  );
};

const AlarmClock = ({ t }: { t: number }) => {
  const draw = prog(t, 2, 0.7);
  // The arm reaches it at 82.6 s; it flips face down between 83 and 83.5 s.
  const flip = lerp(t, [83, 83.5], [1, -1]);
  if (flip > 0) {
    return (
      <g style={{ transformOrigin: `${CLOCK.x}px 712px`, scale: `1 ${flip}` }}>
        <Ink d={circle(CLOCK.x, CLOCK.y, CLOCK.r)} p={draw} fill={PAPER} />
        <Ink d={`M300 688 l-12 26 M380 688 l12 26`} p={prog(t, 2.5, 0.4)} width={6} />
        {draw >= 1 && <ClockHands t={t} />}
      </g>
    );
  }
  return (
    <g style={{ transformOrigin: `${CLOCK.x}px 712px`, scale: `1 ${-flip}` }}>
      <Ink d="M282 714 h116 q0 -26 -58 -26 q-58 0 -58 26 z" />
    </g>
  );
};

const Face = ({ t }: { t: number }) => {
  // Eyes: closed until 19 s, open until 157.5 s, closed after (back to sleep).
  const open = t >= 19 && t < 157.5;
  let look = 0;
  if (t >= 19 && t < 25) look = Math.sin((t - 19) * 2.2) * 8;
  if (t >= 45 && t < 84) look = lerp(t, [45, 45.5], [0, -12]);
  if (t >= 84) look = lerp(t, [90, 91], [-12, 0]);
  const yawn = lerp(t, [154, 154.6, 156.4, 157], [0, 1, 1, 0]);
  const ex = [HEAD.x - 22, HEAD.x + 22];
  return (
    <>
      {ex.map((x) =>
        open ? (
          <circle key={x} cx={x + look} cy={HEAD.y - 6} r={8 * lerp(t, [19, 19.15], [0.3, 1])} fill={INK} />
        ) : (
          <path key={x} d={`M${x - 11} ${HEAD.y - 4} q11 9 22 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        ),
      )}
      {yawn > 0 && <circle cx={HEAD.x} cy={HEAD.y + 26} r={12 * yawn} stroke={INK} strokeWidth={5} fill="none" />}
    </>
  );
};

const Zs = ({ t, from, to }: { t: number; from: number; to: number }) => {
  if (t < from || t > to) return null;
  const fade = lerp(t, [from, from + 1, to - 1, to], [0, 1, 1, 0]);
  return (
    <>
      {[0, 1, 2].map((i) => {
        const c = ((t - from) / 3 + i / 3) % 1;
        return (
          <text key={i} x={HEAD.x + 70 + c * 60} y={HEAD.y - 70 - c * 120} fontFamily={HAND} fontWeight={700} fontSize={40 + c * 30} fill={INK} opacity={fade * (1 - c) * lerp(c, [0, 0.15], [0, 1])}>
            z
          </text>
        );
      })}
    </>
  );
};

/** Pillow that goes over the head (65–67 s) and back under (90–92 s). */
const pillowLift = (t: number) => lerp(t, [65, 67, 90, 92], [0, 1, 1, 0]);

const Plume = ({ t }: { t: number }) => {
  const shake = useJitter(stress(t) * 0.6, "plume");
  const lift = pillowLift(t);
  return (
    <g style={{ translate: shake }}>
      {lift === 0 && <Ink d={PILLOW} p={prog(t, 1.5, 0.8)} fill={PAPER} />}
      <Ink d={circle(HEAD.x, HEAD.y, HEAD.r)} p={prog(t, 2.6, 0.8)} fill={PAPER} />
      {t >= 3.4 && <Face t={t} />}
      {lift > 0 && (
        <g transform={`translate(${-40 * lift} ${-95 * lift}) rotate(${-8 * lift} 590 680)`}>
          <Ink d={PILLOW} fill={PAPER} />
        </g>
      )}
    </g>
  );
};

const Arm = ({ t }: { t: number }) => {
  // Reaches out from under the pillow at 81 s, flips the clock, goes back at 86 s.
  const reach = prog(t, 81, 1.4) * (1 - prog(t, 86, 1));
  return <Ink d={`M560 660 Q470 600 ${CLOCK.x + 30} ${CLOCK.y - 20}`} p={reach} width={7} />;
};

const Worries = ({ t }: { t: number }) => {
  if (t >= 101) return null;
  const s = stress(t);
  const g = grow(t);
  const greyOut = lerp(t, [85, 95], [0, 1]);
  const fade = lerp(t, [85, 95], [1, 0.45]);
  const colorOf = (base: string) => interpolateColors(greyOut, [0, 1], [base, GREY]);
  const red = interpolateColors(lerp(t, [50, 58], [0, 1]), [0, 1], [INK, ACCENT]);
  const clouds = [
    { x: 780, y: 450, sc: 0.75, at: 26, icon: "mail" as const, color: INK },
    { x: 1010, y: 340, sc: 0.95, at: 32, icon: "what" as const, color: INK },
    { x: 1250, y: 450, sc: 1.1, at: 38, icon: "calendar" as const, color: red },
    { x: 640, y: 330, sc: 0.6, at: 58, icon: "none" as const, color: INK },
    { x: 1260, y: 300, sc: 0.6, at: 60, icon: "none" as const, color: INK },
    { x: 980, y: 540, sc: 0.45, at: 62, icon: "none" as const, color: INK },
  ];
  return (
    <>
      {clouds.map((c, i) => (
        <Cloud key={i} seed={`c${i}`} x={c.x} y={c.y} scale={c.sc * g} p={prog(t, c.at, 0.7)} icon={c.icon} color={colorOf(c.color)} opacity={fade} jitter={s} />
      ))}
    </>
  );
};

const MarginMath = ({ t }: { t: number }) => {
  if (t < 47 || t > 99) return null;
  const fade = lerp(t, [95, 99], [1, 0]);
  const strike = (y: number, at: number) => <Ink d={`M1530 ${y - 18} L1810 ${y - 26}`} p={prog(t, at, 0.3)} width={6} />;
  return (
    <g opacity={fade}>
      <Hand text="encore 3h50…" at={47} x={1670} y={300} size={64} />
      {strike(300, 51)}
      <Hand text="3h40" at={52} x={1670} y={380} size={64} />
      {strike(380, 55)}
      <Hand text="3h30" at={56} x={1670} y={460} size={64} />
    </g>
  );
};

export const Bedroom = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 25) * 5 * (t < 40 || t > 150 ? 1 : 0.4);
  const heartColor = t < 150 ? ACCENT : INK;
  const bpm = t < 150 ? lerp(t, [48, 65, 80, 95], [60, 110, 120, 70]) : 55;
  const calm = t < 150 ? lerp(t, [88, 99], [0, 0.6]) : 1;
  const heartP = t < 150 ? prog(t, 48, 1.2) * lerp(t, [98, 99.5], [1, 0]) : prog(t, 152, 1.5);

  return (
    <Sheet>
      <Ink d={BED} p={prog(t, 0, 1.4)} />
      <Ink d={NIGHTSTAND} p={prog(t, 0.8, 1)} />
      <AlarmClock t={t} />
      <Plume t={t} />
      <g style={{ translate: `0px ${breathe}px` }}>
        <Ink d={BLANKET} p={prog(t, 3.8, 1)} fill={PAPER} />
      </g>
      <Arm t={t} />
      <Zs t={t} from={5} to={14} />
      <Zs t={t} from={159} to={186} />
      <Worries t={t} />
      <MarginMath t={t} />
      <HeartTrace x={1430} y={975} w={400} t={t} bpm={bpm} calm={calm} color={heartColor} p={heartP} />

      {/* Words on screen (scenes.md) */}
      <Hand text="3h12" at={16.3} until={24} size={96} />
      <Hand text="Plus tu luttes…" at={67} until={72.5} />
      <Hand text="…plus ça grandit." at={73} until={79.5} color={ACCENT} />
      <Hand text="Tu ne peux rien régler à 3h du matin." at={86} until={98} />
      <Hand text="Il est 3h12. Et ce n'est pas grave." at={171} until={185.5} />
      <Hand text="Si l'insomnie dure, parles-en à un médecin." at={179} until={185.5} y={1010} size={42} />
    </Sheet>
  );
};
