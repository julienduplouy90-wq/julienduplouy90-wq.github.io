import React from "react";
import { Composition } from "remotion";
import { PPACC_S, PpAccroche } from "./Accroche";
import { PPACTE1_S, PpActe1 } from "./Acte1";
import { PPACTE2_S, PpActe2 } from "./Acte2";
import { PPACTE3_S, PpActe3 } from "./Acte3";
import { PPACTE4_S, PpActe4, PPFIN_S, PpFin } from "./Acte4";
import { PP_SHORTS } from "./Shorts";
import { PpMiniStill } from "./Miniature";
const C: [string, React.FC, number][] = [["Pp-0-Accroche", PpAccroche, PPACC_S], ["Pp-1-Acte1", PpActe1, PPACTE1_S], ["Pp-2-Acte2", PpActe2, PPACTE2_S], ["Pp-3-Acte3", PpActe3, PPACTE3_S], ["Pp-4-Acte4", PpActe4, PPACTE4_S], ["Pp-5-Fin", PpFin, PPFIN_S]];
export const PpRoot = () => (
  <>
    <PpMiniStill />
    {C.map(([id, component, s]) => <Composition key={id} id={id} component={component} durationInFrames={Math.round(s * 30)} fps={30} width={1920} height={1080} />)}
    {PP_SHORTS.map(([id, component, s]) => <Composition key={id} id={id} component={component} durationInFrames={Math.round(s * 30)} fps={30} width={1080} height={1920} />)}
  </>
);
