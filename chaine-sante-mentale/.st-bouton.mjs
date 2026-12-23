import {selectComposition,renderStill} from "@remotion/renderer";
const [,, B, id, ...T]=process.argv; const o={serveUrl:B,browserExecutable:"/opt/pw-browsers/chromium",chromiumOptions:{gl:"angle"}};
const c=await selectComposition({...o,id});
for(const t of T) await renderStill({...o,composition:c,frame:Math.min(c.durationInFrames-1,Math.round(t*30)),output:`${process.env.OUT}/s-${String(t).padStart(5,"0")}.jpg`,imageFormat:"jpeg",scale:0.4});
