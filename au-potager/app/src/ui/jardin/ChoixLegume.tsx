import { useState } from 'preact/hooks'
import { LEGUMES } from '../../domain/donnees'
import type { LegumeId } from '../../domain/types'

const sansAccent = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function ChoixLegume({ onChoix, onFermer, titre = 'Quel légume ?' }: { onChoix: (id: LegumeId) => void; onFermer: () => void; titre?: string }) {
  const [q, setQ] = useState('')
  const liste = LEGUMES.filter((l) => sansAccent(l.nom).includes(sansAccent(q))).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
  return (
    <div class="modale" onClick={onFermer}>
      <div class="formulaire" role="dialog" aria-label={titre} onClick={(e) => e.stopPropagation()}>
        <h2 class="titre">{titre}</h2>
        <input class="champ" placeholder="Rechercher…" value={q} onInput={(e) => setQ(e.currentTarget.value)} autoFocus />
        <div class="grille-legumes">
          {liste.map((l) => <button key={l.id} class="puce" onClick={() => onChoix(l.id)}>{l.nom}</button>)}
        </div>
      </div>
    </div>
  )
}
