export const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

interface Props {
  mois: number
  onMois: (m: number) => void
  /** Année visée par chaque mois ; affichée quand ce n'est pas l'année en cours. */
  annee?: (m: number) => number
  anneeCourante?: number
}

export function SelecteurMois({ mois, onMois, annee, anneeCourante }: Props) {
  const libelle = (m: string, i: number) => {
    const a = annee?.(i)
    return a !== undefined && a !== anneeCourante ? `${m} ${a}` : m
  }
  return (
    <div class="outils mois" role="group" aria-label="Mois affiché">
      {MOIS.map((m, i) => (
        <button key={m} class={`puce${i === mois ? ' on' : ''}`} aria-pressed={i === mois} onClick={() => onMois(i)} ref={(b) => { if (b && i === mois) b.scrollIntoView?.({ inline: 'center', block: 'nearest' }) }}>{libelle(m, i)}</button>
      ))}
    </div>
  )
}
