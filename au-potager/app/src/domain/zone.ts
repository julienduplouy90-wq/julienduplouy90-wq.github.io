import { GELEES } from './donnees'
import type { Zone } from './types'

const ERREUR_FORMAT = 'Code postal invalide (5 chiffres).'
const ERREUR_DOM = "Au potager couvre pour l'instant la France métropolitaine."

export function normaliserCodePostal(saisie: string): string | null {
  const cp = saisie.replace(/\s+/g, '')
  return /^\d{5}$/.test(cp) ? cp : null
}

export function departement(cp: string): string {
  if (cp.startsWith('20')) return Number(cp) < 20200 ? '2A' : '2B'
  return cp.slice(0, 2)
}

export function zoneDepuisCodePostal(saisie: string): { ok: true; zone: Zone } | { ok: false; erreur: string } {
  const cp = normaliserCodePostal(saisie)
  if (!cp) return { ok: false, erreur: ERREUR_FORMAT }
  if (cp.startsWith('97') || cp.startsWith('98')) return { ok: false, erreur: ERREUR_DOM }
  const dep = departement(cp)
  const g = GELEES[dep]
  if (!g) return { ok: false, erreur: ERREUR_FORMAT }
  return { ok: true, zone: { codePostal: cp, departement: dep, derniereGelee: g.derniere, premiereGelee: g.premiere } }
}
