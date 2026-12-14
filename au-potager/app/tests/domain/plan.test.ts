import { describe, expect, it } from 'vitest'
import { legume } from '../../src/domain/donnees'
import { ajusterCultures, contraindre, culturesDe, elementSous, magnetiser, nbPlantsRang, ramenerCultures, redimensionnerJardin, tropSerres } from '../../src/domain/plan'
import type { Element, Jardin } from '../../src/domain/types'
import { culture } from './aides'

const jardin: Jardin = { id: 'j', largeurCm: 500, hauteurCm: 300, elements: [] }
const planche = (p: Partial<Element> = {}): Element => ({ id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 0, l: 200, h: 100, ...p })

describe('géométrie du plan', () => {
  it('garde un élément dans le jardin', () => {
    expect(contraindre(planche({ x: 450, l: 120 }), jardin)).toMatchObject({ x: 380, l: 120 })
    expect(contraindre(planche({ x: -20, y: 250, h: 100 }), jardin)).toMatchObject({ x: 0, y: 200 })
    expect(contraindre(planche({ l: 10, h: 10 }), jardin)).toMatchObject({ l: 30, h: 30 })
    expect(contraindre(planche({ l: 800 }), jardin)).toMatchObject({ x: 0, l: 500 })
  })
  it('magnétise au pas de 10 cm', () => {
    expect(magnetiser(47)).toBe(50)
    expect(magnetiser(44)).toBe(40)
  })
  it('compte les plants d\'un rang', () => {
    expect(nbPlantsRang(legume('radis'), 100, 20)).toBe(80)
    expect(nbPlantsRang(legume('carotte'), 3, 3)).toBe(1)
  })
  it('ramène les cultures dans une planche réduite', () => {
    const e = planche({ l: 100 })
    const tomate = culture({ legumeId: 'tomate', id: 't', x: 150, y: 50 })
    const carottes = culture({ legumeId: 'carotte', id: 'c', mode: 'rang', x: 0, y: 0, l: 150, h: 20, nbPlants: 120 })
    const autre = culture({ legumeId: 'tomate', id: 'z', elementId: 'p2', x: 900 })
    const r = ramenerCultures(e, [tomate, carottes, autre])
    expect(r).toHaveLength(2)
    expect(r.find((c) => c.id === 't')!.x).toBeLessThanOrEqual(100)
    const c = r.find((c) => c.id === 'c')!
    expect(c.l).toBe(100)
    expect(c.nbPlants).toBe(nbPlantsRang(legume('carotte'), 100, 20))
  })
  it('trouve les cultures et l\'élément sous un point', () => {
    const j = { ...jardin, elements: [planche(), planche({ id: 'a', type: 'allee', x: 300 })] }
    expect(culturesDe('p1', [culture({ legumeId: 'tomate' })])).toHaveLength(1)
    expect(elementSous(j, 50, 50)?.id).toBe('p1')
    expect(elementSous(j, 350, 50)?.id).toBe('a')
    expect(elementSous(j, 250, 250)).toBeNull()
  })
  it('déplace les cultures avec leur planche', () => {
    const avant = planche()
    const apres = planche({ x: 200, y: 50 })
    const tomate = culture({ legumeId: 'tomate', id: 't', x: 30, y: 40 })
    const carottes = culture({ legumeId: 'carotte', id: 'c', mode: 'rang', x: 20, y: 60, l: 150, h: 20, nbPlants: 120 })
    const r = ajusterCultures(avant, apres, [tomate, carottes])
    expect(r.find((c) => c.id === 't')).toMatchObject({ x: 230, y: 90 })
    expect(r.find((c) => c.id === 'c')).toMatchObject({ x: 220, y: 110, l: 150, h: 20, nbPlants: 120 })
  })
  it('change la taille du jardin en gardant planches et cultures dedans', () => {
    const j = { ...jardin, elements: [planche({ x: 300, y: 0, l: 200 })] }
    const tomate = culture({ legumeId: 'tomate', id: 't', x: 450, y: 50 })
    const r = redimensionnerJardin(j, 300, 300, [tomate])
    expect(r.jardin).toMatchObject({ largeurCm: 300, hauteurCm: 300 })
    expect(r.jardin.elements[0]).toMatchObject({ x: 100, l: 200 })
    expect(r.cultures[0]).toMatchObject({ x: 250, y: 50 })
  })
  it('repère deux plants trop serrés et donne l\'écart conseillé', () => {
    const a = culture({ legumeId: 'tomate', id: 'a', x: 50, y: 50 })
    const b = culture({ legumeId: 'tomate', id: 'b', x: 80, y: 50 })
    const c = culture({ legumeId: 'tomate', id: 'c', x: 140, y: 50 })
    const autre = culture({ legumeId: 'tomate', id: 'd', elementId: 'p2', x: 80, y: 50 })
    expect(tropSerres([a, b, c, autre])).toEqual([{ a, b, distanceCm: 30, minimumCm: 50 }])
  })
})
