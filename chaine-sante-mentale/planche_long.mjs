// Planches de contrôle : node planche_long.mjs <composition> [images par plan=1 → toutes les N s] ; écrit out/planches/<id>-<k>.jpg
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { createReadStream, existsSync, mkdirSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import path from "node:path";
const [id, stepArg = "2.4", from = "0", to = "9999"] = process.argv.slice(2);
const step = Number(stepArg);
const dossier = process.env.BUNDLE ?? await bundle({ entryPoint: path.resolve("src/index.ts") });
// Un seul petit serveur pour toutes les images (sinon Remotion en ouvre un par image et les ports se gênent)
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".json": "application/json", ".css": "text/css" };
const srv = createServer((q, r) => { const f = path.join(dossier, decodeURIComponent(new URL(q.url, "http://x").pathname)); const g = existsSync(f) && !f.endsWith(path.sep) ? f : path.join(dossier, "index.html"); r.writeHead(200, { "content-type": TYPES[path.extname(g)] ?? "application/octet-stream", "access-control-allow-origin": "*" }); createReadStream(g).pipe(r); });
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const serveUrl = `http://127.0.0.1:${srv.address().port}`;
const browser = await openBrowser("chrome", { browserExecutable: process.env.CHROME_BIN ?? null });
const comp = await selectComposition({ serveUrl, id, puppeteerInstance: browser, timeoutInMilliseconds: 240000 });
const dir = `out/planches/${id}`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const times = []; for (let t = Math.max(0.6, Number(from)); t < Math.min(comp.durationInFrames / comp.fps, Number(to)); t += step) times.push(t);
let i = 0;
await Promise.all([0, 1, 2].map(async () => { while (i < times.length) { const k = i++; await renderStill({ composition: comp, serveUrl, frame: Math.min(comp.durationInFrames - 1, Math.round(times[k] * comp.fps)), output: `${dir}/${String(k).padStart(3, "0")}.jpeg`, imageFormat: "jpeg", scale: 1 / 3, puppeteerInstance: browser, timeoutInMilliseconds: 240000 }); } }));
await browser.close({ silent: true }); srv.closeAllConnections(); srv.close();
const TUILE = process.env.TUILE ?? "4x5", N = TUILE.split("x").reduce((a, b) => a * Number(b), 1);
const sheets = Math.ceil(times.length / N);
for (let s = 0; s < sheets; s++) execFileSync("ffmpeg", ["-y", "-v", "error", "-start_number", String(s * N), "-i", `${dir}/%03d.jpeg`, "-frames:v", "1", "-vf", `tile=${TUILE}:padding=6`, "-q:v", "3", `out/planches/${id}-${s}.jpg`]);
console.log(id, times.length, "images", sheets, "planches");
