// Entrée séparée : les vidéos de Julien ne sont pas dans le dépôt, donc ces Shorts ne sont pas dans src/Root.tsx.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { FACE_BOUTON_S, FaceBouton } from "./Bouton";
import { FACE_TRISTE_S, FaceTriste } from "./Triste";
import { FACE_FATIGUE_S, FaceFatigue } from "./Fatigue";
import { FACE_NUL_S, FaceNul } from "./Nul";
import { FACE_CERCLE_S, FaceCercle } from "./Cercle";
import { FACE_ENVIE_S, FaceEnvie } from "./Envie";
import { FACE_PROCHE_S, FaceProche } from "./Proche";
const C: [string, React.FC, number][] = [["Face-Bouton", FaceBouton, FACE_BOUTON_S], ["Face-Triste", FaceTriste, FACE_TRISTE_S], ["Face-Fatigue", FaceFatigue, FACE_FATIGUE_S], ["Face-Nul", FaceNul, FACE_NUL_S], ["Face-Cercle", FaceCercle, FACE_CERCLE_S], ["Face-Envie", FaceEnvie, FACE_ENVIE_S], ["Face-Proche", FaceProche, FACE_PROCHE_S]];
registerRoot(() => React.createElement(React.Fragment, null, C.map(([id, component, s]) => React.createElement(Composition, { key: id, id, component, durationInFrames: Math.round(s * 30), fps: 30, width: 1080, height: 1920 }))));
