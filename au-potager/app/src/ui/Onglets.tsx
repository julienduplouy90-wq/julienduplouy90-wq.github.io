import { aller, onglet, type Onglet } from './navigation'

const LISTE: { id: Onglet; nom: string; icone: string }[] = [
  { id: 'aujourdhui', nom: "Aujourd'hui", icone: 'M4 12h16M12 4v16' },
  { id: 'jardin', nom: 'Jardin', icone: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { id: 'recoltes', nom: 'Récoltes', icone: 'M5 20V10M12 20V4M19 20v-7' },
  { id: 'graines', nom: 'Graines', icone: 'M12 3c4 4 4 14 0 18c-4-4-4-14 0-18z' },
]

export function Onglets() {
  return (
    <nav class="onglets">
      {LISTE.map((o) => (
        <button key={o.id} class={onglet.value === o.id ? 'actif' : ''} aria-current={onglet.value === o.id ? 'page' : undefined} onClick={() => aller(o.id)}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={o.icone} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
          {o.nom}
        </button>
      ))}
    </nav>
  )
}
