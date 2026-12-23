// The next page: scenes 7–8. Armchair, lamp, book, then the worry list.
import { interpolate } from "remotion";
import { Cloud, GREY, Hand, Ink, INK, LIGHT, lerp, PAPER, prog, Sheet, circle, useT } from "./kit";

const CHAIR = "M420 520 V780 H860 V520 M420 650 H860 M420 520 q-10 -60 60 -60 h320 q70 0 60 60 M440 780 v40 M840 780 v40";
const HEAD = { x: 640, y: 420, r: 50 };
const BODY = "M640 470 V640 M640 640 L770 650 L770 770 M640 640 L740 662 L740 770 M640 530 L720 590 M640 530 L700 600";
const BOOK = "M690 570 l40 26 l40 -26 v50 l-40 26 l-40 -26 z M730 596 v50";
const LAMP = "M960 820 h80 M1000 820 V470 M940 470 h120 l-25 -70 h-70 z";
const PAD = "M1130 300 h670 v540 h-670 z M1130 300 m40 -18 v36 m80 -36 v36 m80 -36 v36 m80 -36 v36 m80 -36 v36 m80 -36 v36 m80 -36 v36";

const LIST = [
  { y: 450, text: "mail : demain 9h", at: 128 },
  { y: 580, text: "la phrase : pas grave", at: 135 },
  { y: 710, text: "le planning : lundi", at: 142 },
];

/** Small grey worries that followed Plume, waiting near the ceiling. */
const START = [
  { x: 820, y: 300, sc: 0.42 },
  { x: 980, y: 220, sc: 0.38 },
  { x: 1090, y: 330, sc: 0.34 },
];

export const Salon = () => {
  const t = useT();
  const lampOn = prog(t, 104, 1.2);

  return (
    <Sheet>
      {/* Warm halo of the lamp: the one yellow touch of the film */}
      <defs>
        <radialGradient id="halo">
          <stop offset="0%" stopColor={LIGHT} stopOpacity={0.55} />
          <stop offset="100%" stopColor={LIGHT} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={1000} cy={470} r={300} fill="url(#halo)" opacity={lampOn} />

      <Ink d={CHAIR} p={prog(t, 101.5, 1.4)} />
      <Ink d={LAMP} p={prog(t, 102.5, 1)} />
      <Ink d={circle(HEAD.x, HEAD.y, HEAD.r)} p={prog(t, 104, 0.6)} fill={PAPER} />
      <Ink d={BODY} p={prog(t, 104.4, 1.1)} />
      <Ink d={BOOK} p={prog(t, 105.5, 0.8)} />
      {t >= 104.6 && (
        <>
          <circle cx={HEAD.x - 16} cy={HEAD.y + 8} r={7} fill={INK} />
          <circle cx={HEAD.x + 18} cy={HEAD.y + 8} r={7} fill={INK} />
        </>
      )}

      {/* Worries drift in, then each one flies into the list and becomes a checkbox */}
      {START.map((c, i) => {
        const item = LIST[i];
        const arrive = prog(t, 108 + i * 1.5, 2);
        const fly = prog(t, item.at, 0.8);
        const bob = Math.sin(t * 1.3 + i) * 8 * (1 - fly);
        const x = interpolate(fly, [0, 1], [interpolate(arrive, [0, 1], [c.x - 500, c.x]), 1230]);
        const y = interpolate(fly, [0, 1], [c.y, item.y - 2]) + bob;
        const sc = interpolate(fly, [0, 1], [c.sc, 0.08]);
        if (fly >= 1) return null;
        return <Cloud key={i} seed={`s${i}`} x={x} y={y} scale={sc} p={arrive > 0 ? 1 : 0} color={GREY} opacity={lerp(t, [108 + i * 1.5, 108.5 + i * 1.5], [0, 1])} />;
      })}

      <Ink d={PAD} p={prog(t, 125, 1.6)} fill={PAPER} />
      {LIST.map((item) => (
        <g key={item.y}>
          <Ink d={`M1210 ${item.y - 22} h40 v40 h-40 z`} p={prog(t, item.at + 0.7, 0.3)} width={5} />
          <Hand text={item.text} at={item.at + 0.9} x={1280} y={item.y + 14} size={50} anchor="start" halo={false} />
          <Ink d={`M1214 ${item.y} l12 14 l26 -34`} p={prog(t, item.at + 3, 0.4)} width={6} />
        </g>
      ))}
      <Hand text="Noté. On s'en occupe demain." at={146} until={150.5} />
    </Sheet>
  );
};
