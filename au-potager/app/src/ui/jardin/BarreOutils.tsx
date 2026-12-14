import type { TypeElement } from '../../domain/types'

/** Catalogue des structures : nom par défaut, libellé, taille de départ (cm). */
export const TYPES: { type: TypeElement; nom: string; libelle: string; detail: string; l: number; h: number }[] = [
  { type: 'bac', nom: 'Bac', libelle: 'Bac en palettes', detail: '1,2 × 0,8 m, 40 cm de haut', l: 120, h: 80 },
  { type: 'planche', nom: 'Planche', libelle: 'Planche de culture', detail: '1,2 × 3 m, en pleine terre', l: 120, h: 300 },
  { type: 'serre', nom: 'Serre', libelle: 'Serre ou tunnel', detail: '3 × 2 m', l: 300, h: 200 },
  { type: 'allee', nom: 'Allée', libelle: 'Allée', detail: '3 m × 60 cm', l: 300, h: 60 },
  { type: 'composteur', nom: 'Composteur', libelle: 'Composteur', detail: '1 × 1 m', l: 100, h: 100 },
  { type: 'recuperateur', nom: "Récupérateur d'eau", libelle: "Récupérateur d'eau", detail: '60 cm de diamètre', l: 60, h: 60 },
  { type: 'pelouse', nom: 'Pelouse', libelle: 'Pelouse', detail: '3 × 3 m', l: 300, h: 300 },
]

export function AjoutStructure({ onAjouter, onFermer }: { onAjouter: (t: TypeElement) => void; onFermer: () => void }) {
  return (
    <div class="modale" onClick={onFermer}>
      <div role="dialog" aria-label="Ajouter une structure" onClick={(e) => e.stopPropagation()}>
        <h2 class="titre">Ajouter une structure</h2>
        <p class="aide">Elle apparaît au centre du plan : fais-la glisser à sa place, puis ajuste sa taille.</p>
        <div class="catalogue">
          {TYPES.map((t) => (
            <button key={t.type} class="choix" onClick={() => onAjouter(t.type)}>
              <span class="choix-titre">{t.libelle}</span>
              <span class="choix-desc">{t.detail}</span>
            </button>
          ))}
        </div>
        <button class="bouton plein discret" onClick={onFermer}>Fermer</button>
      </div>
    </div>
  )
}
