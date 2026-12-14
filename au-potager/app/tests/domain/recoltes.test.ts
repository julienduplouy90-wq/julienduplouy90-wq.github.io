import { describe, expect, it } from 'vitest'
import { lirePoids, prixKg, totauxSaison } from '../../src/domain/recoltes'
import type { Profil } from '../../src/domain/types'

const profil: Profil = { zone: null, foyer: 2, prixPerso: {}, tachesFaites: [] }

describe('saisie du poids', () => {
  it('accepte virgule, point, kg et grammes', () => {
    expect(lirePoids('1,5')).toBe(1.5)
    expect(lirePoids('1.5')).toBe(1.5)
    expect(lirePoids('1,5 kg')).toBe(1.5)
    expect(lirePoids('800 g')).toBe(0.8)
    expect(lirePoids('800g')).toBe(0.8)
  })
  it('refuse vide, zéro, négatif et texte', () => {
    for (const s of ['', '0', '-2', 'beaucoup', '1,5 tonnes']) expect(lirePoids(s), s).toBeNull()
  })
})

describe('totaux de la saison', () => {
  const recoltes = [
    { id: 'r1', legumeId: 'tomate', date: '2027-07-10', kg: 2 },
    { id: 'r2', legumeId: 'tomate', date: '2027-08-02', kg: 1 },
    { id: 'r3', legumeId: 'tomate', date: '2026-08-02', kg: 5 },
  ]
  it('additionne les kilos et la valeur de l\'année', () => {
    const t = totauxSaison(recoltes, profil, 2027)
    expect(t.kg).toBe(3)
    expect(t.euros).toBe(3 * prixKg('tomate', profil))
    expect(t.parMois[6]).toBe(2)
    expect(t.parMois[7]).toBe(1)
    expect(t.parLegume).toEqual([{ legumeId: 'tomate', kg: 3 }])
  })
  it('utilise le prix personnel', () => {
    expect(totauxSaison(recoltes, { ...profil, prixPerso: { tomate: 3 } }, 2027).euros).toBe(9)
  })
})
