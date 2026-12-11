// Génère l'image de couverture d'un article du blog Tambouloup.
//
//   node _redaction/couverture-article.mjs --slug solstice-hiver-chamanisme \
//     --titre "Solstice d'hiver et chamanisme : traverser *la nuit la plus longue*" \
//     --surtitre "Le blog · Solstice d'hiver"
//
// Sortie : blog/<slug>/couverture.webp (1200×630, Open Graph + image de l'article)
//          blog/<slug>/couverture-600.webp (600×315, vignette de la page /blog/)
// Les *astérisques* du titre passent la partie encadrée en italique ambre (comme les <em> du site).
// Rendu : HTML aux couleurs du site (styles.css), polices locales (fonts/), loup de tambouloup-loup.jpeg.
// Le PNG de Playwright est réencodé en WebP par le canvas de Chromium (aucune dépendance en plus).
import { createRequire } from 'node:module';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Playwright est installé globalement : require() (CommonJS) respecte NODE_PATH, pas import.
const { chromium } = createRequire(import.meta.url)('playwright');

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGINE = 'http://tambouloup.local';

function args() {
  const a = process.argv.slice(2);
  const o = {};
  for (let i = 0; i < a.length; i += 2) o[a[i].replace(/^--/, '')] = a[i + 1];
  if (!o.slug || !o.titre) {
    console.error('Usage : node _redaction/couverture-article.mjs --slug <slug> --titre "<titre, *partie en italique*>" [--surtitre "<texte>"] [--qualite 0.82]');
    process.exit(1);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.slug)) { console.error('Slug invalide (kebab-case attendu).'); process.exit(1); }
  return o;
}

const echapper = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const titreHtml = (t) => echapper(t).replace(/\*(.+?)\*/g, '<em>$1</em>');

function gabarit({ titre, surtitre }) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/styles.css">
<style>
  html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:var(--night)}
  .c{position:relative;width:1200px;height:630px;color:var(--cream);isolation:isolate;overflow:hidden}
  .c::before{content:"";position:absolute;inset:0;z-index:-2;opacity:.22;background-image:radial-gradient(#f7efde7a .9px,#0000 1px);background-size:22px 22px}
  .orbite{position:absolute;border:1px solid #f7efde40;border-radius:50%;z-index:-1}
  .o1{width:560px;height:560px;right:-70px;top:35px}
  .o2{width:700px;height:700px;right:-140px;top:-35px;border-color:#f7efde1c}
  .soleil{position:absolute;right:-10px;top:85px;width:460px;height:460px;border-radius:50%;background:var(--amber);overflow:hidden;box-shadow:0 0 0 30px #eea35a0d}
  .soleil img{position:absolute;width:600px;height:600px;max-width:none;left:-72px;top:-112px;mix-blend-mode:multiply;filter:contrast(1.2) brightness(.95)}
  .texte{position:absolute;left:72px;top:0;bottom:0;width:600px;display:flex;flex-direction:column;justify-content:center}
  .eyebrow{color:var(--amber);font-size:17px;letter-spacing:.18em}
  .eyebrow span{width:40px}
  h1{font-family:Fraunces,Georgia,serif;font-weight:500;letter-spacing:-.045em;font-size:60px;line-height:1.04;text-wrap:balance;margin:26px 0 0}
  h1 em{color:var(--amber)}
  .marque{position:absolute;left:72px;bottom:48px;display:flex;align-items:center;gap:12px;font-weight:700;letter-spacing:.14em;font-size:18px}
  .marque b{color:var(--amber);font-size:34px;line-height:.7;transform:rotate(-20deg);display:inline-block}
  .marque small{font-weight:600;letter-spacing:.1em;color:#f7efdea6;font-size:14px;margin-left:10px}
</style></head><body><div class="c">
  <div class="orbite o2"></div><div class="orbite o1"></div>
  <div class="soleil"><img src="/tambouloup-loup.jpeg" alt=""></div>
  <div class="texte">
    ${surtitre ? `<p class="eyebrow"><span></span>${echapper(surtitre).toUpperCase()}</p>` : ''}
    <h1>${titreHtml(titre)}</h1>
  </div>
  <div class="marque"><b>◒</b>TAMBOULOUP<small>L'ÉCOLE DU CHAMAN · HAUTES-PYRÉNÉES</small></div>
</div></body></html>`;
}

const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

async function main() {
  const o = args();
  const qualite = Number(o.qualite || 0.82);
  const sortie = path.join(RACINE, 'blog', o.slug);
  if (!existsSync(sortie)) await mkdir(sortie, { recursive: true });

  const navigateur = await chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  // Sert les fichiers du dépôt sous une origine fictive (les CSS utilisent des chemins absolus /fonts/…).
  await page.route(`${ORIGINE}/**`, async (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    if (p === '/__couverture') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: gabarit(o) });
    const fichier = path.join(RACINE, path.normalize(p));
    if (!fichier.startsWith(RACINE) || !existsSync(fichier)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ contentType: TYPES[path.extname(fichier)] || 'application/octet-stream', body: await readFile(fichier) });
  });
  await page.goto(`${ORIGINE}/__couverture`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });

  // Réencodage WebP (grand format + vignette) dans le navigateur.
  const encoder = async (largeur, hauteur) => {
    const dataUrl = await page.evaluate(async ({ b64, largeur, hauteur, qualite }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + b64;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = largeur; c.height = hauteur;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, largeur, hauteur);
      return c.toDataURL('image/webp', qualite);
    }, { b64: png.toString('base64'), largeur, hauteur, qualite });
    return Buffer.from(dataUrl.split(',')[1], 'base64');
  };
  const grande = await encoder(1200, 630);
  const petite = await encoder(600, 315);
  await navigateur.close();

  await writeFile(path.join(sortie, 'couverture.webp'), grande);
  await writeFile(path.join(sortie, 'couverture-600.webp'), petite);
  console.log(`blog/${o.slug}/couverture.webp      ${(grande.length / 1024).toFixed(1)} Ko (1200×630)`);
  console.log(`blog/${o.slug}/couverture-600.webp  ${(petite.length / 1024).toFixed(1)} Ko (600×315)`);
  if (grande.length > 150 * 1024) console.warn('Attention : couverture > 150 Ko, baisser --qualite.');
}

main().catch((e) => { console.error(e); process.exit(1); });
