import { describe, expect, it } from 'vitest'
import { contraindre } from '../../src/domain/plan'
import { MODELES, creerJardin } from '../../src/domain/presets'

const cultivables = new Set(['planche', 'bac', 'serre'])
const chevauche = (a: { x: number; y: number; l: number; h: number }, b: typeof a) => a.x < b.x + b.l && b.x < a.x + a.l && a.y < b.y + b.h && b.y < a.y + a.h

describe('modèles de jardin', () => {
  it('propose des modèles dont les éléments tiennent dans le jardin sans se chevaucher', () => {
    expect(MODELES.map((m) => m.id)).toEqual(['palettes', 'planches', 'petit', 'vierge'])
    for (const m of MODELES) {
      const j = creerJardin(m.id)
      for (const e of j.elements) expect(contraindre(e, j)).toEqual(e)
      const c = j.elements.filter((e) => cultivables.has(e.type))
      for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) expect(chevauche(c[i], c[k])).toBe(false)
      expect(new Set(j.elements.map((e) => e.id)).size).toBe(j.elements.length)
    }
  })
  it('crée quatre bacs de 120 × 80 × 40 cm pour le modèle palettes', () => {
    const bacs = creerJardin('palettes').elements.filter((e) => e.type === 'bac')
    expect(bacs).toHaveLength(4)
    expect(bacs.every((b) => b.l === 120 && b.h === 80 && b.hauteurCm === 40)).toBe(true)
  })
  it('garde un plan vierge aux dimensions demandées', () => {
    expect(creerJardin('vierge', 800, 650)).toMatchObject({ largeurCm: 800, hauteurCm: 650, elements: [] })
  })
})
