import { describe, expect, it } from 'vitest'
import { decouper, materiauxBac, PALETTE, travees } from '../../src/domain/palette'

describe('bac en palettes', () => {
  it('répartit un côté en travées de 100 cm au plus et en pièces de 120 cm au plus', () => {
    expect(travees(120)).toEqual({ poteaux: 1, pieces: [120] })
    expect(travees(200)).toEqual({ poteaux: 1, pieces: [100, 100] })
    expect(travees(240)).toEqual({ poteaux: 2, pieces: [80, 80, 80] })
    expect(travees(75.6)).toEqual({ poteaux: 0, pieces: [75.6] })
  })
  it('range les pièces dans des planches de 120 cm en comptant le trait de scie', () => {
    const r = decouper([60, 59.7, 75.6, 120])
    expect(r).toHaveLength(3)
    expect(r[0]).toEqual({ pieces: [120], chute: 0 })
    expect(r[1]).toEqual({ pieces: [75.6], chute: 44.1 })
    expect(r[2]).toEqual({ pieces: [60, 59.7], chute: 0 })
  })
  it('calcule un bac de 120 × 80 cm, 40 cm de haut', () => {
    const m = materiauxBac({ l: 120, h: 80, hauteurCm: 40 })
    expect(m.rangs).toBe(4)
    expect(m.planches).toBe(16)
    expect(m.palettes).toBe(2)
    expect(m.poteaux).toEqual({ nombre: 6, longueurCm: 40 })
    expect(m.vis).toBe(80)
    expect(m.terreauLitres).toBe(306)
    expect(m.sacs40L).toBe(8)
    expect(m.bacheM2).toBe(1.7)
    expect(m.pieces).toEqual([{ longueurCm: 120, nombre: 8 }, { longueurCm: 75.6, nombre: 8 }])
    expect(m.alertes).toEqual([])
  })
  it('signale les dimensions hors des bornes utiles', () => {
    expect(materiauxBac({ l: 120, h: 80, hauteurCm: 90 }).alertes).toContain('Au-delà de 80 cm de haut, la terre pousse fort sur les planches : ajoute une traverse à mi-hauteur.')
    expect(materiauxBac({ l: 300, h: 150, hauteurCm: 40 }).alertes).toContain('Plus de 120 cm de large, le centre est difficile à atteindre : prévois un accès des deux côtés.')
    expect(PALETTE.planchesParPalette).toBe(8)
  })
})
