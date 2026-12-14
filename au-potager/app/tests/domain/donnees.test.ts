import { describe, expect, it } from 'vitest'
import { ASSOCIATIONS, GELEES, LEGUMES, legume } from '../../src/domain/donnees'

const IDS = ['tomate', 'laitue', 'courgette', 'radis', 'carotte', 'haricot', 'petitpois', 'poivron', 'aubergine', 'concombre', 'potiron', 'poireau', 'oignon', 'ail', 'echalote', 'pommedeterre', 'betterave', 'epinard', 'blette', 'chou', 'brocoli', 'choufleur', 'fraisier', 'basilic', 'persil', 'fenouil', 'navet', 'mache', 'mais', 'melon']
const RANG = ['radis', 'carotte', 'haricot', 'petitpois', 'poireau', 'oignon', 'ail', 'echalote', 'betterave', 'epinard', 'mache', 'navet', 'persil', 'mais']

describe('légumes', () => {
  it('contient exactement les 30 identifiants prévus', () => {
    expect(LEGUMES.map((l) => l.id).sort()).toEqual([...IDS].sort())
  })
  it('a le bon mode de placement', () => {
    for (const l of LEGUMES) expect(l.mode).toBe(RANG.includes(l.id) ? 'rang' : 'unite')
  })
  it('a des valeurs cohérentes', () => {
    for (const l of LEGUMES) {
      const f = [l.semisAbri, l.semisTerre, l.semisAutomne, l.plantation]
      expect(f.some((x) => x !== null), l.id).toBe(true)
      for (const x of f) if (x) expect(x[0] <= x[1], l.id).toBe(true)
      expect(l.joursAvantRecolte[0] > 0 && l.joursAvantRecolte[0] <= l.joursAvantRecolte[1], l.id).toBe(true)
      expect(l.rendementKgParPlant > 0 && l.prixKg > 0 && l.espacementCm > 0 && l.consoKgParPersonneSemaine > 0, l.id).toBe(true)
      expect(l.nom.length > 0).toBe(true)
    }
  })
  it('connaît la sensibilité au gel et les semis d\'automne', () => {
    expect(legume('tomate').sensibleGel).toBe(true)
    expect(legume('ail').sensibleGel).toBe(false)
    expect(legume('mache').semisAutomne).not.toBeNull()
    expect(legume('ail').semisAutomne).not.toBeNull()
    expect(legume('haricot').nom).toBe('Haricot vert')
  })
  it('lève une erreur pour un légume inconnu', () => {
    expect(() => legume('licorne')).toThrow()
  })
})

describe('gelées', () => {
  it('couvre les 96 départements métropolitains', () => {
    const attendus = [...Array.from({ length: 95 }, (_, i) => String(i + 1).padStart(2, '0')).filter((d) => d !== '20'), '2A', '2B']
    expect(Object.keys(GELEES).sort()).toEqual(attendus.sort())
  })
  it('a des dates plausibles', () => {
    for (const [d, g] of Object.entries(GELEES)) {
      expect(g.derniere >= '02-01' && g.derniere <= '06-15', d).toBe(true)
      expect(g.premiere >= '09-01' && g.premiere <= '12-31', d).toBe(true)
    }
  })
})

describe('associations', () => {
  it("n'utilise que des légumes connus", () => {
    expect(ASSOCIATIONS.length).toBeGreaterThanOrEqual(25)
    for (const a of ASSOCIATIONS) {
      expect(IDS).toContain(a.a)
      expect(IDS).toContain(a.b)
    }
  })
  it('contient les paires de référence', () => {
    const effet = (x: string, y: string) => ASSOCIATIONS.find((a) => (a.a === x && a.b === y) || (a.a === y && a.b === x))?.effet
    expect(effet('tomate', 'basilic')).toBe('bonne')
    expect(effet('haricot', 'oignon')).toBe('mauvaise')
  })
  it('donne un écart entre rangs plus grand que l\'écart sur le rang pour les semis en ligne', () => {
    for (const l of LEGUMES.filter((x) => x.mode === 'rang')) expect((l.entreRangsCm ?? 0) > l.espacementCm, l.id).toBe(true)
  })
})
