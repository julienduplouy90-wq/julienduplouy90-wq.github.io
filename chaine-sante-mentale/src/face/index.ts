// Entrée séparée : les vidéos de Julien ne sont pas dans le dépôt, donc ces Shorts ne sont pas dans src/Root.tsx.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { FACE_PROCHE_S, FaceProche } from "./Proche";
const C: [string, React.FC, number][] = [["Face-Proche", FaceProche, FACE_PROCHE_S]];
registerRoot(() => React.createElement(React.Fragment, null, C.map(([id, component, s]) => React.createElement(Composition, { key: id, id, component, durationInFrames: Math.round(s * 30), fps: 30, width: 1080, height: 1920 }))));
