export const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']

export function SelecteurMois({ mois, onMois }: { mois: number; onMois: (m: number) => void }) {
  return (
    <div class="outils mois" role="group" aria-label="Mois affiché">
      {MOIS.map((m, i) => (
        <button key={m} class={`puce${i === mois ? ' on' : ''}`} aria-pressed={i === mois} onClick={() => onMois(i)} ref={(b) => { if (b && i === mois) b.scrollIntoView?.({ inline: 'center', block: 'nearest' }) }}>{m}</button>
      ))}
    </div>
  )
}
