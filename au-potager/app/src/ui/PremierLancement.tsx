import { useState } from 'preact/hooks'
import { nouvelId } from '../domain/dates'
import { zoneDepuisCodePostal } from '../domain/zone'
import { demanderPersistance } from '../store/db'
import { majProfil, sauverJardin } from './etat'
import { aller } from './navigation'

const metres = (s: string) => {
  const v = Number(s.replace(',', '.'))
  return Number.isFinite(v) && v >= 1 && v <= 200 ? Math.round(v * 100) : null
}

export function PremierLancement() {
  const [cp, setCp] = useState('')
  const [foyer, setFoyer] = useState('2')
  const [larg, setLarg] = useState('10')
  const [long, setLong] = useState('5')
  const [erreur, setErreur] = useState('')

  async function valider(dessiner: boolean) {
    const z = zoneDepuisCodePostal(cp)
    if (!z.ok) return setErreur(z.erreur)
    const l = dessiner ? metres(larg) : 1000
    const h = dessiner ? metres(long) : 500
    if (!l || !h) return setErreur('Indique des dimensions entre 1 et 200 mètres.')
    const n = Math.min(10, Math.max(1, Math.round(Number(foyer)) || 2))
    await sauverJardin({ id: nouvelId(), largeurCm: l, hauteurCm: h, elements: [] })
    await majProfil({ zone: z.zone, foyer: n })
    void demanderPersistance()
    aller(dessiner ? 'jardin' : 'aujourdhui')
  }

  return (
    <main class="ecran accueil">
      <p class="meta">Bienvenue</p>
      <h1 class="titre">Au potager</h1>
      <p class="intro">Ton potager, semaine après semaine. Trois questions pour commencer.</p>
      <div class="carte formulaire">
        <label>Code postal<input inputMode="numeric" autoComplete="postal-code" value={cp} onInput={(e) => { setCp(e.currentTarget.value); setErreur('') }} /></label>
        <p class="aide">Il sert à connaître ton climat (dates de gelées). Rien n'est envoyé.</p>
        <label>Personnes au foyer<input type="number" min={1} max={10} value={foyer} onInput={(e) => setFoyer(e.currentTarget.value)} /></label>
        <div class="deux">
          <label>Largeur (m)<input inputMode="decimal" value={larg} onInput={(e) => setLarg(e.currentTarget.value)} /></label>
          <label>Longueur (m)<input inputMode="decimal" value={long} onInput={(e) => setLong(e.currentTarget.value)} /></label>
        </div>
        {erreur && <p class="erreur" role="alert">{erreur}</p>}
        <button class="bouton plein vert" onClick={() => valider(true)}>Dessiner mon jardin</button>
        <button class="bouton plein discret" onClick={() => valider(false)}>Plus tard</button>
      </div>
    </main>
  )
}
