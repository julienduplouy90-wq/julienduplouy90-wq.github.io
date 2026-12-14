import { signal } from '@preact/signals'

export type Onglet = 'aujourdhui' | 'jardin' | 'recoltes' | 'graines' | 'profil' | 'mentions' | 'recap'
const ONGLETS: Onglet[] = ['aujourdhui', 'jardin', 'recoltes', 'graines', 'profil', 'mentions', 'recap']

function lire(): Onglet {
  const h = location.hash.slice(1) as Onglet
  return ONGLETS.includes(h) ? h : 'aujourdhui'
}

export const onglet = signal<Onglet>(lire())

if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { onglet.value = lire() })

export function aller(o: Onglet): void {
  location.hash = o
  onglet.value = o
}
