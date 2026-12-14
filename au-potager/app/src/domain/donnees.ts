import legumesJson from '../data/legumes.json'
import associationsJson from '../data/associations.json'
import geleesJson from '../data/gelees.json'
import type { Legume, LegumeId } from './types'

export const LEGUMES = legumesJson as Legume[]

export const ASSOCIATIONS = associationsJson as { a: LegumeId; b: LegumeId; effet: 'bonne' | 'mauvaise' }[]

export const GELEES = geleesJson as Record<string, { derniere: string; premiere: string }>

const parId = new Map(LEGUMES.map((l) => [l.id, l]))

export function legume(id: LegumeId): Legume {
  const l = parId.get(id)
  if (!l) throw new Error(`Légume inconnu : ${id}`)
  return l
}
