#!/usr/bin/env node
// Met en ligne Planif'Potager sur Hostinger (API developers.hostinger.com), sur le modèle de au-potager/deploy-hostinger.mjs.
//   NODE_USE_ENV_PROXY=1 node planif-potager/deploy-hostinger.mjs   (session cloud : jeton injecté)
//   HOSTINGER_API_TOKEN=... node planif-potager/deploy-hostinger.mjs (ailleurs)
// Met sur misterpotager.com le site de présentation (dossier mister-potager/) à la racine et l'application sous /app/.
//   --ancienne : remet l'application à l'ancienne adresse (« ancien » de hostinger.json), qui propose d'emporter ses potagers.
// Domaine : champ "domain" de hostinger.json ("auto" = sous-domaine gratuit *.hostingersite.com, écrit dans le fichier).
// Envoie les fichiers servis de l'app (pas les docs ni ce script) ; en-tête noindex sur /app/ et sur l'ancienne adresse.
// Le déploiement par archive VIDE public_html : le potager reste dans le navigateur, et la liste d'attente (attente.php) est rangée à côté de public_html.
import { readFile, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const SERVIS = ["index.html", "style.css", "app.js", "parler.js", "voix.js", "sol.js", "journal.js", "jeu.js", "depenses.js", "protege.js", "poules.js", "eau.js", "potagers.js", "quantites.js", "ranger.js", "apres.js", "soleil.js", "suite.js", "dossier.js", "complete.js", "presence.js", "sondage.js", "compte.js", "retour.js", "realisme.js", "pousse.js", "vue3d.js", "demo3d.js", "vendor", "compte.php", "meteo.js", "meteo.php", "attente.php", "forme.js", "ciel.js", "reperer.js", "jardin.js", "data.js", "varietes.js", "credits.js", "sw.js", "manifest.webmanifest", "icones", "polices", "img", "matieres"];
const API = "https://developers.hostinger.com/api/hosting/v1";
const TOKEN = process.env.HOSTINGER_API_TOKEN ?? "proxy-injected";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(method, path, body) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(API + path, { method, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
    if ((r.status === 409 || r.status === 429 || r.status >= 500) && i < 5) { await sleep(1000 * (+r.headers.get("retry-after") || 10)); continue; }
    const t = await r.text();
    if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${t.slice(0, 300)}`);
    return t ? JSON.parse(t) : {};
  }
}
const cfgFile = join(here, "hostinger.json");
const cfg = JSON.parse(await readFile(cfgFile, "utf8").catch(() => '{"domain":"auto"}'));
const orders = (await api("GET", "/orders")).data;
const orderId = cfg.order ?? orders.find((o) => /business|cloud/i.test(o.plan.name) && o.status === "active")?.id;
if (!orderId) throw new Error("Aucune commande Business/Cloud active");
if (!cfg.domain || cfg.domain === "auto") {
  cfg.domain = (await api("POST", "/domains/free-subdomains")).domain;
  cfg.order = orderId;
  await writeFile(cfgFile, JSON.stringify(cfg, null, 2) + "\n");
  console.log(`sous-domaine : ${cfg.domain}`);
}
const websites = async () => (await api("GET", "/websites?per_page=100")).data;
const ANCIENNE = process.argv.includes("--ancienne"), DOMAINE = ANCIENNE ? cfg.ancien : cfg.domain;
if (!DOMAINE) throw new Error("domaine manquant dans hostinger.json");
let w = (await websites()).find((x) => x.domain === DOMAINE);
if (!w) {
  await api("POST", `/orders/${orderId}/onboardings`, { domain: DOMAINE });
  for (let i = 0; i < 40; i++) {
    await sleep(12000);
    const s = await api("GET", `/onboardings?domain=${encodeURIComponent(DOMAINE)}`);
    const st = (Array.isArray(s) ? s : s.data ?? [])[0]?.status;
    if (st === "completed") break;
    if (st === "failed") throw new Error(`création du site ${DOMAINE} échouée`);
  }
  w = (await websites()).find((x) => x.domain === DOMAINE);
  if (!w) throw new Error("site non créé");
  console.log(`${DOMAINE} : site créé`);
}
const up = await api("POST", "/files/upload-urls", { username: w.username, domain: DOMAINE });
const fbase = up.url.replace(/\/api\/tus(\/public_html)?\/?$/, "");
const fh = { "X-Auth": up.auth_key, "X-Auth-Rest": up.rest_auth_key };
const zip = join(tmpdir(), `planif-${Date.now()}.zip`);
const extra = join(tmpdir(), `planif-extra-${Date.now()}`);
execFileSync("mkdir", ["-p", extra]);
if (ANCIENNE) execFileSync("cp", ["-r", ...SERVIS.map((f) => join(here, f)), extra]);
else {
  execFileSync("cp", ["-r", join(here, "..", "mister-potager") + "/.", extra]);
  execFileSync("rm", [join(extra, "README.md")]);
  execFileSync("mkdir", [join(extra, "app")]);
  execFileSync("cp", ["-r", ...SERVIS.map((f) => join(here, f)), join(extra, "app")]);
}
// Le site de présentation est ouvert à Google (accord de l'utilisateur, 2026-12-26). L'appli (/app/) et l'ancienne adresse restent cachées :
// on doit arriver sur la présentation, pas sur la demande d'e-mail. Rien n'est bloqué dans robots.txt, sinon Google ne lirait pas l'en-tête noindex.
const CACHE = 'Header set X-Robots-Tag "noindex, nofollow"\n';
if (!ANCIENNE) {
  await writeFile(join(extra, "app", ".htaccess"), CACHE);
  // sitemap.xml et llms.txt viennent de docs/guide/generer.mjs, avec les pages de conseils.
}
await writeFile(join(extra, "robots.txt"), (ANCIENNE ? "" : `# Moteurs de recherche et assistants (ChatGPT, Claude, Perplexity, Copilot, Gemini) : bienvenue.\n${["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "GPTBot", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot", "Applebot-Extended", "DuckAssistBot", "MistralAI-User"].map((b) => `User-agent: ${b}`).join("\n")}\nAllow: /\n\n`) + "User-agent: *\nAllow: /\n" + (ANCIENNE ? "" : `Sitemap: https://${cfg.domain}/sitemap.xml\n`));
await writeFile(join(extra, ".htaccess"), `RewriteEngine On
${ANCIENNE ? `RewriteRule ^presentation(/.*)?$ https://${cfg.domain}/ [R=302,L]` : `RewriteCond %{HTTP_HOST} ^www\\. [NC]
RewriteRule ^ https://${cfg.domain}%{REQUEST_URI} [R=301,L]
RewriteRule ^dashboard/?$ tableau.php [L]
AddDefaultCharset utf-8`}
${ANCIENNE ? CACHE : ""}<FilesMatch "\\.(js|css|html|webmanifest)$">
  Header set Cache-Control "no-cache"
</FilesMatch>
`);
execFileSync("zip", ["-qr", zip, "."], { cwd: extra });
const size = (await stat(zip)).size;
const target = `${up.url.replace(/\/$/, "")}/site.zip?override=true`;
const h = { ...fh, "Tus-Resumable": "1.0.0" };
let r = await fetch(target, { method: "POST", headers: { ...h, "Upload-Length": String(size), "Upload-Offset": "0" } });
if (r.status !== 201) throw new Error(`TUS create ${r.status} ${await r.text()}`);
r = await fetch(target, { method: "PATCH", headers: { ...h, "Upload-Offset": "0", "Content-Type": "application/offset+octet-stream" }, body: await readFile(zip) });
if (r.status !== 204 && r.status !== 200) throw new Error(`TUS patch ${r.status} ${await r.text()}`);
await api("POST", `/accounts/${w.username}/websites/${DOMAINE}/deploy`, { archive_path: "site.zip" });
console.log(`✓ déployé (${(size / 1e6).toFixed(2)} Mo) → https://${DOMAINE}/`);
