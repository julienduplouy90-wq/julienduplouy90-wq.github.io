import { useState } from 'preact/hooks'
import { aujourdhui, nouvelId } from '../domain/dates'
import { legume } from '../domain/donnees'
import { etatGraine } from '../domain/graines'
import type { Graine } from '../domain/types'
import { ChampLegume } from './ChampLegume'
import { etat, sauverGraine, supprimerGraine } from './etat'

const ETAT = { ok: '', bientot: 'Bientôt périmée', perimee: 'Périmée' }

export function Graines() {
  const [edition, setEdition] = useState<Graine | null>(null)
  const today = aujourdhui()
  const parLegume = new Map<string, Graine[]>()
  for (const g of [...etat.graines.value].sort((a, b) => legume(a.legumeId).nom.localeCompare(legume(b.legumeId).nom, 'fr'))) {
    parLegume.set(g.legumeId, [...(parLegume.get(g.legumeId) ?? []), g])
  }
  const nouvelle = (): Graine => ({ id: nouvelId(), legumeId: 'tomate', variete: '', quantite: '', peremption: null, provenance: '' })
  return (
    <main class="ecran">
      <p class="meta">{etat.graines.value.length} sachet{etat.graines.value.length > 1 ? 's' : ''}</p>
      <h1 class="titre">Graines</h1>
      <button class="bouton plein vert" onClick={() => setEdition(nouvelle())}>+ Ajouter des graines</button>
      {parLegume.size === 0 && <p class="vide">Note tes sachets : l'app te rappellera de les semer au bon moment et avant qu'ils ne périment.</p>}
      {[...parLegume].map(([id, liste]) => (
        <section class="carte" key={id}>
          <p class="petit">{legume(id).nom}</p>
          {liste.map((g) => {
            const e = etatGraine(g, today)
            return (
              <button class="ligne graine" key={g.id} onClick={() => setEdition(g)}>
                <span>{g.variete || 'Variété non précisée'}{g.quantite && <small class="aide"> · {g.quantite}</small>}</span>
                {e !== 'ok' && <span class={`etat ${e}`}>{ETAT[e]}</span>}
              </button>
            )
          })}
        </section>
      ))}
      {edition && <EditionGraine g={edition} onFermer={() => setEdition(null)} />}
    </main>
  )
}

function EditionGraine({ g, onFermer }: { g: Graine; onFermer: () => void }) {
  const [v, setV] = useState(g)
  const existe = etat.graines.value.some((x) => x.id === g.id)
  const champ = (k: 'variete' | 'quantite' | 'provenance') => (e: { currentTarget: HTMLInputElement }) => setV({ ...v, [k]: e.currentTarget.value })
  return (
    <div class="modale" onClick={onFermer}>
      <div class="formulaire" role="dialog" aria-label="Graines" onClick={(e) => e.stopPropagation()}>
        <h2 class="titre">{existe ? 'Modifier' : 'Ajouter des graines'}</h2>
        <ChampLegume valeur={v.legumeId} onChange={(id) => setV({ ...v, legumeId: id })} />
        <label>Variété<input value={v.variete} onInput={champ('variete')} placeholder="Cœur de bœuf" /></label>
        <label>Quantité<input value={v.quantite} onInput={champ('quantite')} placeholder="1 sachet, une poignée…" /></label>
        <label>À semer avant le (facultatif)<input type="date" value={v.peremption ?? ''} onChange={(e) => setV({ ...v, peremption: e.currentTarget.value || null })} /></label>
        <label>Provenance<input value={v.provenance} onInput={champ('provenance')} placeholder="Grainetier, échange, mes semences…" /></label>
        <button class="bouton plein vert" onClick={async () => { await sauverGraine({ ...v, variete: v.variete.trim(), quantite: v.quantite.trim(), provenance: v.provenance.trim() }); onFermer() }}>Enregistrer</button>
        {existe && <button class="bouton plein danger" onClick={async () => { if (confirm('Supprimer ces graines ?')) { await supprimerGraine(g.id); onFermer() } }}>Supprimer</button>}
        <button class="bouton plein discret" onClick={onFermer}>Annuler</button>
      </div>
    </div>
  )
}
