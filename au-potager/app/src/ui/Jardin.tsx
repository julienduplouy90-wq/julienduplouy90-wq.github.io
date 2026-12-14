import { useState } from 'preact/hooks'
import { nouvelId } from '../domain/dates'
import { contraindre, culturesDe, magnetiser, ramenerCultures } from '../domain/plan'
import type { Element, TypeElement } from '../domain/types'
import { etat, sauverCulture, sauverElement, supprimerElement } from './etat'
import { BarreOutils, TYPES } from './jardin/BarreOutils'
import { Plan } from './jardin/Plan'

export async function enregistrerElement(e: Element) {
  const j = etat.jardin.value
  if (!j) return
  const propre = contraindre(e, j)
  await sauverElement(propre)
  for (const c of ramenerCultures(propre, etat.cultures.value)) await sauverCulture(c)
}

export function Jardin() {
  const j = etat.jardin.value
  const [selection, setSelection] = useState<string | null>(null)
  if (!j) return null
  const el = j.elements.find((e) => e.id === selection) ?? null

  async function ajouter(type: TypeElement) {
    const modele = TYPES.find((t) => t.type === type)!
    const n = j!.elements.filter((e) => e.type === type).length + 1
    const e: Element = {
      id: nouvelId(), type, nom: `${modele.nom} ${n}`,
      x: magnetiser((j!.largeurCm - modele.l) / 2), y: magnetiser((j!.hauteurCm - modele.h) / 2), l: modele.l, h: modele.h,
    }
    await enregistrerElement(e)
    setSelection(e.id)
  }

  const surface = Math.round((j.largeurCm * j.hauteurCm) / 10_000)
  return (
    <main class="ecran">
      <p class="meta">Saison {new Date().getFullYear()} · {surface} m²</p>
      <h1 class="titre">Mon jardin</h1>
      <BarreOutils onAjouter={ajouter} />
      <Plan jardin={j} selection={selection} onSelection={setSelection} onElement={enregistrerElement} />
      {el ? <PanneauElement e={el} onFermer={() => setSelection(null)} /> : (
        j.elements.length === 0 && <p class="vide">Ajoute une planche, un bac ou une serre avec les boutons ci-dessus, puis fais-les glisser à leur place.</p>
      )}
    </main>
  )
}

function PanneauElement({ e, onFermer }: { e: Element; onFermer: () => void }) {
  const nb = culturesDe(e.id, etat.cultures.value).length
  const dim = (v: number) => String(v / 100).replace('.', ',')
  const lireM = (s: string) => {
    const v = Number(s.replace(',', '.'))
    return Number.isFinite(v) && v > 0 ? Math.round(v * 100) : null
  }
  async function supprimer() {
    const q = nb > 0 ? `Supprimer ${e.nom} et ses ${nb} cultures ? Les récoltes déjà notées sont conservées.` : `Supprimer ${e.nom} ?`
    if (!confirm(q)) return
    await supprimerElement(e.id)
    onFermer()
  }
  return (
    <section class="carte formulaire" aria-label={`Réglages de ${e.nom}`}>
      <label>Nom<input value={e.nom} onChange={(ev) => enregistrerElement({ ...e, nom: ev.currentTarget.value.trim() || e.nom })} /></label>
      <div class="deux">
        <label>Largeur (m)<input inputMode="decimal" value={dim(e.l)} onChange={(ev) => { const v = lireM(ev.currentTarget.value); if (v) void enregistrerElement({ ...e, l: v }) }} /></label>
        <label>Longueur (m)<input inputMode="decimal" value={dim(e.h)} onChange={(ev) => { const v = lireM(ev.currentTarget.value); if (v) void enregistrerElement({ ...e, h: v }) }} /></label>
      </div>
      <p class="aide">Glisse l'élément pour le déplacer, ou le rond orange pour changer sa taille.</p>
      <button class="bouton plein danger" onClick={supprimer}>Supprimer</button>
    </section>
  )
}
