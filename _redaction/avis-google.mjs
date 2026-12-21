#!/usr/bin/env node
// Mise à jour des avis Google de Tambouloup (note, nombre, avis récents).
//
//   node _redaction/avis-google.mjs            relève Google puis met à jour les pages
//   node _redaction/avis-google.mjs --rendu    régénère seulement les pages depuis avis.json
//
// Source unique : _redaction/avis.json (dossier non public). Le script réécrit les blocs
// balisés <!--avis:home-->, <!--avis:formation--> et <!--avis:badge--> de toutes les pages.
// Règle : uniquement de VRAIS avis, recopiés tels quels depuis Google. Les avis de moins
// de 4 étoiles ne sont pas publiés automatiquement : ils sont signalés dans le rapport.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { releverAvis } from './avis-google-core.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const DONNEES = join(ICI, 'avis.json');
const FICHE = { requete: 'Tambouloup', placeId: 'ChIJo3xxXcIxqBIRjjZltOl1LZM', variantes: ['Tambouloup Gerde'] };
const LIEN_AVIS =
  'https://www.google.com/search?q=Tambouloup&amp;ludocid=10605262344141747854#lrd=0x12a831c25d717ca3:0x932d75e9b465368e,1';
const LIEN_DEPOSER = 'https://g.page/r/CY42ZbTpdS2TEBI/review';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const virgule = (n) => n.toFixed(1).replace('.', ',');
const cle = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 80);

/** « Michel PETIT » → « Michel P. » ; « A » → « A. » */
function nomCourt(auteur) {
  const mots = auteur.trim().split(/\s+/);
  const prenom = mots[0].charAt(0).toUpperCase() + mots[0].slice(1).toLowerCase();
  if (mots.length === 1) return prenom.length <= 2 ? `${prenom.replace(/\.$/, '')}.` : prenom;
  return `${prenom} ${mots[mots.length - 1].charAt(0).toUpperCase()}.`;
}

/** Coupe les avis très longs pour le bandeau ; la suite reste lisible sur Google. */
function extrait(texte, max = 260) {
  const t = texte.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return { texte: t, coupe: false };
  // Coupe de préférence à la fin d'une phrase, sinon à la fin d'un mot.
  const debut = t.slice(0, max);
  const fin = Math.max(debut.lastIndexOf('. '), debut.lastIndexOf('! '), debut.lastIndexOf('? '));
  const coupe = fin >= max * 0.5 ? debut.slice(0, fin + 1) : debut.slice(0, debut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '');
  return { texte: coupe, coupe: true };
}

function carte(a, doublon) {
  const { texte, coupe } = extrait(a.texte);
  const cache = doublon ? ' aria-hidden="true"' : '';
  return `<li class="avis-card"${cache}>
<p class="avis-stars" role="img" aria-label="${a.note} sur 5">${'★'.repeat(a.note)}${'☆'.repeat(5 - a.note)}</p>
<blockquote><p>${esc(texte)}${coupe ? '…' : ''}</p></blockquote>
<figcaption><strong>${esc(a.nom)}</strong><span>Avis Google · ${esc(a.date)}</span></figcaption>
</li>`;
}

function bandeau(avis) {
  // La piste contient deux fois la liste : la boucle est continue, sans à-coup.
  const duree = Math.max(36, avis.length * 12);
  const cartes = [...avis.map((a) => carte(a, false)), ...avis.map((a) => carte(a, true))].join('\n');
  return `<div class="avis-marquee" style="--defilement:${duree}s">
<ul class="avis-piste" role="list">
${cartes}
</ul>
</div>`;
}

function meta(d) {
  return `<p class="avis-meta"><span class="avis-note"><strong>${virgule(d.note)}</strong> sur 5 · ${d.nombre} avis Google</span><a href="${LIEN_AVIS}" target="_blank" rel="noopener noreferrer">Voir les avis sur Google <span aria-hidden="true">↗</span></a><a href="${LIEN_DEPOSER}" target="_blank" rel="noopener noreferrer">Vous avez participé ? Laissez votre avis <span aria-hidden="true">↗</span></a></p>`;
}

