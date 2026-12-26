/* Met la page de simulation sur sa propre adresse de test Hostinger, à part de misterpotager.com (jamais touché ici).
   NODE_USE_ENV_PROXY=1 node planif-potager/simulation/deploy.mjs
   Adresse : simulation/hostinger.json ; absente, un sous-domaine gratuit est créé et noté. */
import { readFile, writeFile, stat, mkdtemp } from "node:fs/promises"; import { execFileSync } from "node:child_process"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url"; import { tmpdir } from "node:os";
const ici = dirname(fileURLToPath(import.meta.url)), API = "https://developers.hostinger.com/api/hosting/v1", TOKEN = process.env.HOSTINGER_API_TOKEN ?? "proxy-injected", sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(method, path, body) {
  for (let i = 0; i < 6; i++) {
    const r = await fetch(API + path, { method, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json", accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
    if ((r.status === 409 || r.status === 429 || r.status >= 500) && i < 5) { await sleep(1000 * (+r.headers.get("retry-after") || 10)); continue; }
    const t = await r.text(); if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {};
  }
}
const fichier = join(ici, "hostinger.json"), cfg = JSON.parse(await readFile(fichier, "utf8").catch(() => "{}")), prod = JSON.parse(await readFile(join(ici, "..", "hostinger.json"), "utf8"));
if (!cfg.domain) { cfg.domain = (await api("POST", "/domains/free-subdomains")).domain; await writeFile(fichier, JSON.stringify(cfg, null, 2) + "\n"); console.log("adresse :", cfg.domain); }
if ([prod.domain, prod.ancien].includes(cfg.domain) || !cfg.domain.endsWith(".hostingersite.com")) throw new Error("La simulation ne va que sur son adresse de test.");
const site = async () => (await api("GET", "/websites?per_page=100")).data.find((x) => x.domain === cfg.domain); let w = await site();
if (!w) {
  await api("POST", `/orders/${prod.order}/onboardings`, { domain: cfg.domain });
  for (let i = 0; i < 40 && !w; i++) { await sleep(8000); const s = await api("GET", `/onboardings?domain=${encodeURIComponent(cfg.domain)}`), st = (Array.isArray(s) ? s : s.data ?? [])[0]?.status; if (st === "failed") throw new Error("création du site échouée"); if (st === "completed") w = await site(); }
  if (!w) throw new Error("site pas encore prêt : relancer la commande"); console.log("site créé");
}
const d = await mkdtemp(join(tmpdir(), "simu-")), zip = d + ".zip"; execFileSync(process.execPath, [join(ici, "preparer.mjs"), d]); execFileSync("zip", ["-qr", zip, "."], { cwd: d });
const up = await api("POST", "/files/upload-urls", { username: w.username, domain: cfg.domain }), cible = `${up.url.replace(/\/$/, "")}/site.zip?override=true`, h = { "X-Auth": up.auth_key, "X-Auth-Rest": up.rest_auth_key, "Tus-Resumable": "1.0.0" }, taille = (await stat(zip)).size;
let r = await fetch(cible, { method: "POST", headers: { ...h, "Upload-Length": String(taille), "Upload-Offset": "0" } }); if (r.status !== 201) throw new Error(`envoi ${r.status}`);
r = await fetch(cible, { method: "PATCH", headers: { ...h, "Upload-Offset": "0", "Content-Type": "application/offset+octet-stream" }, body: await readFile(zip) }); if (r.status !== 204 && r.status !== 200) throw new Error(`envoi ${r.status}`);
await api("POST", `/accounts/${w.username}/websites/${cfg.domain}/deploy`, { archive_path: "site.zip" }); console.log(`✓ en ligne (${(taille / 1e6).toFixed(1)} Mo) → https://${cfg.domain}/`);
