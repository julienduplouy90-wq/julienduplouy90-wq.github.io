import { cultureActive } from '../../domain/calendrier'
import { aujourdhui, nouvelId } from '../../domain/dates'
import { legume } from '../../domain/donnees'
import { HAUTEUR_BAC_MAX, HAUTEUR_BAC_MIN, materiauxBac } from '../../domain/palette'
import { culturesDe } from '../../domain/plan'
import { hauteurBac } from '../../domain/recap'
import type { Element } from '../../domain/types'
import { etat, supprimerElement } from '../etat'
import { GUIDE_BAC_PALETTES } from '../liens'
import { aller } from '../navigation'

interface Props {
  e: Element
  onModifier: (e: Element) => void
  onFermer: () => void
  /** Ouvre le choix d'un légume à placer. */
  onPlacer: () => void
}

const dim = (cm: number) => String(cm / 100).replace('.', ',')
const lireM = (s: string) => {
  const v = Number(s.replace(',', '.').trim())
  return Number.isFinite(v) && v > 0 ? Math.round(v * 100) : null
}

/** Réglages de l'élément sélectionné, en feuille ancrée en bas de l'écran : le plan reste visible au-dessus. */
export function PanneauElement({ e, onModifier, onFermer, onPlacer }: Props) {
  const toutes = culturesDe(e.id, etat.cultures.value)
  const today = aujourdhui()
  const enPlace = toutes.filter((c) => cultureActive(c, today))
  const cultivable = e.type === 'planche' || e.type === 'bac' || e.type === 'serre'
  const mat = e.type === 'bac' ? materiauxBac({ l: e.l, h: e.h, hauteurCm: hauteurBac(e) }) : null

  async function supprimer() {
    const n = toutes.length
    const q = n > 0 ? `Supprimer ${e.nom} et ses ${n} cultures ? Les récoltes déjà notées sont conservées.` : `Supprimer ${e.nom} ?`
    if (!confirm(q)) return
    await supprimerElement(e.id)
    onFermer()
  }

  function dupliquer() {
    // La copie est posée juste à droite (ou en dessous si elle ne tient pas) ; elle est ensuite gardée dans le terrain.
    const j = etat.jardin.value
    const aDroite = j ? e.x + 2 * e.l + 20 <= j.largeurCm : true
    onModifier({ ...e, id: nouvelId(), nom: `${e.nom} (copie)`, x: aDroite ? e.x + e.l + 20 : e.x, y: aDroite ? e.y : e.y + e.h + 20 })
  }

  return (
    <section class="panneau" aria-label={`Réglages de ${e.nom}`}>
      <div class="panneau-tete">
        <input class="champ nom" aria-label="Nom" value={e.nom} onChange={(ev) => onModifier({ ...e, nom: ev.currentTarget.value.trim() || e.nom })} />
        <button class="fermer" aria-label="Fermer les réglages" onClick={onFermer}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </div>

      <details open class="section">
        <summary>Dimensions</summary>
        <div class={`formulaire ${e.type === 'bac' ? 'trois' : 'deux'}`}>
          <label>Largeur (m)<input inputMode="decimal" value={dim(e.l)} onChange={(ev) => { const v = lireM(ev.currentTarget.value); if (v) onModifier({ ...e, l: v }) }} /></label>
          <label>Longueur (m)<input inputMode="decimal" value={dim(e.h)} onChange={(ev) => { const v = lireM(ev.currentTarget.value); if (v) onModifier({ ...e, h: v }) }} /></label>
          {e.type === 'bac' && (
            <label>Hauteur (cm)<input type="number" inputMode="numeric" min={HAUTEUR_BAC_MIN} max={HAUTEUR_BAC_MAX} step={10} value={hauteurBac(e)}
              onChange={(ev) => { const v = Math.round(Number(ev.currentTarget.value)); onModifier({ ...e, hauteurCm: Math.min(HAUTEUR_BAC_MAX, Math.max(HAUTEUR_BAC_MIN, Number.isFinite(v) ? v : hauteurBac(e))) }) }} /></label>
          )}
        </div>
        <p class="aide">Mesures extérieures. Glisse l'élément pour le déplacer, ou le rond orange pour changer sa taille.</p>
      </details>

      {cultivable && (
        <details class="section">
          <summary>Cultures en place ({enPlace.length})</summary>
          {enPlace.length === 0 && <p class="aide">Rien en place pour l'instant.</p>}
          {enPlace.map((c) => (
            <p class="ligne" key={c.id}><span>{legume(c.legumeId).nom}</span><span class="aide">{c.nbPlants} plant{c.nbPlants > 1 ? 's' : ''}</span></p>
          ))}
          <button class="bouton plein vert" onClick={onPlacer}>Placer un légume</button>
        </details>
      )}

      {mat && (
        <details class="section">
          <summary>Matériaux et découpe</summary>
          <p class="chiffre">{mat.palettes} palette{mat.palettes > 1 ? 's' : ''} · {mat.planches} planches</p>
          <p class="aide">{mat.rangs} rangs de planches · {mat.poteaux.nombre} poteaux de {mat.poteaux.longueurCm} cm · {mat.vis} vis · {mat.terreauLitres} L de terreau ({mat.sacs40L} sacs de 40 L)</p>
          {mat.alertes.map((a) => <p class="attention" key={a}>{a}</p>)}
          <button class="lien gauche" onClick={() => aller('recap')}>Liste de découpe complète</button>
          <a class="lien gauche" href={GUIDE_BAC_PALETTES} target="_blank" rel="noopener">Guide : construire un bac en palettes</a>
        </details>
      )}

      <div class="actions">
        <button class="bouton discret" onClick={dupliquer}>Dupliquer</button>
        <button class="bouton danger" onClick={supprimer}>Supprimer</button>
      </div>
    </section>
  )
}
