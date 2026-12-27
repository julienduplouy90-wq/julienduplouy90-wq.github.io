// Allège le code envoyé en ligne : enlève les commentaires et les espaces inutiles, rien d'autre (aucun nom changé, aucune ligne réécrite).
// Travaille sur la copie envoyée, jamais sur les fichiers du dossier. Chaque script est relu après coup : s'il ne dit pas
// exactement la même chose que l'original, ou si l'outil de lecture (acorn) manque, l'original part tel quel.
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";

// Seul outil : le lecteur de code acorn, version fixée, posé dans un dossier temporaire (le projet reste sans dépendance).
export function lecteur() {
  const d = mkdtempSync(join(tmpdir(), "alleger-"));
  execFileSync("npm", ["install", "--prefix", d, "--ignore-scripts", "--no-audit", "--no-fund", "--silent", "acorn@8.14.0"], { stdio: "ignore", timeout: 60000 });
  return createRequire(join(d, "x.js"))("acorn");
}
const lire = (acorn, code, jetons) => {
  const o = { ecmaVersion: "latest", ...(jetons && { onToken: jetons }) };
  try { return [acorn.parse(code, { ...o, sourceType: "script" }), "script"]; }
  catch { if (jetons) jetons.length = 0; return [acorn.parse(code, { ...o, sourceType: "module" }), "module"]; }
};
// L'arbre du programme sans les positions : deux textes de même arbre font exactement la même chose.
const arbre = (n) => JSON.stringify(n, (k, v) => k === "start" || k === "end" ? undefined : typeof v === "bigint" ? `${v}n` : v instanceof RegExp ? String(v) : v);

export function allegerJs(acorn, code) {
  const J = [], [avant, type] = lire(acorn, code, J);
  let r = "", fin = 0;
  for (const j of J) {
    if (j.type.label === "eof") break;
    const vide = code.slice(fin, j.start), mot = code.slice(j.start, j.end);
    // Un retour à la ligne reste un retour à la ligne ; un espace ne part que si rien ne peut se coller.
    if (vide) r += /[\n\r\u2028\u2029]/.test(vide) ? "\n" : /[\w$\u0080-\uffff\\#]$/.test(r) && /^[\w$\u0080-\uffff\\#]/.test(mot) || /[+\-\/<>*&|?.=!]$/.test(r) && /^[+\-\/<>*&|?.=!]/.test(mot) || /\d$/.test(r) && mot[0] === "." ? " " : "";
    r += mot; fin = j.end;
  }
  r = r.trimStart() + "\n";
  const [apres, t] = lire(acorn, r);
  if (t !== type || arbre(avant) !== arbre(apres)) throw new Error("résultat différent de l'original");
  return r;
}
const TEXTES = /("(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*')|\/\*[^]*?\*\/|\s+/g, nu = (css) => css.replace(TEXTES, (m, texte) => texte ?? "");
export function allegerCss(css) {
  const r = reduireCss(css);
  if (nu(r) !== nu(css)) throw new Error("résultat différent de l'original");
  return r;
}
const reduireCss = (css) => css
  .replace(/("(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|url\([^)"']*\))|\/\*[^]*?\*\/|\s+/g, (m, garde) => garde ?? (m[0] === "/" ? "" : " "))
  .replace(/("(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|url\([^)"']*\))|\s*([{};])\s*/g, (m, garde, s) => garde ?? s).trim() + "\n";

// Allège les fichiers nommés d'un dossier (la copie à envoyer).
export async function allegerDossier(dossier, fichiers) {
  let acorn, avant = 0, apres = 0; const intacts = [];
  try { acorn = lecteur(); } catch { console.log("allègement sauté (lecteur de code indisponible) : fichiers envoyés tels quels"); return; }
  for (const f of fichiers) {
    const p = join(dossier, f), code = await readFile(p, "utf8"); let r = code;
    try { r = f.endsWith(".css") ? allegerCss(code) : allegerJs(acorn, code); } catch (e) { intacts.push(`${f} (${e.message})`); }
    if (r !== code) await writeFile(p, r);
    avant += Buffer.byteLength(code); apres += Buffer.byteLength(r);
  }
  console.log(`code allégé : ${Math.round(avant / 1024)} Ko → ${Math.round(apres / 1024)} Ko${intacts.length ? ` ; laissés tels quels : ${intacts.join(", ")}` : ""}`);
}
