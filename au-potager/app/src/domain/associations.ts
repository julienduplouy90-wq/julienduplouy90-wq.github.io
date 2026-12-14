import { finEffective } from './calendrier'
import { ASSOCIATIONS } from './donnees'
import type { Culture, Jardin, LegumeId } from './types'

function effet(a: LegumeId, b: LegumeId) {
  return ASSOCIATIONS.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a))?.effet
}

function seChevauchent(a: Culture, b: Culture): boolean {
  return a.debut <= finEffective(b) && b.debut <= finEffective(a)
}

/** Paires de cultures mal associées, en place en même temps sur le même élément. */
export function conflits(cultures: Culture[], jardin: Jardin): { a: Culture; b: Culture }[] {
  const elements = new Set(jardin.elements.map((e) => e.id))
  const res: { a: Culture; b: Culture }[] = []
  for (let i = 0; i < cultures.length; i++) {
    for (let j = i + 1; j < cultures.length; j++) {
      const a = cultures[i]
      const b = cultures[j]
      if (a.elementId !== b.elementId || !elements.has(a.elementId)) continue
      if (effet(a.legumeId, b.legumeId) === 'mauvaise' && seChevauchent(a, b)) res.push({ a, b })
    }
  }
  return res
}

export function bonnesAssociations(id: LegumeId): LegumeId[] {
  return ASSOCIATIONS.filter((x) => x.effet === 'bonne' && (x.a === id || x.b === id)).map((x) => (x.a === id ? x.b : x.a))
}