const blocs = {
  home: (d, avis) => `<div class="avis-head reveal">
<p class="section-kicker">Avis des participants</p>
<h2 id="avis-title">Ce qu'en disent <em>les participants.</em></h2>
</div>
${bandeau(avis)}
${meta(d)}`,
  formation: (d, avis) => `<h2 id="avis">Ce qu'en disent les participants</h2>
${bandeau(avis)}
${meta(d)}`,
  badge: (d) =>
    `<a class="avis-badge" href="/#avis" aria-label="${virgule(d.note)} sur 5, ${d.nombre} avis Google : voir les avis"><span class="avis-badge-star" aria-hidden="true">★</span><strong>${virgule(d.note)}</strong><span>· ${d.nombre} avis</span></a>`,
};

function pagesHtml(dir, out = []) {
  for (const f of readdirSync(dir)) {
    if (f.startsWith('.') || f === 'fonts') continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) pagesHtml(p, out);
    else if (f.endsWith('.html')) out.push(p);
  }
  return out;
}

function rendre(d) {
  const publies = d.avis.filter((a) => a.note >= 4 && a.texte);
  const modifies = [];
  for (const page of pagesHtml(RACINE)) {
    const avant = readFileSync(page, 'utf8');
    let html = avant;
    for (const [nom, gen] of Object.entries(blocs)) {
      const re = new RegExp(`(<!--avis:${nom}-->)[\\s\\S]*?(<!--/avis:${nom}-->)`, 'g');
      html = html.replace(re, (_, a, b) => {
        let contenu = gen(d, publies);
        // Hors de la page d'accueil, la pastille renvoie à l'ancre de la page d'accueil ;
        // sur l'accueil, à la section d'avis de la page même.
        if (nom === 'badge' && page === join(RACINE, 'index.html')) contenu = contenu.replace('href="/#avis"', 'href="#avis"');
        return `${a}\n${contenu}\n${b}`;
      });
    }
    if (html !== avant) {
      writeFileSync(page, html);
      modifies.push(page.slice(RACINE.length + 1));
    }
  }
  return modifies;
}

const d = JSON.parse(readFileSync(DONNEES, 'utf8'));
const rapport = { nouveaux: [], aVerifier: [], noteAvant: d.note, nombreAvant: d.nombre };

if (!process.argv.includes('--rendu')) {
  const g = await releverAvis(FICHE);
  if (g.nombre < d.nombre) {
    // Une baisse signale presque toujours une mauvaise fiche relevée : on ne publie rien.
    throw new Error(`Nombre d’avis en baisse (${d.nombre} → ${g.nombre}) : fiche suspecte, rien n’est modifié.`);
  }
  d.note = g.note;
  d.nombre = g.nombre;
  const connus = new Set(d.avis.map((a) => a.id).concat(d.avis.map((a) => cle(a.texte))));
  for (const a of g.avis.reverse()) {
    if (!a.texte || connus.has(a.id) || connus.has(cle(a.texte))) continue;
    const entree = { id: a.id, auteur: a.auteur, nom: nomCourt(a.auteur), note: a.note, texte: a.texte, date: a.date };
    if (a.note >= 4) {
      d.avis.unshift(entree);
      rapport.nouveaux.push(`${entree.nom} (${a.note}★)`);
    } else {
      // Avis négatif : non publié automatiquement, gardé pour décision humaine.
      d.avis.push({ ...entree, aVerifier: true });
      rapport.aVerifier.push(`${entree.nom} (${a.note}★) : ${a.texte.slice(0, 120)}`);
    }
  }
  if (g.avis.length === 0) rapport.aVerifier.push('Aucun avis lisible sur la fiche Google (affichage changé ?)');
  d.releve = new Date().toISOString().slice(0, 10);
  writeFileSync(DONNEES, JSON.stringify(d, null, 2) + '\n');
}

rapport.noteApres = d.note;
rapport.nombreApres = d.nombre;
rapport.pagesModifiees = rendre({ ...d, avis: d.avis.filter((a) => !a.aVerifier) });
console.log(JSON.stringify(rapport, null, 2));
