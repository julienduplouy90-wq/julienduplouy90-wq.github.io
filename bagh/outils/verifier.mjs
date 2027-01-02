/* Contrôle du contenu : node bagh/outils/verifier.mjs */
import { createRequire } from "module"; import { existsSync, statSync } from "fs"; import { fileURLToPath } from "url"; import { dirname, join } from "path";
const ici = dirname(fileURLToPath(import.meta.url)), app = join(ici, "..");
const { MASSIFS, MOTS, LETTRES, PROCHES } = createRequire(import.meta.url)(join(app, "mots.js"));
const pb = [];
if (MOTS.length !== MASSIFS.length * 10) pb.push(`${MOTS.length} mots pour ${MASSIFS.length} massifs`);
const vus = new Map();
for (const m of MOTS) {
  for (const [k, v] of Object.entries(m)) if (v === undefined || v === "") pb.push(`${m.id} : ${k} vide`);
  if (/[^\u0600-\u06FF\u200c «»!؟،.]/.test(m.fa + m.pfa)) pb.push(`${m.id} : caractère inattendu en persan`);
  if (/[يك]/.test(m.fa + m.pfa)) pb.push(`${m.id} : ي ou ك arabe`);
  if (/[^a-zâ' ,.!?-]/.test(m.tr + m.ptr)) pb.push(`${m.id} : transcription « ${m.tr} / ${m.ptr} »`);
  if (vus.has(m.tr)) pb.push(`${m.id} : doublon de ${vus.get(m.tr)}`); vus.set(m.tr, m.id);
  const mots = (s) => s.replace(/[!?؟.,،«»]/g, "").trim().split(/\s+/).length;
  if (mots(m.pfa) !== mots(m.ptr)) pb.push(`${m.id} : ${mots(m.pfa)} mots persans, ${mots(m.ptr)} transcrits`);
  for (const t of ["m", "p"]) { const f = join(app, "audio", `${t}${m.id}.mp3`); if (!existsSync(f) || statSync(f).size < 2000) pb.push(`${m.id} : audio ${t} absent`); }
}
for (const [id, [l]] of Object.entries(LETTRES)) if (!MOTS[id - 1].fa.includes(l)) pb.push(`lettre ${l} absente du mot ${id}`);
for (const g of PROCHES) for (const i of g) if (!MOTS[i - 1]) pb.push(`proche ${i} inconnu`);
const { EPISODES } = createRequire(import.meta.url)(join(app, "podcast.js"));
if (EPISODES.length !== Math.ceil(MOTS.length / 7)) pb.push(`${EPISODES.length} épisodes`);
const mp3 = (f) => existsSync(f) ? statSync(f).size : 0;
for (const e of EPISODES) {
  if (Math.abs(mp3(join(app, `audio/podcast/e${e.n}.mp3`)) / 5000 - e.duree) > 3) pb.push(`épisode ${e.n} : son absent ou de mauvaise durée`);
  let t = -1; for (const x of e.lignes) { if (x[0] < t || x[0] > e.duree) pb.push(`épisode ${e.n} : minutage ${x[0]}`); t = x[0]; if (x[3] && (/[^\u0600-\u06FF\u200c «»!؟،.]|[يك]/.test(x[1]) || /[^a-zâ' ,.!?-]/.test(x[2]))) pb.push(`épisode ${e.n} : « ${x[1]} / ${x[2]} »`); }
  for (const m of MOTS.slice(7 * e.n - 7, 7 * e.n)) if (!e.lignes.some((x) => x[1] === m.fa) || !e.lignes.some((x) => x[1] === m.pfa)) pb.push(`épisode ${e.n} : mot ${m.id} absent`);
}
console.log(pb.length ? pb.join("\n") : `OK : ${MOTS.length} mots, ${Object.keys(LETTRES).length} lettres, ${EPISODES.length} épisodes, sons présents`);
process.exit(pb.length ? 1 : 0);
