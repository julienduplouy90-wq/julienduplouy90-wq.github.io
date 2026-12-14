import { ajouterJours, ajouterSemaines, dateDansAnnee, joursEntre } from './dates'
import { legume } from './donnees'
import type { Culture, Legume, Zone } from './types'

export type TypeFenetre = 'semisAbri' | 'semisTerre' | 'semisAutomne' | 'plantation'

export interface Fenetre {
  type: TypeFenetre
  debut: string
  fin: string
}

const TYPES: TypeFenetre[] = ['semisAbri', 'semisTerre', 'semisAutomne', 'plantation']

/** Fenêtres de la saison `annee` ; elles peuvent déborder sur l'année précédente ou suivante. */
export function fenetres(l: Legume, zone: Zone, annee: number): Fenetre[] {
  const res: Fenetre[] = []
  for (const type of TYPES) {
    const f = l[type]
    if (!f) continue
    const ref = dateDansAnnee(type === 'semisAutomne' ? zone.premiereGelee : zone.derniereGelee, annee)
    res.push({ type, debut: ajouterSemaines(ref, f[0]), fin: ajouterSemaines(ref, f[1]) })
  }
  return res
}

/** Fenêtres des saisons précédente, courante et suivante autour d'une date. */
export function fenetresAutour(l: Legume, zone: Zone, iso: string): Fenetre[] {
  const annee = Number(iso.slice(0, 4))
  return [annee - 1, annee, annee + 1].flatMap((a) => fenetres(l, zone, a))
}

export function periodeRecolte(c: Culture): { debut: string; fin: string } {
  const [min, max] = legume(c.legumeId).joursAvantRecolte
  return { debut: ajouterJours(c.debut, min), fin: ajouterJours(c.debut, max) }
}

export function stade(c: Culture, iso: string): 'jeune' | 'adulte' {
  const age = joursEntre(c.debut, iso)
  return age < 0.4 * legume(c.legumeId).joursAvantRecolte[0] ? 'jeune' : 'adulte'
}

/** Marge après la fin de récolte prévue pour une culture que le jardinier n'a pas terminée. */
export const MARGE_FIN_JOURS = 60

/** Fin réelle, ou fin implicite deux mois après la récolte prévue (jamais pour une vivace). */
export function finEffective(c: Culture): string {
  if (c.fin) return c.fin
  return legume(c.legumeId).vivace ? '9999-12-31' : ajouterJours(periodeRecolte(c).fin, MARGE_FIN_JOURS)
}

export function cultureActive(c: Culture, iso: string): boolean {
  return c.debut <= iso && iso <= finEffective(c)
}
