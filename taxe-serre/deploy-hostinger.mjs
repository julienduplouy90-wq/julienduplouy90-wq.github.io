#!/usr/bin/env node
// Met en ligne le simulateur taxe-serre sur Hostinger (API developers.hostinger.com), même méthode que au-potager/deploy-hostinger.mjs.
//   NODE_USE_ENV_PROXY=1 node taxe-serre/deploy-hostinger.mjs   (session cloud : jeton injecté)
//   HOSTINGER_API_TOKEN=... node taxe-serre/deploy-hostinger.mjs (ailleurs)
// Domaine : champ "domain" de hostinger.json ("auto" = sous-domaine gratuit *.hostingersite.com, écrit dans le fichier).
// Le déploiement par archive remplace tout public_html : le compteur (api/compteur.php) range donc ses données
// hors de public_html (dossier donnees-taxe-serre/ du domaine), qui survit aux déploiements.
import { readFile, writeFile, stat, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const FILES = ["index.html", "app.js", "style.css", "api/compteur.php"];
for (const f of FILES) await access(join(here, f));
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
let w = (await websites()).find((x) => x.domain === cfg.domain);
if (!w) {
  await api("POST", `/orders/${orderId}/onboardings`, { domain: cfg.domain });
  for (let i = 0; i < 40; i++) {
    await sleep(12000);
    const s = await api("GET", `/onboardings?domain=${encodeURIComponent(cfg.domain)}`);
    const st = (Array.isArray(s) ? s : s.data ?? [])[0]?.status;
    if (st === "completed") break;
    if (st === "failed") throw new Error(`création du site ${cfg.domain} échouée`);
  }
  w = (await websites()).find((x) => x.domain === cfg.domain);
  if (!w) throw new Error("site non créé");
  console.log(`${cfg.domain} : site créé`);
}
const up = await api("POST", "/files/upload-urls", { username: w.username, domain: cfg.domain });
const fbase = up.url.replace(/\/api\/tus(\/public_html)?\/?$/, "");
const fh = { "X-Auth": up.auth_key, "X-Auth-Rest": up.rest_auth_key };
const zip = join(tmpdir(), `taxe-serre-${Date.now()}.zip`);
// Anti-cache : Hostinger sert CSS/JS avec max-age=7 jours. On versionne leurs URL à chaque déploiement
// et on demande au navigateur de revalider index.html à chaque visite.
const stamp = Date.now().toString(36);
const stage = join(tmpdir(), `taxe-serre-stage-${stamp}`);
execFileSync("mkdir", ["-p", stage]);
execFileSync("mkdir", ["-p", join(stage, "api")]);
for (const f of FILES) {
  let c = await readFile(join(here, f), "utf8");
  if (f === "index.html") c = c.replace(/(href="style\.css|src="app\.js)(\?v=[^"]*)?"/g, `$1?v=${stamp}"`);
  await writeFile(join(stage, f), c);
}
await writeFile(join(stage, ".htaccess"), `<IfModule mod_headers.c>
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache, must-revalidate"
  </FilesMatch>
  <FilesMatch "\\.(css|js)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
</IfModule>
DirectoryIndex index.html
`);
execFileSync("bash", ["-c", `cd "${stage}" && zip -qr "${zip}" .`]);
const size = (await stat(zip)).size;
const target = `${up.url.replace(/\/$/, "")}/site.zip?override=true`;
const h = { ...fh, "Tus-Resumable": "1.0.0" };
let r = await fetch(target, { method: "POST", headers: { ...h, "Upload-Length": String(size), "Upload-Offset": "0" } });
if (r.status !== 201) throw new Error(`TUS create ${r.status} ${await r.text()}`);
r = await fetch(target, { method: "PATCH", headers: { ...h, "Upload-Offset": "0", "Content-Type": "application/offset+octet-stream" }, body: await readFile(zip) });
if (r.status !== 204 && r.status !== 200) throw new Error(`TUS patch ${r.status} ${await r.text()}`);
await api("POST", `/accounts/${w.username}/websites/${cfg.domain}/deploy`, { archive_path: "site.zip" });
console.log(`✓ déployé (${(size / 1e6).toFixed(2)} Mo) → https://${cfg.domain}/`);
