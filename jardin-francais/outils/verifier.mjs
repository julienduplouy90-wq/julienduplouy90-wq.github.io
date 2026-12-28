/* Contrôle du contenu : node jardin-francais/outils/verifier.mjs */
import { createRequire } from "module"; import { existsSync, statSync } from "fs"; import { fileURLToPath } from "url"; import { dirname, join } from "path";
const app = join(dirname(fileURLToPath(import.meta.url)), "..");
const { MASSIFS, MOTS, SONS, PROCHES } = createRequire(import.meta.url)(join(app, "mots.js"));
const pb = [], vus = new Set(), sens = new Set(), jetons = (t) => t.split(/\s+/).filter((w) => /[\p{L}]/u.test(w));
if (MOTS.length !== MASSIFS.length * 10) pb.push(`${MOTS.length} mots pour ${MASSIFS.length} massifs`);
for (const m of MOTS) {
  for (const [k, v] of Object.entries(m)) if (v === undefined || v === "") pb.push(`${m.id} : ${k} vide`);
  if (jetons(m.pfr).length !== m.lit.length) pb.push(`${m.id} : ${jetons(m.pfr).length} mots français, ${m.lit.length} sens (${m.pfr})`);
  if (/[^\p{L}'’ ,.!?-]/u.test(m.fr + m.pfr) || /[\u0600-\u06ff]/.test(m.fr + m.pfr)) pb.push(`${m.id} : caractère inattendu en français`);
  if (/[a-z]/i.test(m.pr + m.ppr + m.fa + m.pfa + m.lit.join(""))) pb.push(`${m.id} : lettres latines dans le persan`);
  if (/[يك]/.test(Object.values(m).join(""))) pb.push(`${m.id} : ي ou ك arabe`);
  if (vus.has(m.fr)) pb.push(`${m.id} : mot en double`); vus.add(m.fr);
  if (sens.has(m.fa)) pb.push(`${m.id} : sens en double`); sens.add(m.fa);
  for (const t of ["m", "p"]) { const f = join(app, "audio", `${t}${m.id}.mp3`); if (!existsSync(f) || statSync(f).size < 2000) pb.push(`${m.id} : audio ${t} absent`); }
}
for (const [id, [g]] of Object.entries(SONS)) if (!MOTS[id - 1].fr.toLowerCase().includes(g)) pb.push(`son ${g} absent du mot ${id}`);
for (const g of PROCHES) for (const i of g) if (!MOTS[i - 1]) pb.push(`proche ${i} inconnu`);
console.log(pb.length ? pb.join("\n") : `OK : ${MOTS.length} mots, ${Object.keys(SONS).length} sons du français, audio présent`);
process.exit(pb.length ? 1 : 0);
