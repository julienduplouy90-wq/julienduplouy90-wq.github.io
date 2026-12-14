import type { TypeElement } from '../../domain/types'

export const TYPES: { type: TypeElement; nom: string; l: number; h: number }[] = [
  { type: 'planche', nom: 'Planche', l: 120, h: 300 },
  { type: 'bac', nom: 'Bac', l: 200, h: 100 },
  { type: 'serre', nom: 'Serre', l: 300, h: 200 },
  { type: 'allee', nom: 'Allée', l: 300, h: 60 },
  { type: 'composteur', nom: 'Composteur', l: 100, h: 100 },
  { type: 'recuperateur', nom: "Récupérateur d'eau", l: 60, h: 60 },
  { type: 'pelouse', nom: 'Pelouse', l: 300, h: 300 },
]

export function BarreOutils({ onAjouter }: { onAjouter: (t: TypeElement) => void }) {
  return (
    <div class="outils-int" role="toolbar" aria-label="Ajouter un élément">
      {TYPES.map((t) => (
        <button key={t.type} class="puce" onClick={() => onAjouter(t.type)}>+ {t.nom}</button>
      ))}
    </div>
  )
}
