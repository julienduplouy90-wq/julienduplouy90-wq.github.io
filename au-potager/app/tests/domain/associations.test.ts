import { describe, expect, it } from 'vitest'
import { bonnesAssociations, conflits } from '../../src/domain/associations'
import type { Jardin } from '../../src/domain/types'
import { culture } from './aides'

const jardin: Jardin = { id: 'j', largeurCm: 500, hauteurCm: 500, elements: [
  { id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 0, l: 100, h: 100 },
  { id: 'p2', type: 'planche', nom: 'Planche 2', x: 200, y: 0, l: 100, h: 100 },
] }

describe('associations', () => {
  it('signale haricot et oignon sur la même planche', () => {
    const h = culture({ legumeId: 'haricot', id: 'h' })
    const o = culture({ legumeId: 'oignon', id: 'o' })
    expect(conflits([h, o], jardin)).toHaveLength(1)
  })
  it('ignore deux planches différentes', () => {
    const h = culture({ legumeId: 'haricot', id: 'h' })
    const o = culture({ legumeId: 'oignon', id: 'o', elementId: 'p2' })
    expect(conflits([h, o], jardin)).toHaveLength(0)
  })
  it('ignore une culture terminée avant le début de l\'autre', () => {
    const h = culture({ legumeId: 'haricot', id: 'h', debut: '2027-05-01', fin: '2027-07-01' })
    const o = culture({ legumeId: 'oignon', id: 'o', debut: '2027-08-01' })
    expect(conflits([h, o], jardin)).toHaveLength(0)
  })
  it("ignore une culture de l'an dernier jamais terminée", () => {
    const h = culture({ legumeId: 'haricot', id: 'h', debut: '2026-05-15', fin: null })
    const o = culture({ legumeId: 'oignon', id: 'o', debut: '2027-03-15' })
    expect(conflits([h, o], jardin)).toHaveLength(0)
  })
  it('liste les bonnes associations', () => {
    expect(bonnesAssociations('tomate')).toEqual(expect.arrayContaining(['basilic', 'carotte', 'persil']))
    expect(bonnesAssociations('tomate')).not.toContain('pommedeterre')
  })
})
