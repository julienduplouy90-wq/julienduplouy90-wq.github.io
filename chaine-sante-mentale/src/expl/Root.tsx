import React from "react";
import { Composition } from "remotion";
import { EXPL1_S, ExplPartie1 } from "./Partie1";
export const ExplRoot = () => <Composition id="Expl-1" component={ExplPartie1} durationInFrames={Math.round(EXPL1_S * 30)} fps={30} width={1920} height={1080} />;
