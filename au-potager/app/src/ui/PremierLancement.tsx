import { useState } from 'preact/hooks'
import { MODELES, creerJardin, type Modele } from '../domain/presets'
import { zoneDepuisCodePostal } from '../domain/zone'
import { demanderPersistance } from '../store/db'
import { majProfil, sauverJardin } from './etat'
import { ERREUR_DIMENSIONS, lireMetres } from './format'
import { aller } from './navigation'

const m = (cm: number) => String(cm / 100).replace('.', ',')

export function PremierLancement() {
  const [cp, setCp] = useState('')
  const [foyer, setFoyer] = useState('2')
  const [modele, setModele] = useState<Modele['id']>('palettes')
  const [larg, setLarg] = useState('10')
  const [long, setLong] = useState('5')
  const [erreur, setErreur] = useState('')

  /** `plusTard` : plan vierge de 10 × 5 m, on arrive sur Aujourd'hui. */
  async function valider(plusTard: boolean) {
    const z = zoneDepuisCodePostal(cp)
    if (!z.ok) return setErreur(z.erreur)
    const id = plusTard ? 'vierge' : modele
    let jardin = creerJardin(id)
    if (id === 'vierge' && !plusTard) {
      const l = lireMetres(larg)
      const h = lireMetres(long)
      if (!l || !h) return setErreur(ERREUR_DIMENSIONS)
      jardin = creerJardin('vierge', l, h)
    }
    const n = Math.min(10, Math.max(1, Math.round(Number(foyer)) || 2))
    await sauverJardin(jardin)
    await majProfil({ zone: z.zone, foyer: n })
    void demanderPersistance()
    aller(plusTard ? 'aujourdhui' : 'jardin')
  }

  return (
    <main class="ecran accueil">
      <p class="meta">Gratuit · sans compte · tes données restent sur ton téléphone</p>
      <h1 class="titre grand">Au potager</h1>
      <p class="accroche">Dessine ton potager, sache quoi semer chaque semaine, et obtiens la liste de matériaux de tes bacs en palettes.</p>
      <ol class="etapes" aria-label="En trois étapes">
        <li>Choisis un modèle</li>
        <li>Place tes légumes</li>
        <li>Suis tes tâches et tes récoltes</li>
      </ol>

      <div class="carte formulaire">
        <label>Code postal<input inputMode="numeric" autoComplete="postal-code" value={cp} onInput={(e) => { setCp(e.currentTarget.value); setErreur('') }} /></label>
        <p class="aide">Il sert à connaître ton climat (dates de gelées). Rien n'est envoyé.</p>

        <fieldset class="modeles">
          <legend>Pour commencer</legend>
          {MODELES.map((x) => (
            <label key={x.id} class={`modele${modele === x.id ? ' on' : ''}`}>
              <input type="radio" name="modele" value={x.id} checked={modele === x.id} onChange={() => setModele(x.id)} />
              <span class="modele-titre">{x.titre}</span>
              <span class="modele-desc">{x.description}{x.id !== 'vierge' ? ` Terrain de ${m(x.largeurCm)} × ${m(x.hauteurCm)} m, modifiable ensuite.` : ''}</span>
            </label>
          ))}
        </fieldset>

        {modele === 'vierge' && (
          <div class="deux">
            <label>Largeur (m)<input inputMode="decimal" value={larg} onInput={(e) => setLarg(e.currentTarget.value)} /></label>
            <label>Longueur (m)<input inputMode="decimal" value={long} onInput={(e) => setLong(e.currentTarget.value)} /></label>
          </div>
        )}
        <label>Personnes au foyer<input type="number" min={1} max={10} value={foyer} onInput={(e) => setFoyer(e.currentTarget.value)} /></label>
        <p class="aide">Pour estimer ce que tu peux récolter et ce qui sera en trop.</p>
        {erreur && <p class="erreur" role="alert">{erreur}</p>}
        <button class="bouton plein vert" onClick={() => valider(false)}>Dessiner mon jardin</button>
        <button class="bouton plein discret" onClick={() => valider(true)}>Plus tard</button>
      </div>
    </main>
  )
}
