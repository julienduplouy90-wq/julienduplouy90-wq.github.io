import { periodeRecolte, stade } from '../../domain/calendrier'
import { bonnesAssociations } from '../../domain/associations'
import { aujourdhui, formatFr } from '../../domain/dates'
import { legume } from '../../domain/donnees'
import type { Culture } from '../../domain/types'
import { etat, sauverCulture, supprimerCulture } from '../etat'

export function FicheCulture({ c, onFermer }: { c: Culture; onFermer: () => void }) {
  const l = legume(c.legumeId)
  const el = etat.jardin.value?.elements.find((e) => e.id === c.elementId)
  const r = periodeRecolte(c)
  const bonnes = bonnesAssociations(c.legumeId).map((id) => legume(id).nom.toLowerCase())
  const maj = (p: Partial<Culture>) => sauverCulture({ ...c, ...p })
  return (
    <div class="modale" onClick={onFermer}>
      <div class="formulaire" role="dialog" aria-label={l.nom} onClick={(e) => e.stopPropagation()}>
        <p class="meta">{el?.nom ?? 'Élément supprimé'} · {c.mode === 'rang' ? `${c.nbPlants} plants` : '1 plant'} · {stade(c, aujourdhui()) === 'jeune' ? 'jeune' : 'adulte'}</p>
        <h2 class="titre">{l.nom}</h2>
        <label>{c.origine === 'semis' ? 'Semé le' : 'Planté le'}<input type="date" value={c.debut} onChange={(e) => e.currentTarget.value && maj({ debut: e.currentTarget.value })} /></label>
        <label>Mise en place
          <select value={c.origine} onChange={(e) => maj({ origine: e.currentTarget.value as Culture['origine'] })}>
            <option value="semis">Semis en place</option>
            <option value="plantation">Plantation</option>
          </select>
        </label>
        {c.mode === 'rang' && <label>Nombre de plants<input type="number" min={1} value={c.nbPlants} onChange={(e) => maj({ nbPlants: Math.max(1, Number(e.currentTarget.value) || 1) })} /></label>}
        <p class="aide">Récolte prévue du {formatFr(r.debut)} au {formatFr(r.fin)}{r.debut.slice(0, 4) !== c.debut.slice(0, 4) ? ` ${r.debut.slice(0, 4)}` : ''}.</p>
        {bonnes.length > 0 && <p class="aide">Bonnes associations : {bonnes.join(', ')}.</p>}
        {c.fin && <p class="aide">Culture terminée le {formatFr(c.fin)}.</p>}
        {!c.fin && <button class="bouton plein vert" onClick={async () => { await maj({ fin: aujourdhui() }); onFermer() }}>Terminer la culture</button>}
        <button class="bouton plein danger" onClick={async () => { if (confirm(`Supprimer ${l.nom} du plan ?`)) { await supprimerCulture(c.id); onFermer() } }}>Supprimer</button>
        <button class="bouton plein discret" onClick={onFermer}>Fermer</button>
      </div>
    </div>
  )
}
