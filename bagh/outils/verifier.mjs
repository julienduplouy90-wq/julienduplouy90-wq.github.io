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
console.log(pb.length ? pb.join("\n") : `OK : ${MOTS.length} mots, ${Object.keys(LETTRES).length} lettres, sons présents`);
process.exit(pb.length ? 1 : 0);
