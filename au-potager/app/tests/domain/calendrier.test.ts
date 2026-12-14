import { describe, expect, it } from 'vitest'
import { cultureActive, fenetres, periodeRecolte, stade } from '../../src/domain/calendrier'
import { legume } from '../../src/domain/donnees'
import { ZONE, culture } from './aides'

describe('calendrier', () => {
  it('cale la plantation des tomates sur la dernière gelée', () => {
    expect(fenetres(legume('tomate'), ZONE, 2027).find((f) => f.type === 'plantation')).toEqual({ type: 'plantation', debut: '2027-04-15', fin: '2027-05-13' })
  })
  it("cale les semis d'automne sur la première gelée", () => {
    expect(fenetres(legume('mache'), ZONE, 2027)).toEqual([{ type: 'semisAutomne', debut: '2027-08-23', fin: '2027-10-04' }])
  })
  it("fait passer la récolte de l'ail planté en novembre à l'année suivante", () => {
    const r = periodeRecolte(culture({ legumeId: 'ail', mode: 'rang', debut: '2027-11-05', origine: 'semis' }))
    expect(r).toEqual({ debut: '2028-06-02', fin: '2028-07-12' })
  })
  it('donne le stade jeune puis adulte', () => {
    const c = culture({ legumeId: 'tomate', debut: '2027-05-01' })
    expect(stade(c, '2027-05-11')).toBe('jeune')
    expect(stade(c, '2027-06-30')).toBe('adulte')
  })
  it('sait si une culture est en place', () => {
    const c = culture({ legumeId: 'tomate', debut: '2027-05-01', fin: '2027-09-30' })
    expect(cultureActive(c, '2027-04-30')).toBe(false)
    expect(cultureActive(c, '2027-07-15')).toBe(true)
    expect(cultureActive(c, '2027-10-01')).toBe(false)
    expect(cultureActive({ ...c, fin: null }, '2027-09-15')).toBe(true)
  })
  it('considère une culture jamais terminée comme finie deux mois après la récolte prévue', () => {
    const c = culture({ legumeId: 'tomate', debut: '2026-05-01', fin: null })
    expect(cultureActive(c, '2026-09-20')).toBe(true)
    expect(cultureActive(c, '2027-04-01')).toBe(false)
  })
  it('garde un fraisier en place tant qu\'il n\'est pas terminé', () => {
    expect(cultureActive(culture({ legumeId: 'fraisier', debut: '2026-04-01', fin: null }), '2029-06-01')).toBe(true)
  })
})
