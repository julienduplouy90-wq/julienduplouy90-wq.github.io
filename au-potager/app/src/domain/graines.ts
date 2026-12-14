import { ajouterJours } from './dates'
import type { Graine } from './types'

export function etatGraine(g: Graine, aujourdhui: string): 'ok' | 'bientot' | 'perimee' {
  if (!g.peremption) return 'ok'
  if (aujourdhui > g.peremption) return 'perimee'
  return ajouterJours(aujourdhui, 60) >= g.peremption ? 'bientot' : 'ok'
}
