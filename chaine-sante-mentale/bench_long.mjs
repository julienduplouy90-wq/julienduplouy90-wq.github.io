// Mesure la vitesse de rendu : node bench_long.mjs <comp> <image de départ> <nb> <gl...>
import { renderFrames, selectComposition } from "@remotion/renderer";
import fs from "fs";
const [comp, a, n, ...gls] = process.argv.slice(2);
const browserExecutable = process.env.CHROME_BIN, serveUrl = process.env.BUNDLE;
for (const gl of gls) {
  const chromiumOptions = { gl: gl === "defaut" ? null : gl };
  try {
    const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions });
    const outputDir = `out/bench/${gl}`; fs.mkdirSync(outputDir, { recursive: true });
    const t = [];
    await renderFrames({ composition, serveUrl, inputProps: {}, outputDir, frameRange: [+a, +a + +n - 1], concurrency: 1, imageFormat: "jpeg", jpegQuality: 92, browserExecutable, chromiumOptions, onStart: () => {}, onFrameUpdate: () => t.push(Date.now()), timeoutInMilliseconds: 60000 });
    console.log(gl, ((t.length - 6) / ((t.at(-1) - t[5]) / 1000)).toFixed(2), "i/s");
  } catch (e) { console.log(gl, "ECHEC", String(e).slice(0, 200)); }
}
