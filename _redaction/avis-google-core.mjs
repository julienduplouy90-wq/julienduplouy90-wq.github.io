// Relevé des avis Google depuis la version mobile de Google Maps (vue publique, sans compte).
// Sans connexion, Google n'affiche qu'une partie des avis (les plus pertinents, ~8),
// mais toujours la note globale et le nombre total exacts.
// Retourne { note, nombre, avis: [{ id, auteur, note, texte, relatif, date }] }.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
function chargerPlaywright() {
  try {
    return require('playwright');
  } catch {
    // Playwright installé globalement (environnement cloud).
    const { execSync } = require('node:child_process');
    const racine = execSync('npm root -g').toString().trim();
    return require(`${racine}/playwright`);
  }
}

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « il y a 5 jours » → « décembre 2026 » (mois approximatif de publication). */
export function dateDepuisRelatif(relatif, maintenant = new Date()) {
  const d = new Date(maintenant);
  const m = relatif.match(/il y a (un|une|\d+)\s+(minute|heure|jour|semaine|mois|an)/);
  if (m) {
    const n = /^\d+$/.test(m[1]) ? Number(m[1]) : 1;
    const u = m[2];
    if (u === 'jour') d.setDate(d.getDate() - n);
    else if (u === 'semaine') d.setDate(d.getDate() - 7 * n);
    else if (u === 'mois') d.setMonth(d.getMonth() - n);
    else if (u === 'an') d.setFullYear(d.getFullYear() - n);
  }
  return `${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

const nombreFr = (s) => Number(String(s).replace(/\s| | /g, '').replace(',', '.'));

export async function releverAvis({ requete, placeId, variantes = [] }, essais = 3) {
  // Google résout parfois l'identifiant de lieu vers la fiche de l'ADRESSE (« Aucun avis ») :
  // on essaie donc plusieurs formes de lien avant d'abandonner.
  const liens = [
    { requete, placeId },
    { requete },
    ...variantes.map((v) => ({ requete: v })),
  ];
  let derniere;
  for (let i = 0; i < essais; i++) {
    for (const lien of liens) {
      try {
        return await releverUneFois(lien);
      } catch (e) {
        derniere = e;
      }
    }
    await new Promise((r) => setTimeout(r, 15000));
  }
  throw derniere;
}

async function releverUneFois({ requete, placeId }) {
  const { chromium, devices } = chargerPlaywright();
  const url =
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(requete) +
    (placeId ? `&query_place_id=${placeId}` : '');
  const navigateur = await chromium.launch();
  try {
    const ctx = await navigateur.newContext({ ...devices['iPhone 13'], locale: 'fr-FR' });
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    if (/consent\.google/.test(page.url())) {
      await page.click('button:has-text("Tout accepter")').catch(() => {});
    }
    await page.waitForTimeout(6000);

    // Note et nombre : « 4,9 (32) » sur la fiche repliée, « 32 avis » une fois dépliée.
    let texte = (await page.innerText('body')).replace(/\s+/g, ' ');
    let note = null;
    let nombre = null;
    const m1 = texte.match(/(\d[,.]\d)\s*\((\d[\d\s ]*)\)/);
    if (m1) [note, nombre] = [nombreFr(m1[1]), nombreFr(m1[2])];

    let plus = await page.$('text=/Plus d.avis/');
    if (!plus) {
      const repli = await page.$('text=/\\(\\d+\\)/');
      if (repli) {
        await repli.click().catch(() => {});
        await page.waitForTimeout(4000);
      }
      plus = await page.$('text=/Plus d.avis/');
    }
    texte = (await page.innerText('body')).replace(/\s+/g, ' ');
    const m2 = texte.match(/(\d[,.]\d)\s+(\d[\d\s ]*)\s+avis/);
    if (m2 && note === null) [note, nombre] = [nombreFr(m2[1]), nombreFr(m2[2])];

    if (plus) {
      await plus.click().catch(() => {});
      await page.waitForTimeout(5000);
    }
    for (let i = 0; i < 12; i++) {
      await page.mouse.wheel(0, 5000);
      await page.waitForTimeout(800);
    }
    // Déplie les avis tronqués (« … Plus »).
    await page.$$eval('button[jsaction*="review.expandReview"]', (bs) => bs.forEach((b) => b.click()));
    await page.waitForTimeout(2500);

    const bruts = await page.$$eval('div.jftiEf[data-review-id]', (els) =>
      els.map((e) => ({
        id: e.getAttribute('data-review-id'),
        auteur: e.querySelector('.d4r55')?.innerText?.trim() || e.getAttribute('aria-label') || '',
        etoiles: e.querySelector('span[role="img"][aria-label*="étoile"]')?.getAttribute('aria-label') || '',
        relatif: e.querySelector('.rsqaWe')?.innerText?.trim() || '',
        texte: e.querySelector('.wiI7pd')?.innerText?.trim() || '',
      })),
    );
    const vus = new Set();
    const avis = [];
    for (const r of bruts) {
      if (!r.id || vus.has(r.id)) continue;
      vus.add(r.id);
      avis.push({
        id: r.id,
        auteur: r.auteur,
        note: Number((r.etoiles.match(/\d/) || [5])[0]),
        texte: r.texte.replace(/\s*…\s*Plus$/, '').replace(/\s+\n/g, '\n').trim(),
        relatif: r.relatif,
        date: dateDepuisRelatif(r.relatif),
      });
    }
    if (note === null || nombre === null) throw new Error('Note ou nombre d’avis introuvable sur la fiche Google.');
    return { note, nombre, avis };
  } finally {
    await navigateur.close();
  }
}
