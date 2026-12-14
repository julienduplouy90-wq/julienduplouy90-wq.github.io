import { fenetresAutour, periodeRecolte } from './calendrier'
import { ajouterJours, entre } from './dates'
import { legume } from './donnees'
import type { Culture, Graine, TacheManuelle, Zone } from './types'

export interface Tache {
  id: string
  titre: string
  date: string
  elementId: string | null
  source: 'culture' | 'graine' | 'manuelle'
  faite: boolean
}

export interface EntreeTaches {
  zone: Zone
  cultures: Culture[]
  graines: Graine[]
  manuelles: TacheManuelle[]
  faites: string[]
}

const SEMIS = new Set(['semisAbri', 'semisTerre', 'semisAutomne'])

export function tachesSemaine(e: EntreeTaches, aujourdhui: string): Tache[] {
  const fin = ajouterJours(aujourdhui, 6)
  const dansSemaine = (d: string) => entre(d, aujourdhui, fin)
  const faites = new Set(e.faites)
  const res: Tache[] = []
  const ajouter = (t: Omit<Tache, 'faite'>) => res.push({ ...t, faite: faites.has(t.id) })

  for (const c of e.cultures) {
    const nom = legume(c.legumeId).nom
    if (dansSemaine(c.debut)) {
      ajouter({ id: `c:${c.id}:debut`, titre: `${c.origine === 'semis' ? 'Semer' : 'Planter'} ${nom}`, date: c.debut, elementId: c.elementId, source: 'culture' })
    }
    const r = periodeRecolte(c).debut
    if (dansSemaine(r) && (c.fin === null || r <= c.fin)) {
      ajouter({ id: `c:${c.id}:recolte`, titre: `Commencer à récolter ${nom}`, date: r, elementId: c.elementId, source: 'culture' })
    }
  }

  for (const g of e.graines) {
    const l = legume(g.legumeId)
    for (const f of fenetresAutour(l, e.zone, aujourdhui)) {
      if (!SEMIS.has(f.type) || !dansSemaine(f.debut)) continue
      ajouter({ id: `g:${g.id}:${f.type}:${f.debut.slice(0, 4)}`, titre: `Tu as des graines de ${l.nom} : c'est le moment de semer`, date: f.debut, elementId: null, source: 'graine' })
    }
  }

  for (const m of e.manuelles) {
    if (dansSemaine(m.date)) res.push({ id: m.id, titre: m.titre, date: m.date, elementId: m.elementId, source: 'manuelle', faite: m.faite })
  }

  return res.sort((a, b) => a.date.localeCompare(b.date))
}
