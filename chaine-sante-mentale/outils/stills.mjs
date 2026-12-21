// Images fixes d une composition. Usage : COMP=Short-X node outils/stills.mjs <dossier> <t1> <t2> …  (secondes, échelle 0,5)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const root = process.cwd();
const times = process.argv.slice(3).map(Number);
const outDir = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP, browserExecutable: "/opt/pw-browsers/chromium" });
for (const t of times) {
  await renderStill({ serveUrl, composition, frame: Math.round(t * 30), output: `${outDir}/f${t}.png`, scale: 0.5, browserExecutable: "/opt/pw-browsers/chromium" });
  console.log("ok", t);
}
