import React from "react";
import { Composition } from "remotion";
import { ACC_S, LongAccroche } from "./Accroche";
import { CAL_S, LongCallyope } from "./Callyope";
import { ACTE2_S, LongActe2 } from "./Acte2";
import { ACTE3_S, LongActe3 } from "./Acte3";
import { ACTE4_S, FIN_S, LongActe4, LongFin } from "./Acte4";
import { ACTE1_S, LongActe1 } from "./Acte1";
const C: [string, React.FC, number][] = [["Long-0-Accroche", LongAccroche, ACC_S], ["Long-1-Acte1", LongActe1, ACTE1_S],
  ["Long-2-Callyope", LongCallyope, CAL_S], ["Long-3-Acte2", LongActe2, ACTE2_S], ["Long-4-Acte3", LongActe3, ACTE3_S], ["Long-5-Acte4", LongActe4, ACTE4_S], ["Long-6-Fin", LongFin, FIN_S]];
export const LongRoot = () => <>{C.map(([id, component, s]) => <Composition key={id} id={id} component={component} durationInFrames={Math.round(s * 30)} fps={30} width={1920} height={1080} />)}</>;
