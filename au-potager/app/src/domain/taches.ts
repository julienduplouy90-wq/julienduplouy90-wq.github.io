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

  // Les plants d'un même légume, sur le même élément et le même jour, donnent une seule tâche.
  const groupes = new Map<string, { type: 'debut' | 'recolte'; date: string; cultures: Culture[] }>()
  const grouper = (c: Culture, type: 'debut' | 'recolte', date: string) => {
    const cle = `${c.legumeId}:${c.elementId}:${type}:${date}`
    const g = groupes.get(cle) ?? { type, date, cultures: [] }
    g.cultures.push(c)
    groupes.set(cle, g)
  }
  for (const c of e.cultures) {
    if (dansSemaine(c.debut)) grouper(c, 'debut', c.debut)
    const r = periodeRecolte(c).debut
    if (dansSemaine(r) && (c.fin === null || r <= c.fin)) grouper(c, 'recolte', r)
  }
  for (const [cle, g] of groupes) {
    const c = g.cultures[0]
    const nom = legume(c.legumeId).nom
    const verbe = g.type === 'recolte' ? 'Commencer à récolter' : c.origine === 'semis' ? 'Semer' : 'Planter'
    const plants = g.cultures.reduce((n, x) => n + x.nbPlants, 0)
    const seul = g.cultures.length === 1
    ajouter({
      id: seul ? `c:${c.id}:${g.type}` : `cg:${cle}`,
      titre: seul ? `${verbe} ${nom}` : `${verbe} ${nom} (${plants} plants)`,
      date: g.date, elementId: c.elementId, source: 'culture',
    })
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
