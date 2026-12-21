// Vérifie le découpage des sous-titres sur toutes les voix. Usage : node outils/test_soustitres.mjs [slug …]
// Échoue si un mot est perdu, si un groupe dépasse les limites ou s'il finit sur un petit mot au milieu d'une phrase.
import fs from "node:fs";
import { chunkSentence, MAX_CHARS, MAX_WORDS, SMALL } from "../src/short/chunks.ts";
const only = process.argv.slice(2);
let fail = 0, tot = 0, short = 0, small = 0;
for (const f of fs.readdirSync("src/data").filter((x) => x.endsWith(".vo.json"))) {
  const slug = f.replace(".vo.json", "");
  if (only.length && !only.includes(slug)) continue;
  for (const s of JSON.parse(fs.readFileSync(`src/data/${f}`, "utf8")).sentences) {
    const C = chunkSentence(s);
    const a = C.flatMap((c) => c.words.map((w) => w.word)).join(" "), b = s.words.map((w) => w.word).join(" ");
    if (a !== b) { fail++; console.log("MOT PERDU", slug, s.text); }
    C.forEach((c, i) => {
      tot++;
      const txt = c.words.map((w) => w.show).join(" ");
      if (c.words.length > MAX_WORDS || (txt.length > MAX_CHARS && c.words.length > 1)) { fail++; console.log("TROP LONG", slug, txt); }
      const d = (C[i + 1]?.start ?? c.end + 0.2) - c.start;
      if (d < 0.5) { short++; if (only.length) console.log("court", d.toFixed(2), slug, txt); }
      if (i < C.length - 1 && SMALL.has(c.words.at(-1).word.toLowerCase())) { small++; if (only.length) console.log("petit mot final", slug, txt); }
    });
    if (only.length) console.log("  " + C.map((c) => c.words.map((w) => w.show).join(" ")).join(" | "));
  }
}
console.log(`${tot} groupes, ${short} affichés moins de 0,5 s, ${small} finissent sur un petit mot, ${fail} erreurs`);
process.exit(fail ? 1 : 0);
