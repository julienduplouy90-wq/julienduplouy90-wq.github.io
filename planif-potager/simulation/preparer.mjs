/* Fabrique la page de simulation dans un dossier : l'appli telle quelle, plus simulation/ ; sans compte, sans e-mail, sans PHP, sans hors-ligne.
   node simulation/preparer.mjs <dossier de sortie, vide> */
import { cpSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url";
const ici = join(dirname(fileURLToPath(import.meta.url)), ".."), out = process.argv[2]; if (!out) throw new Error("Dossier de sortie ?"); mkdirSync(out, { recursive: true });
for (const f of readdirSync(ici)) if (/\.(js|css|webmanifest)$/.test(f) && !["sw.js", "demo3d.js"].includes(f) || ["vendor", "icones", "polices", "img", "matieres"].includes(f)) cpSync(join(ici, f), join(out, f), { recursive: true });
mkdirSync(join(out, "simulation"), { recursive: true }); for (const f of ["simu.js", "simu.css", "climat.js", "relief.js", "son.js", "sons"]) cpSync(join(ici, "simulation", f), join(out, "simulation", f), { recursive: true });
let h = readFileSync(join(ici, "index.html"), "utf8"); const v = Date.now().toString(36), m = h.match(/<script src="demo3d\.js\?v=\d+"><\/script>/); if (!m) throw new Error("demo3d.js introuvable dans index.html");
h = h.replace(m[0], `<meta name="robots" content="noindex, nofollow"><link rel="stylesheet" href="simulation/simu.css?v=${v}"><script src="simulation/climat.js?v=${v}"></script><script src="simulation/relief.js?v=${v}"></script><script src="simulation/son.js?v=${v}"></script><script src="simulation/simu.js?v=${v}"></script>`).replace(/<title>[^<]*<\/title>/, "<title>Simulation de potager</title>"); writeFileSync(join(out, "index.html"), h);
writeFileSync(join(out, ".htaccess"), 'Header set X-Robots-Tag "noindex, nofollow"\n'); console.log("prêt :", out);
