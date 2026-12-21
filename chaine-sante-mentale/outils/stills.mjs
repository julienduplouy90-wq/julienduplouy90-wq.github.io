// Images fixes d une composition. Usage : COMP=Short-X node outils/stills.mjs <dossier> <t1> <t2> …  (secondes, échelle 0,5)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
// Conteneur cloud : Chromium fourni. Ailleurs : Remotion prend le sien.
const CLOUD = "/opt/pw-browsers/chromium";
const browserExecutable = process.env.CHROME ?? (fs.existsSync(CLOUD) ? CLOUD : undefined);
const root = process.cwd();
const times = process.argv.slice(3).map(Number);
const outDir = process.argv[2];
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP, browserExecutable });
for (const t of times) {
  await renderStill({ serveUrl, composition, frame: Math.round(t * 30), output: `${outDir}/f${t}.png`, scale: 0.5, browserExecutable });
  console.log("ok", t);
}
