import { useState } from 'preact/hooks'
import { conflits } from '../domain/associations'
import { cultureActive } from '../domain/calendrier'
import { aujourdhui, formatFr } from '../domain/dates'
import { legume } from '../domain/donnees'
import { PALETTE } from '../domain/palette'
import { tropSerres } from '../domain/plan'
import { dimensions, plantation, texteRecapitulatif, totauxMateriaux } from '../domain/recap'
import { exporter } from '../store/sauvegarde'
import { etat } from './etat'
import { Cultures } from './jardin/Cultures'
import { Plan } from './jardin/Plan'
import { SITE_PALETTES } from './liens'
import { aller } from './navigation'

const cm = (v: number) => String(v).replace('.', ',')
const court = (iso: string) => formatFr(iso).split(' ').slice(1).join(' ')

/** Tout ce qu'il faut pour passer à l'action : plan, matériaux et découpe, plantation ; imprimable et partageable. */
export function Recapitulatif() {
  const [note, setNote] = useState('')
  const j = etat.jardin.value
  if (!j) return null
  const today = aujourdhui()
  const cultures = etat.cultures.value
  const visibles = cultures.filter((c) => cultureActive(c, today))
  const t = totauxMateriaux(j)
  const p = plantation(j, cultures, today)
  const aCorriger = tropSerres(visibles).length + conflits(visibles, j).length
  const structures = j.elements.filter((e) => e.type !== 'pelouse')

  async function partager() {
    const texte = texteRecapitulatif(j!, cultures, today)
    try {
      if (navigator.share) await navigator.share({ title: 'Mon jardin – Au potager', text: texte })
      else { await navigator.clipboard.writeText(texte); setNote('Récapitulatif copié : colle-le dans un message ou une note.') }
    } catch { /* partage annulé par l'utilisateur */ }
  }

  /** Les sections repliées s'impriment aussi : on les ouvre avant d'appeler l'impression. */
  function imprimer() {
    document.querySelectorAll<HTMLDetailsElement>('.recap details').forEach((d) => { d.open = true })
    window.print()
  }

  async function sauvegarder() {
    const url = URL.createObjectURL(await exporter())
    const a = document.createElement('a')
    a.href = url
    a.download = `au-potager-${today}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main class="ecran recap">
      <button class="retour non-imprime" onClick={() => aller('jardin')}>← Mon jardin</button>
      <p class="meta">{formatFr(today).replace(/^./, (c) => c.toUpperCase())}</p>
      <h1 class="titre">Récapitulatif</h1>

      <div class="actions non-imprime">
        <button class="bouton vert" onClick={imprimer}>Imprimer ou enregistrer en PDF</button>
        <button class="bouton discret" onClick={partager}>Partager</button>
        <button class="bouton discret" onClick={sauvegarder}>Sauvegarder mes données</button>
      </div>
      {note && <p class="info" role="status">{note}</p>}
      {aCorriger > 0 && <p class="attention non-imprime">{aCorriger} point{aCorriger > 1 ? 's' : ''} à corriger sur le plan (plants trop serrés ou mauvaises associations). <button class="lien en-ligne" onClick={() => aller('jardin')}>Voir le plan</button></p>}

      <section class="carte">
        <p class="petit">Plan du terrain</p>
        <p class="aide">{dimensions({ id: '', type: 'pelouse', nom: '', x: 0, y: 0, l: j.largeurCm, h: j.hauteurCm })} · {Math.round((j.largeurCm * j.hauteurCm) / 10_000)} m²</p>
        <Plan jardin={j} selection={null} onSelection={() => {}} onElement={() => {}} lectureSeule
          calque={(tp) => <Cultures cultures={visibles} date={today} enConflit={new Set()} taillePolice={tp} onOuvrir={() => {}} />} />
        <table class="tableau">
          <thead><tr><th>Structure</th><th>Dimensions</th></tr></thead>
          <tbody>{structures.map((e) => <tr key={e.id}><td>{e.nom}</td><td>{dimensions(e)}</td></tr>)}</tbody>
        </table>
      </section>

      {t.bacs.length > 0 && (
        <section class="carte">
          <p class="petit">Matériaux pour {t.bacs.length} bac{t.bacs.length > 1 ? 's' : ''} en palettes</p>
          <p class="chiffre">{t.palettes} palettes · {t.planches} planches</p>
          <ul class="liste">
            <li>{t.poteaux} poteaux (tasseaux de 4 × 4 cm), à la hauteur de chaque bac</li>
            <li>{t.vis} vis de 4 × 40 mm</li>
            <li>{t.terreauLitres} L de terreau, soit {t.sacs40L} sacs de 40 L</li>
            <li>{cm(t.bacheM2)} m² de géotextile pour doubler l'intérieur</li>
          </ul>
          <p class="sous-titre">Pièces à couper</p>
          <table class="tableau">
            <thead><tr><th>Longueur</th><th>Nombre</th></tr></thead>
            <tbody>{t.pieces.map((x) => <tr key={x.longueurCm}><td>{cm(x.longueurCm)} cm</td><td>{x.nombre}</td></tr>)}</tbody>
          </table>
          {t.bacs.map(({ element, materiaux }) => (
            <details key={element.id} class="section">
              <summary>{element.nom} · {dimensions(element)}</summary>
              {materiaux.alertes.map((a) => <p class="attention" key={a}>{a}</p>)}
              <p class="aide">{materiaux.rangs} rangs · {materiaux.poteaux.nombre} poteaux de {materiaux.poteaux.longueurCm} cm · {materiaux.vis} vis · {materiaux.terreauLitres} L de terreau</p>
              <ol class="decoupe">
                {materiaux.decoupe.map((d, i) => (
                  <li key={i}>
                    <span class="barre">{d.pieces.map((x, k) => <span key={k} style={{ flexGrow: x }}>{cm(x)}</span>)}{d.chute > 0 && <span class="chute" style={{ flexGrow: d.chute }}>{cm(d.chute)}</span>}</span>
                  </li>
                ))}
              </ol>
            </details>
          ))}
          <p class="aide">Hypothèses : planches de palette EUR de {PALETTE.longueurPlancheCm} × {PALETTE.largeurPlancheCm} cm, {cm(PALETTE.epaisseurCm)} cm d'épaisseur, {PALETTE.planchesParPalette} planches récupérables par palette, trait de scie de {cm(PALETTE.traitCm)} cm, un poteau au moins tous les {PALETTE.traveeMaxCm} cm, terreau jusqu'à {PALETTE.reserveHautCm} cm du bord. Les chutes (en gris) servent aux petits bacs ou aux bordures.</p>
          <a class="lien gauche non-imprime" href={SITE_PALETTES} target="_blank" rel="noopener">Guides et vidéos : construire avec des palettes</a>
        </section>
      )}

      <section class="carte">
        <p class="petit">Plantation</p>
        {p.length === 0 && <p class="aide">Aucune culture en place ou prévue. <button class="lien en-ligne non-imprime" onClick={() => aller('jardin')}>Placer des légumes</button></p>}
        {p.length > 0 && (
          <table class="tableau">
            <thead><tr><th>Où</th><th>Légume</th><th>Plants</th><th>Mise en place</th><th>Récolte prévue</th></tr></thead>
            <tbody>
              {p.flatMap(({ element, lignes }) => lignes.map((l, i) => (
                <tr key={element.id + l.legumeId + l.debut}>
                  <td>{i === 0 ? element.nom : ''}</td>
                  <td>{l.nom}</td>
                  <td>{l.plants}</td>
                  <td>{l.origine === 'semis' ? 'Semis' : 'Plantation'} le {court(l.debut)}</td>
                  <td>{court(l.recolte.debut)} → {court(l.recolte.fin)}</td>
                </tr>
              )))}
            </tbody>
          </table>
        )}
        <p class="aide">Espacements conseillés : {[...new Set(visibles.map((c) => c.legumeId))].map((id) => `${legume(id).nom.toLowerCase()} ${legume(id).espacementCm} cm`).join(', ') || '—'}.</p>
      </section>
    </main>
  )
}
