/* Aperçu (index.html, sons.json et un eN.json par épisode) pour un artifact : node bagh/outils/apercu.mjs <dossier de sortie>
   L'aperçu n'a ni micro, ni téléchargement, ni hors-ligne : ces réglages y sont cachés. */
import { readFileSync as lire, writeFileSync, readdirSync, mkdirSync } from "fs"; import { dirname, join } from "path"; import { fileURLToPath } from "url";
const app = join(dirname(fileURLToPath(import.meta.url)), ".."), sortie = process.argv[2]; mkdirSync(sortie, { recursive: true });
const b64 = (f) => lire(join(app, f)).toString("base64"), txt = (f) => lire(join(app, f), "utf8");
writeFileSync(join(sortie, "sons.json"), "{\n" + readdirSync(join(app, "audio")).filter((f) => f.endsWith(".mp3")).map((f) => `"${f.slice(0, -4)}":"${b64("audio/" + f)}"`).join(",\n") + "\n}");
const POD = join(app, "audio/podcast"); for (const f of readdirSync(POD)) writeFileSync(join(sortie, f.replace(".mp3", ".json")), JSON.stringify(lire(join(POD, f)).toString("base64")));
const css = txt("style.css").replace(/url\((polices\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
const pont = `document.documentElement.classList.add("apercu");{let s;self.sonApercu=async(c)=>{s??=fetch("sons.json").then(r=>r.json());const b=Uint8Array.from(atob((await s)[c]),x=>x.charCodeAt(0));return URL.createObjectURL(new Blob([b],{type:"audio/mpeg"}))};self.podcastApercu=async(n)=>{const b=Uint8Array.from(atob(await(await fetch("e"+n+".json")).json()),x=>x.charCodeAt(0));return URL.createObjectURL(new Blob([b],{type:"audio/mpeg"}))};self.sonApercu("m1").catch(()=>{})}`;
let h = txt("index.html").replace(/<link rel="(manifest|icon|apple-touch-icon)".*\n/g, "").replace(/<link rel="stylesheet".*/, () => `<style>${css}</style>`).replace(/<script src="mots/, () => `<script>${pont}</script>\n<script src="mots`);
h = h.replace(/<script src="([a-z]+\.js)\?v=\d+"><\/script>/g, (_, f) => `<script>\n${txt(f).replace(/^if \("serviceWorker".*\n/m, "")}</script>`);
writeFileSync(join(sortie, "index.html"), h); console.log("aperçu :", (h.length / 1024 | 0) + " Ko");
