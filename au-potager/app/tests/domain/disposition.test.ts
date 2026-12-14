import { describe, expect, it } from 'vitest'
import { premierEmplacementLibre, pivoter, pivoterCultures, remplir } from '../../src/domain/disposition'
import { legume } from '../../src/domain/donnees'
import { TAILLES_STANDARD } from '../../src/domain/presets'
import type { Element, Jardin } from '../../src/domain/types'
import { culture } from './aides'

const bac: Element = { id: 'b1', type: 'bac', nom: 'Bac 1', x: 0, y: 0, l: 120, h: 80, hauteurCm: 40 }

describe('disposition standard des plants', () => {
  it('remplit un bac en grille à l\'écartement conseillé', () => {
    expect(remplir(bac, legume('tomate'), []).map((p) => [p.x, p.y])).toEqual([[35, 40], [85, 40]])
    const laitues = remplir(bac, legume('laitue'), [])
    expect(laitues).toHaveLength(8)
    expect(laitues[0]).toEqual({ mode: 'unite', x: 15, y: 25, nbPlants: 1 })
  })
  it('sème en rangs parallèles au grand côté, à l\'écart entre rangs', () => {
    const r = remplir(bac, legume('carotte'), [])
    expect(r).toEqual([12.5, 37.5, 62.5].map((y) => ({ mode: 'rang', x: 5, y, l: 110, h: 5, nbPlants: 22 })))
    const vertical = remplir({ ...bac, l: 80, h: 120 }, legume('carotte'), [])
    expect(vertical[0]).toMatchObject({ x: 12.5, y: 5, l: 5, h: 110, nbPlants: 22 })
  })
  it('ne remplit que la place libre', () => {
    const tomate = culture({ legumeId: 'tomate', elementId: 'b1', x: 35, y: 40 })
    expect(remplir(bac, legume('laitue'), [tomate]).map((p) => [p.x, p.y])).toEqual([[75, 25], [105, 25], [75, 55], [105, 55]])
    const rang = culture({ legumeId: 'carotte', elementId: 'b1', mode: 'rang', x: 5, y: 12.5, l: 110, h: 5 })
    expect(remplir(bac, legume('carotte'), [rang]).map((p) => p.y)).toEqual([37.5, 62.5])
  })
  it('donne un écart entre rangs à chaque légume semé en ligne', () => {
    expect(legume('carotte').entreRangsCm).toBe(25)
  })
})

describe('placement des structures', () => {
  const jardin: Jardin = { id: 'j', largeurCm: 400, hauteurCm: 200, elements: [] }
  it('pose une structure à la première place libre, avec un passe-pied', () => {
    expect(premierEmplacementLibre(jardin, 120, 80)).toEqual({ x: 20, y: 20 })
    const j = { ...jardin, elements: [{ ...bac, x: 20, y: 20 }] }
    expect(premierEmplacementLibre(j, 120, 80)).toEqual({ x: 180, y: 20 })
    expect(premierEmplacementLibre(j, 500, 80)).toBeNull()
  })
  it('pivote un élément autour de son centre', () => {
    expect(pivoter(bac)).toMatchObject({ x: 20, y: -20, l: 80, h: 120 })
  })
  it('fait tourner les cultures avec leur bac', () => {
    // bac 120 × 80 en (0,0), centre (60,40) ; après un quart de tour : 80 × 120 en (20,-20).
    const plant = culture({ id: 'p', legumeId: 'tomate', elementId: 'b1', x: 30, y: 20 })
    const rang = culture({ id: 'r', elementId: 'b1', mode: 'rang', legumeId: 'carotte', x: 5, y: 10, l: 110, h: 5 })
    const [p, r] = pivoterCultures(bac, [plant, rang])
    expect(p).toMatchObject({ x: 80, y: 10 })
    expect(r).toMatchObject({ x: 85, y: -15, l: 5, h: 110 })
  })
  it('propose des tailles standard, dont la rehausse de palette', () => {
    expect(TAILLES_STANDARD.bac[0]).toEqual({ libelle: 'Rehausse de palette', l: 120, h: 80, hauteurCm: 40 })
    expect(TAILLES_STANDARD.planche.length).toBeGreaterThan(1)
  })
})
