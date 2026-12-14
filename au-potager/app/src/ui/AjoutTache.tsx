import { useState } from 'preact/hooks'
import { aujourdhui, nouvelId } from '../domain/dates'
import { etat, sauverTache } from './etat'

export function AjoutTache({ onFermer }: { onFermer: () => void }) {
  const [titre, setTitre] = useState('')
  const [date, setDate] = useState(aujourdhui())
  const [elementId, setElementId] = useState('')
  async function valider() {
    if (!titre.trim()) return
    await sauverTache({ id: nouvelId(), titre: titre.trim(), date, elementId: elementId || null, faite: false })
    onFermer()
  }
  return (
    <div class="modale" onClick={onFermer}>
      <div class="formulaire" role="dialog" aria-label="Nouvelle tâche" onClick={(e) => e.stopPropagation()}>
        <h2 class="titre">Nouvelle tâche</h2>
        <label>Quoi ?<input value={titre} onInput={(e) => setTitre(e.currentTarget.value)} placeholder="Pailler les fraisiers" autoFocus /></label>
        <label>Quand ?<input type="date" value={date} onChange={(e) => e.currentTarget.value && setDate(e.currentTarget.value)} /></label>
        <label>Où ? (facultatif)
          <select value={elementId} onChange={(e) => setElementId(e.currentTarget.value)}>
            <option value="">—</option>
            {etat.jardin.value?.elements.map((e) => <option key={e.id} value={e.id}>{e.nom}</option>)}
          </select>
        </label>
        <button class="bouton plein vert" onClick={valider}>Ajouter</button>
        <button class="bouton plein discret" onClick={onFermer}>Annuler</button>
      </div>
    </div>
  )
}
