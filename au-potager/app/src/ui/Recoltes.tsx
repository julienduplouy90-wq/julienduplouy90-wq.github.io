import { useState } from 'preact/hooks'
import { cultureActive } from '../domain/calendrier'
import { aujourdhui, formatFr, nouvelId } from '../domain/dates'
import { legume } from '../domain/donnees'
import { lirePoids, totauxSaison } from '../domain/recoltes'
import { ChampLegume } from './ChampLegume'
import { etat, sauverRecolte, supprimerRecolte } from './etat'
import { euros, kg } from './format'

const MOIS = ['Janv', 'Févr', 'Mars', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc']

export function Recoltes() {
  const [saisie, setSaisie] = useState(false)
  const today = aujourdhui()
  const annee = Number(today.slice(0, 4))
  const t = totauxSaison(etat.recoltes.value, etat.profil.value, annee)
  const mois = MOIS.map((nom, i) => ({ nom, v: t.parMois[i], i })).filter((m) => (m.i >= 3 && m.i <= 9) || m.v > 0)
  const max = Math.max(...mois.map((m) => m.v), 0.001)
  const dernieres = [...etat.recoltes.value].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20)

  return (
    <main class="ecran">
      <p class="meta">Saison {annee}</p>
      <h1 class="titre">Récoltes</h1>
      <section class="carte">
        <div class="stats">
          <div><b data-testid="total-kg">{kg(t.kg)}</b>récoltés</div>
          <div><b>{euros(t.euros)}</b>économisés</div>
          <div class="vendus"><b>0 €</b>vendus · bientôt</div>
        </div>
        <div class="barres" aria-hidden="true">
          {mois.map((m) => <div key={m.nom}><span style={{ height: `${Math.max(3, (m.v / max) * 100)}%` }} class={m.v > 0 ? 'plein' : ''} /><small>{m.nom}</small></div>)}
        </div>
      </section>
      <button class="bouton plein vert" onClick={() => setSaisie(true)}>+ Noter une récolte</button>
      <section class="carte">
        <p class="petit">Dernières saisies</p>
        {dernieres.length === 0 && <p class="aide">Note tes récoltes au fil de la saison : tu verras ce que ton potager te rapporte.</p>}
        {dernieres.map((r) => (
          <div class="ligne" key={r.id}>
            <span>{legume(r.legumeId).nom} <small class="aide">· {formatFr(r.date).split(' ').slice(1).join(' ')}</small></span>
            <span>{kg(r.kg)} <button class="suppr" aria-label={`Supprimer ${legume(r.legumeId).nom} du ${r.date}`} onClick={() => confirm('Supprimer cette récolte ?') && supprimerRecolte(r.id)}>×</button></span>
          </div>
        ))}
      </section>
      {saisie && <SaisieRecolte onFermer={() => setSaisie(false)} />}
    </main>
  )
}

function SaisieRecolte({ onFermer }: { onFermer: () => void }) {
  const today = aujourdhui()
  const enPlace = [...new Set(etat.cultures.value.filter((c) => cultureActive(c, today)).map((c) => c.legumeId))]
  const [legumeId, setLegumeId] = useState(enPlace[0] ?? 'tomate')
  const [poids, setPoids] = useState('')
  const [date, setDate] = useState(today)
  const [erreur, setErreur] = useState('')
  async function valider() {
    const v = lirePoids(poids)
    if (v === null) return setErreur('Indique un poids, par exemple 1,5 kg ou 800 g.')
    await sauverRecolte({ id: nouvelId(), legumeId, date, kg: v })
    onFermer()
  }
  return (
    <div class="modale" onClick={onFermer}>
      <div class="formulaire" role="dialog" aria-label="Noter une récolte" onClick={(e) => e.stopPropagation()}>
        <h2 class="titre">Noter une récolte</h2>
        <ChampLegume valeur={legumeId} onChange={setLegumeId} enTete={enPlace} />
        <label>Poids<input inputMode="decimal" placeholder="1,5 kg ou 800 g" value={poids} onInput={(e) => { setPoids(e.currentTarget.value); setErreur('') }} autoFocus /></label>
        <label>Date<input type="date" value={date} max={today} onChange={(e) => e.currentTarget.value && setDate(e.currentTarget.value)} /></label>
        {erreur && <p class="erreur" role="alert">{erreur}</p>}
        <button class="bouton plein vert" onClick={valider}>Enregistrer</button>
        <button class="bouton plein discret" onClick={onFermer}>Annuler</button>
      </div>
    </div>
  )
}
