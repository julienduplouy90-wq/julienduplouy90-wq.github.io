#!/usr/bin/env node
// Met en ligne Planif'Potager sur Hostinger (API developers.hostinger.com), sur le modèle de au-potager/deploy-hostinger.mjs.
//   NODE_USE_ENV_PROXY=1 node planif-potager/deploy-hostinger.mjs   (session cloud : jeton injecté)
//   HOSTINGER_API_TOKEN=... node planif-potager/deploy-hostinger.mjs (ailleurs)
// Domaine : champ "domain" de hostinger.json ("auto" = sous-domaine gratuit *.hostingersite.com, écrit dans le fichier).
// Envoie les fichiers servis de l'app (pas les docs ni ce script), avec noindex (robots.txt + en-tête X-Robots-Tag).
// Le déploiement par archive VIDE public_html : le potager reste dans le navigateur, et la liste d'attente (attente.php) est rangée à côté de public_html.
import { readFile, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const SERVIS = ["index.html", "style.css", "app.js", "parler.js", "voix.js", "sol.js", "journal.js", "depenses.js", "protege.js", "poules.js", "eau.js", "potagers.js", "quantites.js", "ranger.js", "suite.js", "dossier.js", "complete.js", "sondage.js", "compte.js", "vue3d.js", "demo3d.js", "vendor", "compte.php", "meteo.js", "meteo.php", "attente.php", "forme.js", "ciel.js", "jardin.js", "data.js", "varietes.js", "credits.js", "sw.js", "manifest.webmanifest", "icones", "polices", "img"];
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
const zip = join(tmpdir(), `planif-${Date.now()}.zip`);
const extra = join(tmpdir(), `planif-extra-${Date.now()}`);
execFileSync("mkdir", ["-p", extra]);
await writeFile(join(extra, "robots.txt"), "User-agent: *\nDisallow: /\n");
await writeFile(join(extra, ".htaccess"), "Header set X-Robots-Tag \"noindex, nofollow\"\n<FilesMatch \"\\.(js|css|html|webmanifest)$\">\n  Header set Cache-Control \"no-cache\"\n</FilesMatch>\n");
// Le site de présentation (dossier mister-potager/ du dépôt) est servi sous /presentation/
execFileSync("cp", ["-r", join(here, "..", "mister-potager"), join(extra, "presentation")]);
execFileSync("rm", [join(extra, "presentation", "README.md")]);
execFileSync("zip", ["-qr", zip, ...SERVIS], { cwd: here });
execFileSync("zip", ["-qr", zip, "robots.txt", ".htaccess", "presentation"], { cwd: extra });
const size = (await stat(zip)).size;
const target = `${up.url.replace(/\/$/, "")}/site.zip?override=true`;
const h = { ...fh, "Tus-Resumable": "1.0.0" };
let r = await fetch(target, { method: "POST", headers: { ...h, "Upload-Length": String(size), "Upload-Offset": "0" } });
if (r.status !== 201) throw new Error(`TUS create ${r.status} ${await r.text()}`);
r = await fetch(target, { method: "PATCH", headers: { ...h, "Upload-Offset": "0", "Content-Type": "application/offset+octet-stream" }, body: await readFile(zip) });
if (r.status !== 204 && r.status !== 200) throw new Error(`TUS patch ${r.status} ${await r.text()}`);
await api("POST", `/accounts/${w.username}/websites/${cfg.domain}/deploy`, { archive_path: "site.zip" });
console.log(`✓ déployé (${(size / 1e6).toFixed(2)} Mo) → https://${cfg.domain}/`);
