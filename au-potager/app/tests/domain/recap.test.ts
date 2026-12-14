import { describe, expect, it } from 'vitest'
import { plantation, texteRecapitulatif, totauxMateriaux } from '../../src/domain/recap'
import type { Jardin } from '../../src/domain/types'
import { culture } from './aides'

const jardin: Jardin = { id: 'j', largeurCm: 600, hauteurCm: 400, elements: [
  { id: 'b1', type: 'bac', nom: 'Bac 1', x: 0, y: 0, l: 120, h: 80, hauteurCm: 40 },
  { id: 'b2', type: 'bac', nom: 'Bac 2', x: 200, y: 0, l: 120, h: 80 },
  { id: 'p1', type: 'planche', nom: 'Planche 1', x: 0, y: 200, l: 120, h: 100 },
] }

describe('récapitulatif', () => {
  it('additionne les matériaux de tous les bacs (hauteur 40 cm par défaut)', () => {
    const t = totauxMateriaux(jardin)
    expect(t.bacs).toHaveLength(2)
    expect(t).toMatchObject({ planches: 32, palettes: 4, poteaux: 12, vis: 160, terreauLitres: 612, sacs40L: 16 })
    expect(t.pieces).toEqual([{ longueurCm: 120, nombre: 16 }, { longueurCm: 75.6, nombre: 16 }])
  })
  it('liste la plantation par élément avec le nombre de plants', () => {
    const cs = [
      culture({ legumeId: 'tomate', id: 'a', elementId: 'b1', debut: '2027-05-01' }),
      culture({ legumeId: 'tomate', id: 'b', elementId: 'b1', debut: '2027-05-01' }),
      culture({ legumeId: 'carotte', id: 'c', elementId: 'p1', mode: 'rang', nbPlants: 120, debut: '2027-04-10', origine: 'semis' }),
      culture({ legumeId: 'radis', id: 'd', elementId: 'p1', debut: '2026-04-01', fin: '2026-05-10' }),
    ]
    const p = plantation(jardin, cs, '2027-04-01')
    expect(p.map((x) => x.element.nom)).toEqual(['Bac 1', 'Planche 1'])
    expect(p[0].lignes).toEqual([{ legumeId: 'tomate', nom: 'Tomate', plants: 2, debut: '2027-05-01', origine: 'plantation', recolte: { debut: '2027-06-30', fin: '2027-07-30' } }])
    expect(p[1].lignes.map((l) => l.nom)).toEqual(['Carotte'])
  })
  it('écrit un récapitulatif texte à partager', () => {
    const t = texteRecapitulatif(jardin, [culture({ legumeId: 'tomate', id: 'a', elementId: 'b1', debut: '2027-05-01' })], '2027-04-01')
    expect(t).toContain('Mon jardin : 6 × 4 m')
    expect(t).toContain('Bac 1 (1,2 × 0,8 m, 40 cm de haut) : Tomate × 1')
    expect(t).toContain('4 palettes (32 planches)')
    expect(t).toContain('612 L de terreau')
  })
})
