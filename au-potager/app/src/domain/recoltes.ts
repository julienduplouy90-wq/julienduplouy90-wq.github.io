import { legume } from './donnees'
import type { LegumeId, Profil, Recolte } from './types'

/** Poids saisi → kilos ; null si invalide. */
export function lirePoids(saisie: string): number | null {
  const m = saisie.trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*(kg|g)?$/)
  if (!m) return null
  const v = Number(m[1].replace(',', '.')) / (m[2] === 'g' ? 1000 : 1)
  return v > 0 ? v : null
}

export function prixKg(id: LegumeId, profil: Profil): number {
  return profil.prixPerso[id] ?? legume(id).prixKg
}

const arrondi = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d

export function totauxSaison(recoltes: Recolte[], profil: Profil, annee: number) {
  const parMois = Array<number>(12).fill(0)
  const parLegume = new Map<LegumeId, number>()
  let kg = 0
  let euros = 0
  for (const r of recoltes) {
    if (Number(r.date.slice(0, 4)) !== annee) continue
    kg += r.kg
    euros += r.kg * prixKg(r.legumeId, profil)
    parMois[Number(r.date.slice(5, 7)) - 1] += r.kg
    parLegume.set(r.legumeId, (parLegume.get(r.legumeId) ?? 0) + r.kg)
  }
  return {
    kg: arrondi(kg, 3),
    euros: arrondi(euros, 2),
    parMois: parMois.map((v) => arrondi(v, 3)),
    parLegume: [...parLegume].map(([legumeId, v]) => ({ legumeId, kg: arrondi(v, 3) })).sort((a, b) => b.kg - a.kg),
  }
}
